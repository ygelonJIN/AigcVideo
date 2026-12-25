#!/usr/bin/env python3
"""
统一渲染与合片引擎（剪映流 jingpin / 本地流 fast 共用）

用法：
  python3 素材库/HTML动效模板/engine/build_video.py 产出/脚本XX_主题 [--resolve-only] [--export-jianying] [--two-mov] [--skip-render] [--suffix _v2]

配置：产出/脚本XX_主题/04_HTML动效/video_config.json
  所有时间默认写「镜头内相对时间」（"clip": 镜号从 1 开始, "at": 秒），引擎按实际裁切/倍速自动换算，
  改一镜的裁切或倍速，后面所有卡片/字幕/音效不用手动挪。

两种交付流（profile，必须显式指定，无默认值）：
  fast     ：本地流，全自动直出 .mp4；仅支持 theme: jack，整片包装走 fast_jack/tpl_fast_jack.html（纯正白紫 Token），严禁片头片尾
  jingpin  ：剪映流；支持 theme: laochen（深钴海蓝）与 theme: jack（纯正白紫），字幕走 tpl_subtitles.html + Remotion 资产库 layers
            严禁自动合片 .mp4，必须先 --resolve-only 预算时间轴，再走 --export-jianying 直出剪映草稿
"""

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parent
TPL_ROOT = ENGINE.parent
REMOTION_ROOT = TPL_ROOT.parent / "Remotion资产库"
sys.path.insert(0, str(ENGINE))
from auto_timing import analyze_clip, build_clip_cues, ffprobe_duration  # noqa: E402
from audio_master import VOICE_CHAIN_AF, BGM_LOUDNORM_AF, BGM_FADE_OUT_DUR  # noqa: E402

RENDER = TPL_ROOT / "render_html_video.py"
SFX_DIR = ENGINE / "sfx"
DIM_BRIGHT = 0.36
DIM_BLUR = 4

PROFILES = {
    "fast": {
        "overlay_tpl": TPL_ROOT / "fast_jack" / "tpl_fast_jack.html",
        "auto_trim": True,
        "pip_bg": "0x141326",
    },
    "jingpin": {
        "subtitle_tpl": TPL_ROOT / "tpl_subtitles.html",
        "auto_trim": True,
        "pip_bg": "0x13254A",
    },
}

W, H = 1080, 1920


# ================================================================ 工具
def run(cmd, quiet=True):
    r = subprocess.run(cmd, stdout=subprocess.DEVNULL if quiet else None, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"命令失败：{' '.join(map(str, cmd[:6]))} ...\n{r.stderr[-1500:]}")


def list_clips(proj: Path):
    d = proj / "02_AI分镜视频"
    named = sorted([p for p in d.glob("*.mp4") if re.match(r"^\d+_镜", p.name)],
                   key=lambda p: int(re.match(r"^(\d+)", p.name).group(1)))
    return named or sorted(d.glob("*.mp4"))


def resolve_file(name: str, proj: Path) -> Path:
    for base in (proj / "05_音频与字幕", proj / "04_HTML动效", proj, SFX_DIR):
        p = (base / name)
        if p.exists():
            return p.resolve()
    raise FileNotFoundError(f"找不到文件：{name}")


def ensure_remotion_bundle(bundle_dir: Path) -> Path:
    src_dir = REMOTION_ROOT / "src"
    index_html = bundle_dir / "index.html"
    latest_src = max((p.stat().st_mtime for p in src_dir.rglob("*") if p.is_file()), default=0)
    if not index_html.exists() or latest_src > index_html.stat().st_mtime:
        bundle_dir.parent.mkdir(parents=True, exist_ok=True)
        print("打包 Remotion 资产库...")
        r_b = subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", str(bundle_dir)],
                             cwd=str(REMOTION_ROOT), stdin=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        if r_b.returncode != 0:
            raise RuntimeError(f"Remotion 打包失败：\n{r_b.stderr[-1500:]}")
    return bundle_dir


def probe_alpha_bbox(mov_path: Path, sample_t: float) -> tuple[int, int, int, int]:
    """扫描透明 MOV 稳态帧的非透明包围盒 (x, y, w, h)，消除不同组件内部边距差异。"""
    raw = subprocess.check_output([
        "ffmpeg", "-ss", f"{max(0.0, sample_t):.3f}", "-i", str(mov_path),
        "-vframes", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-"
    ], stderr=subprocess.DEVNULL)
    if len(raw) < W * H * 4:
        return (0, 0, W, H)
    min_x, min_y, max_x, max_y = W, H, 0, 0
    step = 4
    for y in range(0, H, step):
        row = y * W * 4
        for x in range(0, W, step):
            if raw[row + x * 4 + 3] > 4:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y
    if max_x <= min_x or max_y <= min_y:
        return (0, 0, W, H)
    pad = 24
    bx = max(0, (min_x - pad) // 2 * 2)
    by = max(0, (min_y - pad) // 2 * 2)
    ex = min(W, (max_x + pad + 1) // 2 * 2)
    ey = min(H, (max_y + pad + 1) // 2 * 2)
    return (bx, by, max(2, ex - bx), max(2, ey - by))


def render_remotion_layer(ly: dict, cache_dir: Path, bundle_dir: Path, skip_render: bool) -> Path:
    cid = ly["compositionId"]
    props = dict(ly.get("props", {}))
    if "theme" in props and props["theme"] not in ("laochen", "jack"):
        raise ValueError(f"{cid} 的 props.theme 非法：{props['theme']!r}（仅支持 'laochen' 或 'jack'）")
    custom_keys = [k for k in props.keys() if k not in ("theme", "transparentBg")]
    if not custom_keys:
        print(f"⚠️  警告：{cid}（镜 {ly.get('clip', '?')}）未传任何自定义文案/数据字段，将渲染默认占位文案！")
    frames = ly.get("frames")
    sig = hashlib.md5(json.dumps({"cid": cid, "props": props, "frames": frames}, sort_keys=True).encode()).hexdigest()[:10]
    out_mov = cache_dir / f"{cid}_{sig}.mov"
    if (skip_render and out_mov.exists()) or out_mov.exists():
        return out_mov
    cache_dir.mkdir(parents=True, exist_ok=True)
    cmd = [
        "npx", "remotion", "render", str(bundle_dir), cid, str(out_mov),
        f"--props={json.dumps(props, ensure_ascii=False)}",
        "--concurrency=2", "--log=error",
    ]
    if frames:
        cmd.append(f"--frames={frames}")
    print(f"渲染 Remotion 资产：{cid} → {out_mov.name}")
    r = subprocess.run(cmd, cwd=str(REMOTION_ROOT), stdin=subprocess.DEVNULL, stdout=None, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"Remotion 渲染失败 ({cid})：\n{r.stderr[-1500:]}")
    return out_mov


# ================================================================ 时间轴
def plan_timeline(cfg, clips, profile, proj=None, extra_lead: float = 0.0):
    """逐镜：自动裁头尾气口 → 倍速 → 得到每镜在整片中的起点（支持 audioSlices 绝对锚点防累加漂移与 opener: kinetic_text 前置片头偏移）。"""
    lead = float(extra_lead) if extra_lead > 0.0 else (float(cfg.get("intro", {}).get("lead", 0.0)) if cfg.get("intro") else 0.0)
    auto_trim = cfg.get("autoTrim", PROFILES[profile]["auto_trim"])
    slices_map = {}
    if cfg.get("audioSlices") and proj is not None:
        sp = resolve_file(cfg["audioSlices"], proj)
        if sp.exists():
            sl_data = json.loads(sp.read_text(encoding="utf-8"))
            for s in sl_data.get("slices", []):
                slices_map[int(s["shot"])] = s
    ma_start = round(float(cfg.get("masterAudioStart", lead)) * 30.0) / 30.0
    plan, t = [], round(lead * 30.0) / 30.0
    clip_cfgs = cfg.get("clips", [])
    for i, path in enumerate(clips):
        cc = clip_cfgs[i] if i < len(clip_cfgs) else {}
        if (i + 1) in slices_map and i > 0:
            t = round((ma_start + float(slices_map[i + 1]["startSec"])) * 30.0) / 30.0
        info = analyze_clip(path)
        if "trim" in cc:
            st, ed = map(float, cc["trim"])
        elif auto_trim:
            st = max(0.0, info["speech_start"] - 0.08)
            ed = min(info["duration"], info["speech_end"] + 0.15)
        else:
            st, ed = 0.0, info["duration"]
        spd = float(cc.get("speed", 1.0))
        # 时间分析结果换算到裁切后
        rel = {
            "duration": ed - st,
            "speech_start": max(0.0, info["speech_start"] - st),
            "speech_end": min(ed, info["speech_end"]) - st,
            "pauses": [(a - st, b - st) for a, b in info["pauses"] if st < a and b < ed],
        }
        out_dur = round(((ed - st) / spd) * 30.0) / 30.0
        if (i + 1) in slices_map and (i + 2) in slices_map:
            next_start = round((ma_start + float(slices_map[i + 2]["startSec"])) * 30.0) / 30.0
            exact_dur = max(0.05, round((next_start - t) * 30.0) / 30.0)
            if out_dur >= exact_dur - 0.25:
                out_dur = exact_dur
        plan.append({"index": i + 1, "path": path, "trim": (st, ed), "speed": spd,
                     "start": t, "dur": out_dur, "info": rel, "cfg": cc})
        t += out_dur
    if slices_map and len(clips) in slices_map:
        t = max(t, round(ma_start + float(slices_map[len(clips)]["endSec"]), 3))
    return plan, t


def to_abs(item, plan, key_at="at"):
    """镜头相对时间 → 整片绝对时间（支持 clip + endClip 跨镜）。"""
    it = dict(item)
    if "clip" not in it:
        return it
    c = plan[int(it.pop("clip")) - 1]
    f = lambda x: round(c["start"] + float(x) / c["speed"], 3)
    for k in ("at", "start"):
        if k in it:
            it[k] = f(it[k])
    if "endClip" in it:
        c_end = plan[int(it.pop("endClip")) - 1]
        if "end" in it:
            it["end"] = round(c_end["start"] + float(it["end"]) / c_end["speed"], 3)
    elif "end" in it:
        it["end"] = f(it["end"])
    if "dur" in it:
        base = it.get("start", it.get("at", c["start"]))
        it.setdefault("end", round(base + float(it.pop("dur")) / c["speed"], 3))
        if "start" not in it and "at" in it:
            it["start"] = it["at"]
    # 子元素里的 at（如 slam_stack items）
    for arr_key in ("items", "lines", "tags"):
        if isinstance(it.get(arr_key), list):
            it[arr_key] = [({**x, "at": f(x["at"])} if isinstance(x, dict) and "at" in x else x) for x in it[arr_key]]
    return it


def card_windows(cfg, plan):
    wins = []
    for c in cfg.get("cards", []) + cfg.get("layers", []):
        a = to_abs(c, plan)
        if "start" in a and "end" in a and (a.get("subtitleQuiet") or a.get("type") == "I2"):
            wins.append((a["start"], a["end"]))
    return wins


def build_subtitles(cfg, plan):
    wins = card_windows(cfg, plan)
    cues = []
    for c in plan:
        cc = c["cfg"]
        if cc.get("subtitles") is not None:          # 手写覆盖
            rel = cc["subtitles"]
        else:
            mid = c["start"] + c["dur"] / 2
            has_card = any(a <= mid < b for a, b in wins)
            rel = build_clip_cues(cc, c["info"], c["index"], has_card=has_card)
        for cue in rel:
            cue = dict(cue)
            f = lambda x: round(c["start"] + float(x) / c["speed"], 3)
            cue["start"], cue["end"] = f(cue["start"]), f(cue["end"])
            cue["lines"] = [{**ln, "at": f(ln["at"])} if "at" in ln else ln for ln in cue.get("lines", [])]
            if "tags" in cue:
                cue["tags"] = [{**tg, "at": f(tg["at"])} if "at" in tg else tg for tg in cue["tags"]]
            cues.append(cue)
    cues.sort(key=lambda x: x["start"])
    for a, b in zip(cues, cues[1:]):                  # 防重叠
        a["end"] = min(a["end"], b["start"])
    return cues


# ================================================================ 画面效果（替代剪映手工）
def effect_filter(eff, profile, fps, dur=4.1):
    """返回把 [in] 变成 [out] 的滤镜片段（不含标签）。"""
    typ = eff["type"]
    if typ == "zoom":                                   # 静态景别切换（100% → 110–120%）
        z = float(eff.get("scale", 1.14))
        sw, sh = int(W * z) // 2 * 2, int(H * z) // 2 * 2
        cy = int((sh - H) * float(eff.get("focusY", 0.35)))
        return f"scale={sw}:{sh},crop={W}:{H}:(iw-{W})/2:{cy}"
    if typ == "snap_zoom":                              # 极速快推 / 快拉卡点动效（大幅度 + 0.22–0.28s 爆发力）
        z0 = float(eff.get("startScale", 1.00))
        z1 = float(eff.get("endScale", 1.24))
        at = float(eff.get("at", 0.0))
        md = max(0.08, float(eff.get("moveDur", 0.24)))
        fy = float(eff.get("focusY", 0.32))
        f0 = int(round(at * fps))
        mf = max(1, int(round(md * fps)))
        dz = z1 - z0
        # ease-out cubic: 1 - (1 - p)^3，未到 at 保持 z0，超过 at+md 稳锁 z1
        z_expr = (f"if(lt(in,{f0}),{z0:.4f},"
                  f"if(gte(in,{f0 + mf}),{z1:.4f},"
                  f"{z0:.4f}+({dz:.4f})*(1-pow(1-(in-{f0})/{mf},3))))")
        return (f"scale={W * 2}:{H * 2}:flags=lanczos,"
                f"zoompan=z='{z_expr}':x='iw/2-(iw/zoom/2)':y='(ih-ih/zoom)*{fy:.3f}':"
                f"d=1:s={W}x{H}:fps={fps}")
    if typ == "camera_shake":                           # 卡点冲击微震（高频阻尼衰减，配合重低音 Boom）
        at = float(eff.get("at", 0.0))
        dur_s = max(0.10, float(eff.get("dur", 0.24)))
        amp = float(eff.get("amp", 14.0))
        pad = int(amp * 2) + 8
        sw, sh = W + pad * 2, H + pad * 2
        t0, t1 = at, at + dur_s
        decay = f"max(0,1-(t-{t0:.3f})/{dur_s:.3f})"
        dx = f"if(between(t,{t0:.3f},{t1:.3f}),{amp:.1f}*{decay}*sin((t-{t0:.3f})*58),0)"
        dy = f"if(between(t,{t0:.3f},{t1:.3f}),{amp * 0.7:.1f}*{decay}*cos((t-{t0:.3f})*73),0)"
        return f"scale={sw}:{sh}:flags=lanczos,crop=w={W}:h={H}:x='{pad}+({dx})':y='{pad}+({dy})'"
    if typ == "vignette":                               # 四周暗角压暗
        return f"eq=brightness={eff.get('brightness', -0.10)}:saturation=0.92,vignette=angle={eff.get('angle', 0.75)}"
    if typ == "circle":                                 # 黑底圆脸聚焦
        d = int(eff.get("size", 820))
        fy = float(eff.get("faceY", 0.34))
        src = int(d * float(eff.get("srcScale", 1.0)))
        cx, cyy = W // 2, int(H * fy)
        return (f"crop={src}:{src}:{cx - src // 2}:{max(0, cyy - src // 2)},scale={d}:{d},format=yuva420p,"
                f"geq=lum='p(X,Y)':cb='p(X,Y)':cr='p(X,Y)':a='if(lte(hypot(X-{d / 2},Y-{d / 2}),{d / 2 - 2}),255,0)',"
                f"pad={W}:{H}:{(W - d) // 2}:{int(H * 0.40) - d // 2}:color=black@0,"
                f"format=yuva420p[_c];color=c=black:s={W}x{H}:r={fps}[_bk];[_bk][_c]overlay=shortest=1")
    if typ == "pip":                                    # 全屏组件 + 右上角人物圆框
        s = int(eff.get("size", 248))
        fy = float(eff.get("faceY", 0.34))
        src = 760
        bg = eff.get("bg", PROFILES[profile]["pip_bg"])
        return (f"crop={src}:{src}:{W // 2 - src // 2}:{max(0, int(H * fy) - src // 2)},scale={s}:{s},format=yuva420p,"
                f"geq=lum='p(X,Y)':cb='p(X,Y)':cr='p(X,Y)':a='if(lte(hypot(X-{s / 2},Y-{s / 2}),{s / 2 - 1}),255,0)'[_p];"
                f"color=c={bg}:s={W}x{H}:r={fps}[_bg];[_bg][_p]overlay={W - 54 - s}:410:shortest=1")
    raise ValueError(f"未知效果：{typ}")


def clip_video_chain(i, c, profile, fps, label_in, label_out, parts):
    st, ed = c["trim"]
    spd = c["speed"]
    base = (f"[{label_in}]trim=start={st:.4f}:end={ed:.4f},setpts=PTS-STARTPTS,"
            f"setpts=PTS/{spd:.4f},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={fps},setsar=1")
    effects = list(c["cfg"].get("effects", []))
    if "zoom" in c["cfg"]:
        effects.insert(0, {"type": "zoom", "scale": c["cfg"]["zoom"]})
    if not effects:
        parts.append(base + f"[{label_out}]")
        return
    cur = f"c{i}_0"
    parts.append(base + f"[{cur}]")
    for k, eff in enumerate(effects):
        nxt = f"c{i}_{k + 1}"
        frag = effect_filter(eff, profile, fps, dur=c["dur"])
        full = "start" not in eff and "end" not in eff
        if full:
            parts.append(f"[{cur}]{frag}[{nxt}]")
        else:
            a = float(eff.get("start", 0)) / spd
            b = float(eff.get("end", c["dur"] * spd)) / spd
            parts.append(f"[{cur}]split[{cur}a][{cur}b]")
            parts.append(f"[{cur}b]{frag}[{cur}e]")
            parts.append(f"[{cur}a][{cur}e]overlay=enable='between(t,{a:.3f},{b:.3f})':shortest=1[{nxt}]")
        cur = nxt
    parts.append(f"[{cur}]setsar=1[{label_out}]")


# 卡片自动挂自研强效多卡点音效（优先查 sfx_map.json 中的 events 多帧序列，全部使用 engine/sfx/ 自研 .wav）
_SFX_MAP_CACHE = None
def _load_sfx_map():
    global _SFX_MAP_CACHE
    if _SFX_MAP_CACHE is None:
        mp = ENGINE / "sfx_map.json"
        _SFX_MAP_CACHE = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
    return _SFX_MAP_CACHE

def _resolve_layer_sfx_events(sfx_map, ly, fps=30):
    cid = str(ly.get("compositionId") or ly.get("id") or "")
    hit = sfx_map.get(cid)
    if not isinstance(hit, dict):
        return []
    cue_frames = (ly.get("props") or {}).get("cueFrames")
    if hit.get("events"):
        out = []
        for ev in hit["events"]:
            ci = ev.get("cueIndex")
            if ev.get("cueLast") and isinstance(cue_frames, list) and len(cue_frames) > 0:
                fr = float(cue_frames[-1]) + float(ev.get("cueOffset", 0))
            elif isinstance(cue_frames, list) and ci is not None and 0 <= int(ci) < len(cue_frames):
                fr = float(cue_frames[int(ci)]) + float(ev.get("cueOffset", 0))
            else:
                fr = float(ev.get("frame", 0))
            out.append({
                "frame": fr,
                "at": fr / float(fps),
                "sfx": str(ev["sfx"]),
                "file": str(ev["sfx"]),
                "volume": float(ev.get("volume", 0.7)),
            })
        return out
    if hit.get("sfx"):
        return [{
            "frame": 0.0,
            "at": 0.0,
            "sfx": str(hit["sfx"]),
            "file": str(hit["sfx"]),
            "volume": 0.55,
        }]
    return []

def _default_remotion_sfx_events(comp_id, fps=30, ly=None):
    sfx_map = _load_sfx_map()
    evs = _resolve_layer_sfx_events(sfx_map, ly if ly is not None else {"compositionId": comp_id}, fps=fps)
    if evs:
        return evs
    return [{"at": 0.0, "file": "音效34_短促轻弹ShortPop.wav", "volume": 0.55}]


def build_master_voice_from_clips(plan: list, out_wav: Path) -> Path:
    """从各镜裁切后的原声拼接整轨人声，加 6ms 防爆音淡入淡出并统一跑老陈同款人声精修链。"""
    inputs, parts, labels = [], [], []
    for i, c in enumerate(plan):
        inputs += ["-i", str(c["path"])]
        st, ed = c["trim"]
        dur = max(0.02, (ed - st) / c["speed"])
        fd = min(0.006, dur / 4.0)
        atempo = f"atempo={c['speed']:.4f}," if abs(c["speed"] - 1) > 1e-4 else ""
        parts.append(
            f"[{i}:a]atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,{atempo}"
            f"afade=t=in:st=0:d={fd:.4f},afade=t=out:st={max(0.0, dur - fd):.4f}:d={fd:.4f},"
            f"aresample=48000,aformat=channel_layouts=stereo[a{i}]"
        )
        labels.append(f"[a{i}]")
    parts.append(f"{''.join(labels)}concat=n={len(plan)}:v=0:a=1,{VOICE_CHAIN_AF}[aout]")
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[aout]",
         "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)])
    return out_wav


# ================================================================ 音频（BGM + 音效）
DEFAULT_BGM_VOLUME = 0.36


def _resolve_bgm_cfg(cfg, proj):
    bgm_raw = cfg.get("bgm")
    bgm_file = None
    vol = cfg.get("bgmVolume")
    enabled = bool(cfg.get("bgmEnabled", False))
    if isinstance(bgm_raw, dict):
        if bgm_raw.get("file"):
            bgm_file = resolve_file(bgm_raw["file"], proj)
        if vol is None and bgm_raw.get("volume") is not None:
            vol = bgm_raw.get("volume")
        if bgm_raw.get("enabled") is not None:
            enabled = bool(bgm_raw["enabled"])
    elif bgm_raw:
        bgm_file = resolve_file(bgm_raw, proj)
    # 开关优先：显式 bgmVolume > 0 也可开启；未开时强制返回 0.0
    if vol is not None:
        final_vol = float(vol) if (enabled or float(vol) > 0) else 0.0
    else:
        final_vol = DEFAULT_BGM_VOLUME if enabled else 0.0
    return bgm_file, final_vol


def build_bgm_sfx(cfg, plan, total, proj, out_wav):
    inputs, parts, labels = [], [], []
    idx = 0
    bgm_file, vol = _resolve_bgm_cfg(cfg, proj)
    if bgm_file:
        inputs += ["-stream_loop", "-1", "-i", str(bgm_file)]
        mutes = [to_abs(m, plan) for m in cfg.get("bgmMuteRanges", [])]
        if mutes:
            conds = "+".join(f"between(t,{m['start']},{m['end']})" for m in mutes)
            expr = f"if(gt({conds},0),0,{vol})"
        else:
            expr = str(vol)
        parts.append(f"[0:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,"
                     f"{BGM_LOUDNORM_AF},"
                     f"volume='{expr}':eval=frame,"
                     f"afade=t=out:st={max(0, total - BGM_FADE_OUT_DUR):.3f}:d={BGM_FADE_OUT_DUR}[bgm]")
        labels.append("[bgm]")
        idx = 1
    cues = [to_abs(a, plan) for a in cfg.get("audioCues", [])]
    # Remotion 组件自动挂多卡点自研强效 .wav 音效（可传 sfx="none" 关闭，或传音效文件名覆盖）
    if cfg.get("autoRemotionSfx", True):
        fps = int(cfg.get("fps", 30))
        for ly in cfg.get("remotionLayers", []):
            sfx_val = ly.get("sfx", "auto")
            if sfx_val in (None, False, "none"):
                continue
            resolved_ly = to_abs(ly, plan)
            ly_start = float(resolved_ly.get("start", 0.0))
            ly_end = float(resolved_ly.get("end", ly_start + 10.0))
            offset = float(ly.get("sfxOffset", 0.0))
            if sfx_val == "auto":
                comp_id = str(ly.get("compositionId") or ly.get("id") or "")
                for ev in _default_remotion_sfx_events(comp_id, fps=fps, ly=ly):
                    at_sec = max(0.0, ly_start + offset + ev["at"])
                    if at_sec < ly_end - 0.05:
                        vol = float(ly.get("sfxVolume", ev["volume"]))
                        cues.append({"at": at_sec, "file": ev["file"], "volume": vol})
            else:
                at_sec = max(0.0, ly_start + offset)
                cues.append({"at": at_sec, "file": str(sfx_val), "volume": float(ly.get("sfxVolume", 0.55))})
    for extra in ("intro", "outro"):                    # 片头片尾音效
        e = cfg.get(extra)
        if e and e.get("wav"):
            cues.append({"at": e.get("_at", 0.0), "file": e["wav"], "volume": e.get("wavVolume", 1.0)})
    for cue in cues:
        try:
            f = resolve_file(cue["file"], proj)
        except FileNotFoundError as ex:
            print("跳过：", ex)
            continue
        inputs += ["-i", str(f)]
        ms = int(round(float(cue["at"]) * 1000))
        parts.append(f"[{idx}:a]volume={cue.get('volume', 0.55)},adelay={ms}|{ms}[s{idx}]")
        labels.append(f"[s{idx}]")
        idx += 1
    if not labels:
        run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{total:.3f}", str(out_wav)])
        return
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:dropout_transition=0:normalize=0,"
                 f"apad,atrim=0:{total:.3f},alimiter=limit=0.95[out]")
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[out]",
         "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)])


# ================================================================ 主流程
def main():
    ap = argparse.ArgumentParser(description="统一合片引擎")
    ap.add_argument("project_dir", type=Path)
    ap.add_argument("--resolve-only", action="store_true", help="只算时间轴与字幕，写出 _resolved.json 供审核")
    ap.add_argument("--export-jianying", action="store_true", help="剪映流专用：默认直出剪映草稿（单卡缓存 MOV + 自动摆轨）；加 --two-mov 走两段 MOV 兜底归档")
    ap.add_argument("--two-mov", action="store_true", help="配合 --export-jianying 使用：合出整条 01_中段全屏动效.mov + 00_全片顶层包装.mov（兜底归档）")
    ap.add_argument("--skip-render", action="store_true", help="复用已渲染的透明层（时间轴没变时用）")
    ap.add_argument("--config", default="video_config.json", help="配置文件名（默认 video_config.json）")
    ap.add_argument("--prune-drafts", action="store_true", help="导出成功后自动清理同项目旧剪映草稿（默认保留最新 2 个）")
    ap.add_argument("--allow-timing-warnings", action="store_true", help="允许跳过时序硬校验（仅应急调试使用）")
    ap.add_argument("--suffix", default="")
    args = ap.parse_args()

    proj = args.project_dir.resolve()
    fx_dir = proj / "04_HTML动效"
    cfg = json.loads((fx_dir / args.config).read_text(encoding="utf-8"))
    profile = cfg.get("profile")
    if profile not in PROFILES:
        sys.exit(f"配置错误：video_config.json 必须显式指定 profile（'jingpin' 剪映流 或 'fast' 本地流），当前为：{profile!r}")
    if profile == "fast":
        if cfg.get("intro") or cfg.get("outro"):
            sys.exit("配置错误：本地流（profile: 'fast'）严禁配置 intro 或 outro，必须无片头片尾。")
        if cfg.get("theme") and cfg.get("theme") != "jack":
            sys.exit(f"配置错误：本地流（profile: 'fast'）仅支持 theme: 'jack'，当前为：{cfg.get('theme')!r}")
        cfg.setdefault("theme", "jack")
    fps = int(cfg.get("fps", 30))
    clips = list_clips(proj)
    if not clips:
        sys.exit("02_AI分镜视频/ 里还没有镜头。")

    opener_mode = str(cfg.get("opener", "normal") or "normal")
    kinetic_info = None
    kinetic_lead = 0.0
    if opener_mode == "kinetic_text":
        if profile == "fast":
            sys.exit("配置错误：本地流（profile: 'fast'）强制无片头片尾，不支持 opener: 'kinetic_text'")
        opener_cfg = cfg.get("openerConfig") if isinstance(cfg.get("openerConfig"), dict) else {}
        _th = cfg.get("theme", "jack")
        _words = list(opener_cfg.get("words") or (["AI剪辑", "总踩坑", "全自动", "直出片"] if _th == "jack" else ["390块", "缴社保", "真合规", "还是坑"]))[:4]
        _slam = str(opener_cfg.get("slamText") or ("AI剪辑零基础全流程" if _th == "jack" else "390块社保真合规吗")).strip()
        _slam_chars = [ch for ch in _slam if ch.strip()]
        from kinetic_opener import build_kinetic_opener, calc_slam_schedule
        _, _, _slam_total_f = calc_slam_schedule(len(_slam_chars))
        kinetic_lead = round((len(_words) * 30 + _slam_total_f) / float(fps), 3)
        if not args.resolve_only:
            _ko_cache = proj / "04_HTML动效" / "_draft_card_cache"
            print(f"渲染字体开场（kinetic_text · {_th} · {kinetic_lead:.2f}s）...")
            kinetic_info = build_kinetic_opener(_th, opener_cfg, _ko_cache)
            kinetic_lead = float(kinetic_info["duration"])
        else:
            print(f"⏱  字体开场预演（kinetic_text · {_th}）：lead = {kinetic_lead:.3f}s")

    plan, body_end = plan_timeline(cfg, clips, profile, proj=proj, extra_lead=kinetic_lead)
    outro = cfg.get("outro")
    tail = 0.0
    if outro:
        od = float(outro.get("dur", 2.5))
        ov = float(outro.get("overlap", 0.35))
        outro["_at"] = round(body_end - ov, 3)
        tail = od - ov
    total = round(body_end + tail, 3)
    if cfg.get("intro"):
        cfg["intro"]["_at"] = 0.0

    subtitles = build_subtitles(cfg, plan)
    se_js = ENGINE / "subtitle_engine.js"
    if se_js.exists():
        import re as _re
        _se_txt = se_js.read_text(encoding="utf-8")
        _valid_modes = set(_re.findall(r'registerMode\(\s*"([^"]+)"', _se_txt))
        _valid_anims = set(_re.findall(r'registerAnim\(\s*"([^"]+)"', _se_txt)) | {"none"}
        _valid_kwanims = set(_re.findall(r'registerKwAnim\(\s*"([^"]+)"', _se_txt)) | {"none"}
        for _si, _sc in enumerate(subtitles, 1):
            _m = _sc.get("mode", "flash_relay")
            if _m not in _valid_modes:
                sys.exit(f"❌ 字幕第 {_si} 条使用了未注册的 mode: '{_m}'（可用：{sorted(_valid_modes)}）")
            if _sc.get("anim") and _sc["anim"] not in _valid_anims:
                sys.exit(f"❌ 字幕第 {_si} 条使用了未注册的 anim: '{_sc['anim']}'（可用：{sorted(_valid_anims - {'none'})}）")
            for _ln in _sc.get("lines", []):
                if _ln.get("anim") and _ln["anim"] not in _valid_anims:
                    sys.exit(f"❌ 字幕第 {_si} 条行级使用了未注册的 anim: '{_ln['anim']}'")
                if _ln.get("kwAnim") and _ln["kwAnim"] not in _valid_kwanims:
                    sys.exit(f"❌ 字幕第 {_si} 条使用了未注册的 kwAnim: '{_ln['kwAnim']}'（可用：{sorted(_valid_kwanims - {'none'})}）")
    if len(subtitles) >= 6:
        from collections import Counter
        modes = [s.get("mode", "flash_relay") for s in subtitles]
        top_m, top_cnt = Counter(modes).most_common(1)[0]
        if top_cnt / len(modes) > 0.60:
            print(f"⚠️  字幕样式单一警告：{top_m} 占 {top_cnt}/{len(modes)} 条（>60%），建议与 char_blur_focus / word_snap_scale / char_wave_color_shift / char_slam_drop 等混排！")
        run_len = 1
        for idx_m in range(1, len(modes)):
            run_len = run_len + 1 if modes[idx_m] == modes[idx_m - 1] else 1
            if run_len == 4:
                print(f"⚠️  字幕连续重复警告：第 {idx_m - 2}–{idx_m + 1} 条连续使用 {modes[idx_m]}，建议不超过 3 条连续同模式！")
    # 检查连续纯全屏真人空窗（未被 remotionLayers / brollTracks 覆盖且 > 7s）
    for _c in plan:
        _cs, _ce = _c["start"], _c["start"] + _c["dur"]
        _pts = sorted({_cs, _ce} | {
            max(_cs, min(_ce, to_abs(x, plan)["start"]))
            for k in ("remotionLayers", "brollTracks") for x in cfg.get(k, [])
            if int(x.get("clip", 1)) == _c["index"]
        } | {
            max(_cs, min(_ce, to_abs(x, plan).get("end", _ce)))
            for k in ("remotionLayers", "brollTracks") for x in cfg.get(k, [])
            if int(x.get("clip", 1)) == _c["index"]
        })
        _occ = [(to_abs(x, plan)["start"], to_abs(x, plan).get("end", _ce))
                for k in ("remotionLayers", "brollTracks") for x in cfg.get(k, [])
                if int(x.get("clip", 1)) == _c["index"]]
        for _i in range(len(_pts) - 1):
            _a, _b = _pts[_i], _pts[_i + 1]
            if _b - _a > 8.0 and not any(os_ <= (_a + _b) / 2 <= oe_ for os_, oe_ in _occ):
                print(f"⚠️  全屏真人超时警告：{_a:.2f}s–{_b:.2f}s 连续 {_b - _a:.2f}s 纯全屏真人（切换上限 ≤ 8s）！")
    resolved = {
        "profile": profile, "duration": total, "fps": fps,
        "timeline": [{"clip": c["index"], "file": c["path"].name, "start": round(c["start"], 3),
                      "dur": round(c["dur"], 3), "trim": [round(x, 3) for x in c["trim"]], "speed": c["speed"]}
                     for c in plan],
        "subtitles": subtitles,
    }
    for key in ("cards", "headlines", "flashes", "dimRanges", "layers", "remotionLayers"):
        if key in cfg:
            resolved[key] = [to_abs(x, plan) for x in cfg[key]]
    LAYOUT_PRESETS = {
        "full_stage":      {"scale": 1.0},
        "split_left":      {"box": [32, 410, 500, 950],   "align": "left"},
        "split_right":     {"box": [548, 410, 500, 950],  "align": "right"},
        "full_top":        {"box": [32, 420, 1016, 740],  "align": "center"},  # 仅兼容旧配置，新项目一律用 full_stage
        "corner_bl":       {"box": [32, 740, 540, 430],   "align": "left"},
        "corner_br":       {"box": [508, 740, 540, 430],  "align": "right"},
        # 以下为旧脚本兼容保留
        "full_center":     {"box": [32, 460, 1016, 1000], "align": "center"},
        "multi_top":       {"box": [32, 405, 640, 735],   "align": "left"},
        "multi_bottom":    {"box": [32, 1170, 1016, 560], "align": "center"},
    }
    def _resolve_broll_val(val):
        if not isinstance(val, str) or val.startswith(("http://", "https://", "data:", "/")):
            return val
        cand = proj / val
        if not cand.exists():
            cand = proj / "03_外部B-roll素材" / Path(val).name
        if not cand.exists():
            return val
        ext = cand.suffix.lower()
        if ext in (".png", ".jpg", ".jpeg", ".webp"):
            import base64 as _b64
            mime = "image/jpeg" if ext in (".jpg", ".jpeg") else f"image/{ext.lstrip('.')}"
            return f"data:{mime};base64,{_b64.b64encode(cand.read_bytes()).decode('ascii')}"
        broll_pub = REMOTION_ROOT / "public" / "_broll"
        broll_pub.mkdir(parents=True, exist_ok=True)
        dst = broll_pub / cand.name
        if not dst.exists() or dst.stat().st_size != cand.stat().st_size:
            shutil.copy2(cand, dst)
        return f"/_broll/{cand.name}"

    # 加载 05_音频与字幕/words.json（同时供给字幕真逐字 charTimes 与 Remotion props.cueWords）
    words_file = proj / "05_音频与字幕" / "words.json"
    if cfg.get("wordsJson"):
        words_file = proj / cfg["wordsJson"]
    words_data = None
    if words_file.exists():
        try:
            words_data = json.loads(words_file.read_text(encoding="utf-8")).get("words", [])
        except Exception as e:
            print(f"⚠️  读取 words.json 失败：{e}")
    if words_data and subtitles:
        from word_timing import attach_subtitle_char_times  # noqa: E402
        _m_ln, _tot_ln = attach_subtitle_char_times(subtitles, words_data)
        print(f"🎯 字幕真逐字对齐：已注入 {_m_ln}/{_tot_ln} 行 charTimes（来自 {words_file.name}）")

    if resolved.get("remotionLayers"):
        from word_timing import resolve_cue_words  # noqa: E402
        for ly in resolved["remotionLayers"]:
            preset = LAYOUT_PRESETS.get(ly.get("layout", ""))
            if preset:
                for pk, pv in preset.items():
                    ly.setdefault(pk, pv)
            props = ly.get("props", {})
            if props.get("cueWords") and not props.get("cueFrames"):
                if words_data:
                    ls = float(ly.get("start", 0.0))
                    le = float(ly.get("end", ls + 5.0))
                    lead_f = int(props.get("cueLeadFrames", cfg.get("cueLeadFrames", 6)))
                    cf, cws = resolve_cue_words(props["cueWords"], words_data, ls, le, fps=int(cfg.get("fps", 30)), lead_frames=lead_f)
                    props["cueFrames"] = cf
                    print(f"  🎯 cueWords [{ly.get('compositionId')}] {props['cueWords']} -> cueFrames {cf} (lead=-{lead_f}f)")
                    for cw in cws:
                        print(f"     ⚠️  {cw}")
                else:
                    print(f"  ⚠️  [{ly.get('compositionId')}] 配了 cueWords 但未找到 {words_file.name}，请先运行 engine/word_timing.py")
            for bk in ("imageUrl", "videoUrl", "leftImageUrl", "rightImageUrl", "leftVideoUrl", "rightVideoUrl"):
                if bk in props:
                    props[bk] = _resolve_broll_val(props[bk])
            if isinstance(props.get("mediaUrls"), list):
                props["mediaUrls"] = [_resolve_broll_val(u) for u in props["mediaUrls"]]
    for key in ("urlLabel", "topTitle", "lightRanges", "theme"):
        if key in cfg:
            resolved[key] = cfg[key]
    # Jack 浅底防隐身：未显式配 lightRanges 时，自动合并所有 backdrop: true 时段（含无封面开场 JK-01 首段）
    if cfg.get("theme") == "jack" and not cfg.get("lightRanges"):
        _auto_lr = sorted(
            (float(x.get("start", 0.0)), float(x.get("end", body_end)))
            for x in resolved.get("remotionLayers", [])
            if x.get("backdrop")
        )
        if (not cfg.get("intro")) and _auto_lr and _auto_lr[0][0] > 0.05:
            _auto_lr.insert(0, (0.0, _auto_lr[0][0]))
        _merged_lr = []
        for _s, _e in _auto_lr:
            if _merged_lr and _s <= _merged_lr[-1][1] + 0.05:
                _merged_lr[-1][1] = max(_merged_lr[-1][1], _e)
            else:
                _merged_lr.append([_s, _e])
        if _merged_lr:
            cfg["lightRanges"] = [{"start": round(_s, 3), "end": round(_e, 3)} for _s, _e in _merged_lr]
            resolved["lightRanges"] = cfg["lightRanges"]

    # 校验：已退库组件拦截 + 时序硬门禁 + 四形态占比体检
    timing_errors = []
    reg_by_id = {}
    reg_file = REMOTION_ROOT / "registry.json"
    if reg_file.exists():
        reg_by_id = {it["id"]: it for it in json.loads(reg_file.read_text(encoding="utf-8")).get("approved", [])}
    if resolved.get("remotionLayers"):
        if reg_by_id:
            bad_ids = [ly["compositionId"] for ly in resolved["remotionLayers"] if ly.get("compositionId") not in reg_by_id]
            if bad_ids:
                print(f"⚠️  选角警告：以下组件已从 registry.json 退库或未入库，请更换：{', '.join(bad_ids)}")
        sorted_ly = sorted(resolved["remotionLayers"], key=lambda x: float(x.get("start", 0.0)))
        for prev_ly, next_ly in zip(sorted_ly, sorted_ly[1:]):
            p_end = float(prev_ly.get("end", 0.0))
            n_st = float(next_ly.get("start", 0.0))
            gap = n_st - p_end
            if 0.005 < gap < 0.12:
                print(f"⚠️  微缝警告：{prev_ly.get('compositionId')} ({p_end:.3f}s) 与 {next_ly.get('compositionId')} ({n_st:.3f}s) 间存在 {gap:.3f}s 空隙（易闪现 1–2 帧全屏人物；单镜末卡请省略 end）")
        for ly in resolved["remotionLayers"]:
            cid_check = ly.get("compositionId", "")
            pr_check = ly.get("props") or {}
            ls = float(ly.get("start", 0.0))
            le = float(ly.get("end", ls + 4.0))
            slot_dur = max(0.0, le - ls)
            slot_f = int(round(slot_dur * fps))
            if cid_check.startswith(("A104-", "A105-", "A106-", "A111-", "A112-")) and not pr_check.get("hollowMode") and not pr_check.get("imageUrl") and not pr_check.get("videoUrl"):
                print(f"⚠️  B-roll 警告：{cid_check}（{ls:.2f}s）未填 imageUrl/videoUrl 且未开 hollowMode: true，会渲染内置模拟占位图！")
            # 时序硬门禁（针对非纯 B-roll 容器组件）
            is_broll_container = cid_check.startswith(("A111-", "A112-"))
            if not is_broll_container:
                meta_it = reg_by_id.get(cid_check, {})
                min_dur = float(meta_it.get("minDurationSec", 4.0))
                if slot_dur + 0.02 < min_dur:
                    timing_errors.append(f"❌ 时长不足：{cid_check} ({ls:.2f}–{le:.2f}s) 仅 {slot_dur:.2f}s < 最小可读时长 {min_dur:.1f}s（请合并意群或改形态4）")
                if slot_dur > 8.05:
                    print(f"⚠️  镜头超长：{cid_check} ({ls:.2f}–{le:.2f}s) 达 {slot_dur:.2f}s（形态3建议 4–7s，切换上限 ≤ 8s）")
                cf = pr_check.get("cueFrames")
                if isinstance(cf, list) and len(cf) > 0:
                    if int(cf[0]) > 12:
                        timing_errors.append(f"❌ 首帧空白：{cid_check} ({ls:.2f}s) cueFrames[0]={cf[0]}f ({cf[0]/fps:.2f}s > 0.40s)，开头空白过长")
                    if slot_f > 0 and int(cf[-1]) > slot_f - 24:
                        remain_s = max(0.0, (slot_f - int(cf[-1])) / fps)
                        timing_errors.append(f"❌ 尾端停留不足：{cid_check} ({ls:.2f}–{le:.2f}s) 末节点 {cf[-1]}f / {slot_f}f，仅剩 {remain_s:.2f}s < 0.80s（易动完即硬切）")
                    elif slot_f > 0 and (slot_f - int(cf[-1])) / fps > 3.5:
                        idle_s = (slot_f - int(cf[-1])) / fps
                        print(f"⚠️  末节点过早/疑似死帧：{cid_check} ({ls:.2f}–{le:.2f}s) 末节点 {cf[-1]}f / {slot_f}f，后段静止 {idle_s:.2f}s > 3.50s（建议补 cueWords、拆卡或加持续微动）")

    # 四形态实际占比体检（统计正片区间 [body_start, body_end]）
    if plan:
        _b_start = float(plan[0]["start"])
        _b_dur = max(0.01, body_end - _b_start)
        _broll_segs = [(float(to_abs(b, plan)["start"]), float(to_abs(b, plan).get("end", body_end))) for b in cfg.get("brollTracks", [])]
        _dim_segs = [
            (float(r["start"]), float(r.get("end", body_end)))
            for r in resolved.get("remotionLayers", [])
            if str(r.get("compositionId", "")).startswith("A111-")
        ]
        _comp_segs = [
            (float(r["start"]), float(r.get("end", body_end)))
            for r in resolved.get("remotionLayers", [])
            if not str(r.get("compositionId", "")).startswith("A111-")
        ]
        _pts_all = sorted({_b_start, body_end} | {max(_b_start, min(body_end, t)) for seg in (_broll_segs + _dim_segs + _comp_segs) for t in seg})
        _d1 = _d2 = _d3 = _d4 = 0.0
        for _a, _b in zip(_pts_all, _pts_all[1:]):
            if _b - _a <= 1e-4:
                continue
            _m = (_a + _b) / 2.0
            in_b = any(s <= _m <= e for s, e in _broll_segs)
            in_dim = any(s <= _m <= e for s, e in _dim_segs)
            in_c = any(s <= _m <= e for s, e in _comp_segs)
            if in_c:
                _d3 += _b - _a
            elif in_b and in_dim:
                _d2 += _b - _a
            elif in_b:
                _d1 += _b - _a
            else:
                _d4 += _b - _a
        p1, p2, p3, p4 = (_d1 / _b_dur * 100, _d2 / _b_dur * 100, _d3 / _b_dur * 100, _d4 / _b_dur * 100)
        print(
            f"📊 四形态体检（正片 {_b_dur:.1f}s｜目标 16–24% / 16–24% / 32–48% / 16–24%）："
            f"形态1(原亮Broll) {p1:.1f}% | 形态2(压暗Broll) {p2:.1f}% | 形态3(组件) {p3:.1f}% | 形态4(人物) {p4:.1f}%"
        )
        if p4 > 24.5:
            print(f"⚠️  形态4占比偏高：{p4:.1f}% > 24% 上限（请补充组件或 B-roll）")
    if timing_errors:
        print("\n".join(timing_errors))
        if (not args.resolve_only) and (not args.allow_timing_warnings):
            sys.exit(f"⛔ 时序硬校验未通过（共 {len(timing_errors)} 项），已拦截导出！请修复 video_config.json 后重试（应急可加 --allow-timing-warnings）。")
    if resolved.get("remotionLayers"):
        rl = resolved["remotionLayers"]
        for ly in rl:
            ls = float(ly.get("start", 0.0))
            le = float(ly.get("end", ls + 3.5))
            peers = sum(1 for o in rl if min(le, float(o.get("end", float(o.get("start", 0.0)) + 3.5))) - max(ls, float(o.get("start", 0.0))) > 0.15)
            if "box" in ly:
                ty, th = int(ly["box"][1]), int(ly["box"][3])
                if ty < 390:
                    print(f"⚠️  顶栏碰撞风险：{ly['compositionId']}（{ls:.2f}s）box y={ty}px < 390px！")
                if peers == 1 and ty + th > 1350:
                    print(f"ℹ️  单组件排版提示：{ly['compositionId']}（{ls:.2f}s）为单组件但底部 {ty+th}px > 1350px，建议留出字幕区。")
            elif (not ly.get("props", {}).get("hollowMode")) and ly.get("layout") != "full_stage":
                sc = float(ly.get("scale", 1.0))
                cy = int(ly["centerY"]) if "centerY" in ly else (int(ly.get("y", 0)) + int(round(H * sc / 2)))
                est_top = cy - (H * sc / 2) + 250 * sc
                if est_top < 390:
                    print(f"⚠️  顶栏碰撞风险：{ly['compositionId']}（{ls:.2f}s）估算顶部 y≈{int(est_top)}px < 390px，请调小 scale 或增大 centerY！")
                if peers == 1 and cy > 960 and sc > 0.72:
                    print(f"ℹ️  单组件排版提示：{ly['compositionId']}（{ls:.2f}s）为单组件但 centerY={cy} 偏下，单组件建议避开 390px 顶栏与 1350px 字幕区并给数字人留大空间（多组件同屏才建议下探覆盖）。")

    (fx_dir / "_resolved.json").write_text(json.dumps(resolved, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"时间轴：{len(plan)} 镜，正片 {body_end:.2f}s，总长 {total:.2f}s，字幕 {len(subtitles)} 条 → 04_HTML动效/_resolved.json")
    if args.resolve_only:
        return

    if profile == "jingpin" and not args.export_jianying:
        sys.exit("防呆拦截：剪映流（profile: jingpin）走剪映手动精剪，禁止自动合片 .mp4！\n"
                 "请改用 --resolve-only 预算时间轴，或用 --export-jianying 导出带音效散件。")

    if args.export_jianying:
        import shutil
        tag = args.suffix or ""
        card_cache_dir = fx_dir / "_draft_card_cache"
        card_cache_dir.mkdir(parents=True, exist_ok=True)
        # 自动探测中段纯全屏人物区间（不含首尾圆窗段、remotionLayers、brollTracks），统一压暗微模糊 + 94px 视觉正中字幕
        _occ_mid = [
            (float(x.get("start", x.get("at", 0.0))), float(x.get("end", 0.0)))
            for x in (list(resolved.get("remotionLayers") or []) + [to_abs(b, plan) for b in cfg.get("brollTracks", []) if b.get("file")])
        ]
        _person_hero_clips = []
        if len(plan) >= 3:
            _skip_first = not bool(cfg.get("intro"))
            _skip_last = (not bool(cfg.get("outro"))) and (cfg.get("outroBg", True) is not False)
            for _ci, _clp in enumerate(plan):
                if (_skip_first and _ci == 0) or (_skip_last and _ci == len(plan) - 1):
                    continue
                _cs, _ce = float(_clp["start"]), float(_clp["start"]) + float(_clp["dur"])
                _mid = (_cs + _ce) * 0.5
                if not any(os_ <= _mid < oe_ for os_, oe_ in _occ_mid):
                    _person_hero_clips.append(_clp)
        for _cue in subtitles:
            _cmid = (float(_cue.get("start", 0.0)) + float(_cue.get("end", 0.0))) * 0.5
            if any(float(c["start"]) <= _cmid < float(c["start"]) + float(c["dur"]) for c in _person_hero_clips):
                _cue["centerHero"] = True
        sub_payload = {
            "cues": subtitles,
            "lightRanges": cfg.get("lightRanges", []),
            "tokenStyle": cfg.get("subtitleStyle", ""),
            "subZoneTop": cfg.get("subZoneTop"),
        }
        sub_tpl_files = [PROFILES["jingpin"]["subtitle_tpl"], Path(__file__).resolve().parent / "subtitle_engine.js", Path(__file__).resolve().parent / "base_tokens.css"]
        sub_mtime = max((int(p.stat().st_mtime) for p in sub_tpl_files if p.exists()), default=0)
        sub_sig = hashlib.md5((json.dumps(sub_payload, sort_keys=True, ensure_ascii=False) + f"_{total:.3f}_{fps}_{sub_mtime}").encode()).hexdigest()[:10]
        sub_mov = card_cache_dir / f"_sub_{sub_sig}.mov"
        sub_cfg = fx_dir / "_subtitles_config.json"
        sub_cfg.write_text(json.dumps(sub_payload, ensure_ascii=False), encoding="utf-8")
        if sub_mov.exists():
            print(f"复用字幕缓存：{sub_mov.name}")
        else:
            run([sys.executable, str(RENDER), str(PROFILES["jingpin"]["subtitle_tpl"]), str(sub_mov),
                 "--config", str(sub_cfg), "--duration", f"{total:.3f}", "--fps", str(fps),
                 "--transparent", "--premultiply"], quiet=False)
        # 合成 1 条整片顶层包装 MOV（开场带音 + 常驻顶栏 + 动态花字字幕 + A3片尾带音）
        def _next_free_mov(p: Path) -> Path:
            if not p.exists():
                return p
            v = 2
            while True:
                cand = p.with_name(f"{p.stem}_v{v}{p.suffix}")
                if not cand.exists():
                    print(f"⚠️  检测到同名旧文件，已自动改名为 {cand.name}（防剪映路径缓存引发音频撕裂）")
                    return cand
                v += 1

        pb_mov = None
        pb_cfg = None
        pb_lead = float(plan[0]["start"]) if plan else float((cfg.get("intro") or {}).get("lead", 0.0))
        if cfg.get("progressChapters"):
            pb_cfg = fx_dir / "_progress_config.json"
            pb_dur = max(0.5, (float(outro["_at"]) if outro else total) - pb_lead)
            pb_chapters = []
            for ch in cfg["progressChapters"]:
                if "clip" in ch:
                    ch_abs = to_abs(ch, plan)
                    ch_st = float(ch_abs.get("start", pb_lead)) - pb_lead
                    ch_ed = float(ch_abs.get("end", pb_dur + pb_lead)) - pb_lead
                else:
                    ch_st = float(ch.get("start", 0.0))
                    ch_ed = float(ch.get("end", pb_dur))
                pb_chapters.append({"label": ch.get("label", ""), "start": max(0.0, ch_st), "end": max(0.0, ch_ed)})
            pb_light = []
            for lr in cfg.get("lightRanges", []):
                if "clip" in lr:
                    lr_abs = to_abs(lr, plan)
                    ls = float(lr_abs.get("start", pb_lead)) - pb_lead
                    le = float(lr_abs.get("end", pb_dur + pb_lead)) - pb_lead
                else:
                    ls = float(lr.get("start", 0.0)) - pb_lead
                    le = float(lr.get("end", 0.0)) - pb_lead
                if le > ls:
                    pb_light.append({"start": round(max(0.0, ls), 3), "end": round(le, 3)})
            top_hdr = cfg.get("topHeader") if isinstance(cfg.get("topHeader"), dict) else None
            pb_payload = {
                "theme": cfg.get("theme", "laochen"),
                "total": round(pb_dur, 3),
                "fadeIn": bool(cfg.get("progressFadeIn", True)),
                "nameplate": cfg.get("nameplate", ""),
                "lightRanges": pb_light,
                "chapters": pb_chapters,
            }
            if top_hdr:
                pb_payload["showHeader"] = True
                pb_payload["title"] = str(top_hdr.get("title", ""))
                pb_payload["titleHighlight"] = str(top_hdr.get("titleHighlight", ""))
                if "eqSpeed" in top_hdr:
                    pb_payload["eqSpeed"] = float(top_hdr["eqSpeed"])
                if "dropDur" in top_hdr:
                    pb_payload["dropDur"] = float(top_hdr["dropDur"])
            pb_tpl = TPL_ROOT / "tpl_progress_bar.html"
            pb_mtime = int(pb_tpl.stat().st_mtime) if pb_tpl.exists() else 0
            pb_sig = hashlib.md5((json.dumps(pb_payload, sort_keys=True, ensure_ascii=False) + f"_{pb_dur:.3f}_{fps}_{pb_mtime}").encode()).hexdigest()[:10]
            pb_mov = card_cache_dir / f"_pb_{pb_sig}.mov"
            pb_cfg.write_text(json.dumps(pb_payload, ensure_ascii=False), encoding="utf-8")
            if pb_tpl.exists():
                if pb_mov.exists():
                    print(f"复用进度条缓存：{pb_mov.name}")
                else:
                    run([sys.executable, str(RENDER), str(pb_tpl), str(pb_mov),
                         "--config", str(pb_cfg), "--duration", f"{pb_dur:.3f}", "--fps", str(fps),
                         "--transparent", "--premultiply"], quiet=False)

        wrap_mov = _next_free_mov(fx_dir / f"00_全片顶层包装_透明带音效{tag}.mov")
        intro_f = resolve_file((cfg.get("intro") or {})["mov"], proj) if (cfg.get("intro") or {}).get("mov") else None
        top_f = resolve_file(cfg["topTitle"], proj) if cfg.get("topTitle") else None
        outro_f = resolve_file(outro["mov"], proj) if outro and outro.get("mov") else None
        if ((top_f and top_f.exists()) or top_hdr) and (intro_f or outro_f or subtitles):
            has_intro = bool(intro_f and intro_f.exists())
            has_outro = bool(outro_f and outro_f.exists())
            has_pb = bool(pb_mov and pb_mov.exists())
            outro_at = float(outro["_at"]) if outro else total
            if not args.two_mov:
                w_in = [
                    "-f", "lavfi", "-i", f"color=c=black@0.0:s={W}x{H}:r={fps}:d={total:.3f},format=rgba",
                    "-i", str(sub_mov),
                ]
                cur_w = "1:v"
                w_v = []
                idx_v = 2
                if has_pb:
                    w_in += ["-i", str(pb_mov)]
                    w_v.append(f"[{idx_v}:v]setpts=PTS+{pb_lead:.3f}/TB[pbv]")
                    w_v.append(f"[{cur_w}][pbv]overlay=0:0:format=rgb:enable='between(t,{pb_lead:.3f},{outro_at:.3f})':eof_action=pass[wpb]")
                    cur_w = "wpb"
                    idx_v += 1
                if has_intro:
                    w_in += ["-i", str(intro_f)]
                    w_v.append(f"[{cur_w}][{idx_v}:v]overlay=0:0:format=rgb:enable='between(t,0.000,1.050)':eof_action=pass[wi]")
                    cur_w = "wi"
                    idx_v += 1
                if has_outro:
                    w_in += ["-i", str(outro_f)]
                    w_v.append(f"[{idx_v}:v]setpts=PTS+{outro_at:.3f}/TB[outv]")
                    w_v.append(f"[{cur_w}][outv]overlay=0:0:format=rgb:enable='between(t,{outro_at:.3f},{total:.3f})':eof_action=pass[wo]")
                    cur_w = "wo"
                    idx_v += 1
                w_v.append(f"[{cur_w}]trim=0:{total:.3f},format=yuva444p10le[vout]")
                audio_base_idx = idx_v
            else:
                w_in = [
                    "-f", "lavfi", "-i", f"color=c=black@0.0:s={W}x{H}:r={fps}:d={total:.3f},format=rgba",
                    "-i", str(sub_mov),
                    "-loop", "1", "-t", f"{outro_at:.3f}", "-i", str(top_f),
                ]
                cur_w = "1:v"
                w_v = []
                idx_v = 3
                if has_intro:
                    w_in += ["-i", str(intro_f)]
                    w_v.append(f"[{cur_w}][{idx_v}:v]overlay=0:0:format=rgb:enable='between(t,0.000,1.050)':eof_action=pass[wi]")
                    cur_w = "wi"
                    idx_v += 1
                w_v.append(f"[2:v]format=rgba,fade=t=in:st=0.08:d=0.18:alpha=1[topv]")
                w_v.append(f"[{cur_w}][topv]overlay=0:0:format=rgb:enable='between(t,0.000,{outro_at:.3f})':eof_action=pass[wt]")
                cur_w = "wt"
                if has_outro:
                    w_in += ["-i", str(outro_f)]
                    w_v.append(f"[{idx_v}:v]setpts=PTS+{outro_at:.3f}/TB[outv]")
                    w_v.append(f"[{cur_w}][outv]overlay=0:0:format=rgb:enable='between(t,{outro_at:.3f},{total:.3f})':eof_action=pass[wo]")
                    cur_w = "wo"
                    idx_v += 1
                w_v.append(f"[{cur_w}]trim=0:{total:.3f},format=yuva444p10le[vout]")
                audio_base_idx = idx_v
            w_a_in, w_a_parts, w_a_labels = [], [], []
            sfx_pairs = []
            if has_intro:
                if not (cfg.get("intro") or {}).get("sfx"):
                    print("⚠️  警告：配置了 intro 但未指定 intro.sfx，已回退至默认女声「先停一下」；男声/专属角色请在 video_config.json 配置 intro.sfx！")
                intro_wav = resolve_file((cfg.get("intro") or {})["sfx"], proj) if (cfg.get("intro") or {}).get("sfx") else (SFX_DIR / "开场_先停一下_定稿带音效.wav")
                sfx_pairs.append((intro_wav, 0.0))
            if has_outro:
                outro_wav = resolve_file(outro["sfx"], proj) if (outro and outro.get("sfx")) else (SFX_DIR / "片尾_A3定稿音效.wav")
                sfx_pairs.append((outro_wav, outro_at))
            for idx_w, (wf, delay_s) in enumerate(sfx_pairs, audio_base_idx):
                if wf.exists():
                    w_a_in += ["-i", str(wf)]
                    ms = int(round(delay_s * 1000))
                    w_a_parts.append(f"[{audio_base_idx + len(w_a_labels)}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay={ms}|{ms}[wa{idx_w}]")
                    w_a_labels.append(f"[wa{idx_w}]")
            if w_a_labels:
                w_a_parts.append(f"{''.join(w_a_labels)}amix=inputs={len(w_a_labels)}:duration=longest:dropout_transition=0:normalize=0,apad,alimiter=limit=0.95[aout]")
            else:
                w_a_in += ["-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={total:.3f}"]
                w_a_parts.append(f"[{audio_base_idx}:a]anull[aout]")
            run(["ffmpeg", "-y", *w_in, *w_a_in, "-filter_complex", ";".join(w_v + w_a_parts),
                 "-map", "[vout]", "-map", "[aout]",
                 "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "9", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
                 "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                 "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-t", f"{total:.3f}", str(wrap_mov)])
            print(f"导出整片顶层包装：{wrap_mov.name}（总长 {total:.2f}s）")
            # 清理本次临时生成的 JSON 配置文件，保留 _sub_*.mov / _pb_*.mov 缓存以便下次秒级复用
            for tmp_p in (sub_cfg, pb_cfg):
                if tmp_p and tmp_p.exists():
                    tmp_p.unlink(missing_ok=True)
        elif sub_mov.exists():
            shutil.move(str(sub_mov), str(wrap_mov))
            if sub_cfg.exists():
                sub_cfg.unlink(missing_ok=True)
            print(f"导出整片顶层包装（无片头片尾）：{wrap_mov.name}（总长 {total:.2f}s）")
        mp = ENGINE / "sfx_map.json"
        sfx_map = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
        draft_cards = []
        if resolved.get("remotionLayers"):
            from collections import defaultdict
            bundle_dir = ensure_remotion_bundle(REMOTION_ROOT / ".remotion_bundle")
            cache_dir = fx_dir / "_remotion_cache"

            if not args.two_mov:
                # 默认直出剪映草稿模式：每张卡独立缓存 1080x1920 带音效 MOV，改单卡秒级增量
                card_cache_dir = fx_dir / "_draft_card_cache"
                card_cache_dir.mkdir(parents=True, exist_ok=True)
                # 预计算全片重转场切点（与下方 transitions="auto" 同源），供静态背景按转场后自动轮换
                _bg_cycle = list(cfg.get("backdropCycle") or ["grid"])
                _pre_ranges = sorted([
                    (float(x.get("start", x.get("at", 0.0))), float(x.get("end", float(x.get("start", x.get("at", 0.0))) + 3.5)))
                    for x in (
                        list(resolved.get("remotionLayers") or [])
                        + list(resolved.get("brollTracks") or [])
                    )
                    if x.get("layout") not in ("corner_bl", "corner_br")
                    and not (
                        x.get("compositionId")
                        and ((x.get("props") or {}).get("transparentBg") is True)
                        and not ((x.get("props") or {}).get("hollowMode") is True)
                        and not x.get("backdrop")
                        and not x.get("dimBroll")
                    )
                ])
                _pre_first = round(min([s for s, _ in _pre_ranges if s > 0.5]), 3) if any(s > 0.5 for s, _ in _pre_ranges) else None
                _pre_end_guard = float(outro["_at"]) if outro else float(total)
                def _pre_is_sp(t_val: float) -> bool:
                    return not any(s_ <= t_val < e_ for s_, e_ in _pre_ranges)
                _pre_cands = [s_ for s_, _ in _pre_ranges] + ([_pre_first] if _pre_first is not None else [])
                _tr_cut_pts: list = []
                for _pt in sorted(_pre_cands):
                    if _pt <= 1.0 or _pt >= _pre_end_guard - 1.0:
                        continue
                    _is_f = _pre_first is not None and abs(_pt - _pre_first) <= 0.05
                    _is_s2o = _pre_is_sp(_pt - 0.15) and (not _pre_is_sp(_pt + 0.15))
                    if not (_is_f or _is_s2o):
                        continue
                    if not _tr_cut_pts or _pt - _tr_cut_pts[-1] >= 0.8:
                        _tr_cut_pts.append(round(_pt, 3))

                def _resolve_bd_style(ly_obj: dict, start_sec: float) -> str:
                    explicit = ly_obj.get("backdropStyle")
                    if explicit == "grid":
                        return "grid"
                    return "grid"

                def _ensure_static_backdrop(cache_d: Path, th_n: str, st_name: str) -> Path:
                    bd_p = cache_d / f"_backdrop_{th_n}_grid_v4.png"
                    if bd_p.exists():
                        return bd_p
                    from playwright.sync_api import sync_playwright
                    is_j = (th_n == "jack")
                    body_bg = (
                        "radial-gradient(circle at 80% 16%, rgba(91,61,245,0.24), transparent 48%),"
                        "radial-gradient(circle at 18% 84%, rgba(124,92,255,0.18), transparent 46%),"
                        "linear-gradient(165deg, #ECE9FF 0%, #F7F6FF 48%, #FFFFFF 100%)"
                    ) if is_j else (
                        "radial-gradient(circle at 80% 16%, rgba(59,130,246,0.20), transparent 48%),"
                        "radial-gradient(circle at 18% 84%, rgba(37,99,235,0.20), transparent 46%),"
                        "linear-gradient(180deg, #071022 0%, #040915 100%)"
                    )
                    grid_c = "rgba(91,61,245,0.18)" if is_j else "rgba(147,197,253,0.11)"
                    extra_html = (
                        f"<div style='position:absolute;inset:0;background-image:linear-gradient({grid_c} 2px,transparent 2px),linear-gradient(90deg,{grid_c} 2px,transparent 2px);background-size:56px 56px;'></div>"
                    )
                    bd_html = f"<!DOCTYPE html><html><body style='margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:{body_bg};'>{extra_html}</body></html>"
                    with sync_playwright() as _p:
                        _b = _p.chromium.launch(channel="chrome")
                        _pg = _b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                        _pg.set_content(bd_html)
                        _pg.screenshot(path=str(bd_p))
                        _b.close()
                    return bd_p

                _rem_list = list(resolved["remotionLayers"])
                for i_ly, ly in enumerate(_rem_list, 1):
                    ly_render = dict(ly)
                    ly_render["props"] = dict(ly.get("props", {}))
                    sc = float(ly.get("scale", 1.0))
                    is_hollow = ly_render["props"].get("hollowMode") is True
                    has_box = ("box" in ly) and (not is_hollow)
                    if ly.get("dimMainVideo") and (not is_hollow):
                        print(f"[提示] 已停用 dimMainVideo（压暗全屏真人）布局，第 {i_ly} 镜 {ly.get('compositionId', '')} 自动回落为 backdrop 统一网格底")
                        ly = dict(ly)
                        ly["backdrop"] = True
                        ly["dimMainVideo"] = False
                    has_dim_broll = bool(ly.get("dimBroll")) and (not is_hollow)
                    has_backdrop = bool(ly.get("backdrop")) and (not is_hollow) and (not has_dim_broll)
                    need_fs_bg = ((ly_render["props"].get("transparentBg") is False) and (has_box or abs(sc - 1.0) > 1e-3)) or has_backdrop
                    if need_fs_bg or has_dim_broll:
                        ly_render["props"]["transparentBg"] = True
                    cid = ly["compositionId"]
                    st = float(ly.get("start", ly.get("at", 0.0)))
                    ed = float(ly.get("end", st + 3.5))
                    # 连续 HTML 网格底自动挂 0.25s 退场 A（下沉微缩 + 两阶轻模糊 + 淡出，底层网格纹丝不动）
                    exit_dur = 0.0
                    if need_fs_bg and i_ly < len(_rem_list):
                        _nx = _rem_list[i_ly]
                        _nx_st = float(_nx.get("start", _nx.get("at", 0.0)))
                        _nx_is_bd = bool(_nx.get("backdrop")) or ((_nx.get("props") or {}).get("transparentBg") is False and not (_nx.get("props") or {}).get("hollowMode"))
                        if _nx_is_bd and abs(_nx_st - ed) < 0.15:
                            exit_dur = min(0.25, max(0.0, (ed - st) * 0.2))
                    slot_dur = max(0.1, round(ed - st, 3))
                    if slot_dur > 3.13 and (ly_render.get("props") or {}).get("cueFrames") and "durationInFrames" not in ly_render["props"]:
                        ly_render["props"]["durationInFrames"] = int(round(slot_dur * fps)) + 11
                    raw_mov = render_remotion_layer(ly_render, cache_dir, bundle_dir, args.skip_render)
                    events = _resolve_layer_sfx_events(sfx_map, ly, fps=fps)
                    _bd_theme = ly_render["props"].get("theme", "laochen")
                    _bd_style = _resolve_bd_style(ly, st) if need_fs_bg else "grid"
                    sig_obj = {
                        "raw": raw_mov.name, "slot_dur": slot_dur, "box": ly.get("box"),
                        "sc": sc, "x": ly.get("x"), "y": ly.get("y"), "cy": ly.get("centerY"),
                        "align": ly.get("align", "center"), "fs_bg": need_fs_bg,
                        "bd_style": _bd_style,
                        "st": round(st, 3), "ed": round(ed, 3),
                        "theme": _bd_theme,
                        "bd_ver": "jack_grid_v4" if (_bd_theme == "jack" and need_fs_bg) else ("laochen_grid_v4" if need_fs_bg else "none"),
                        "exit_dur": round(exit_dur, 3),
                        "exit_style": "sink_blur_a" if exit_dur > 0.01 else "none",
                        "events": events,
                    }
                    h = hashlib.md5(json.dumps(sig_obj, sort_keys=True).encode("utf-8")).hexdigest()[:10]
                    card_mov = card_cache_dir / f"{i_ly:02d}_{cid}_{h}.mov"
                    if not card_mov.exists() or card_mov.stat().st_mtime < raw_mov.stat().st_mtime:
                        raw_dur = ffprobe_duration(raw_mov)
                        eff_dur = raw_dur
                        trim_f = ""
                        pad_f = f"tpad=stop_mode=clone:stop_duration={max(0.100, slot_dur - eff_dur + 0.100):.3f},"
                        if has_box and (ly_render["props"].get("transparentBg") is True):
                            tx, ty, tw, th = [int(v) for v in ly["box"]]
                            bx, by, bw, bh = probe_alpha_bbox(raw_mov, max(0.2, eff_dur - 0.15))
                            k = min(tw / float(bw), th / float(bh))
                            sw = max(2, int(round(bw * k)) // 2 * 2)
                            sh = max(2, int(round(bh * k)) // 2 * 2)
                            crop_f = f"crop={bw}:{bh}:{bx}:{by},"
                            scale_f = f"scale={sw}:{sh}:flags=lanczos,"
                            al = ly.get("align", "center")
                            ox = tx if al == "left" else (tx + tw - sw if al == "right" else tx + (tw - sw) // 2)
                            oy = ty + (th - sh) // 2
                        else:
                            crop_f = ""
                            sw, sh = (int(round(W * sc)) // 2 * 2, int(round(H * sc)) // 2 * 2) if abs(sc - 1.0) > 1e-3 else (W, H)
                            scale_f = f"scale={sw}:{sh}:flags=lanczos," if abs(sc - 1.0) > 1e-3 else ""
                            ox = int(ly.get("x", (W - sw) // 2))
                            oy = int(ly["centerY"] - sh // 2) if "centerY" in ly else int(ly.get("y", (H - sh) // 2))
                        th_name = ly_render["props"].get("theme", "laochen")
                        if has_dim_broll:
                            dim_op = float(ly.get("dimOpacity", 0.65 if th_name == "jack" else 0.45))
                            dim_col = f"white@{dim_op:.2f}" if th_name == "jack" else f"0x081022@{dim_op:.2f}"
                            c_in = ["-f", "lavfi", "-i", f"color=c={dim_col}:s={W}x{H}:r={fps}:d={slot_dur + 0.100:.3f},format=rgba", "-i", str(raw_mov)]
                        elif need_fs_bg:
                            bd_png = _ensure_static_backdrop(card_cache_dir, th_name, _bd_style)
                            c_in = ["-loop", "1", "-t", f"{slot_dur + 0.100:.3f}", "-i", str(bd_png), "-i", str(raw_mov)]
                        else:
                            bg_src = f"color=c=black@0.0:s={W}x{H}:r={fps}:d={slot_dur + 0.100:.3f},format=rgba"
                            c_in = ["-f", "lavfi", "-i", bg_src, "-i", str(raw_mov)]
                        out_d = slot_dur + 0.050
                        if exit_dur > 0.01:
                            # 退场 A：下沉微缩 + 两阶渐进轻模糊 + 淡出（底层网格底纹丝不动）
                            ex_st = max(0.0, slot_dur - exit_dur)
                            ex_mid = ex_st + exit_dur * 0.45
                            ov_exit = (
                                f"scale=w='max(2,trunc(iw*(1-0.07*pow(max(0,(t-{ex_st:.3f})/{exit_dur:.3f}),2))/2)*2)':h=-2:eval=frame,"
                                f"gblur=sigma=2.2:enable='between(t,{ex_st:.3f},{ex_mid:.3f})',"
                                f"gblur=sigma=5.0:enable='gte(t,{ex_mid:.3f})',"
                                f"fade=t=out:st={ex_st:.3f}:d={exit_dur:.3f}:alpha=1,"
                            )
                            ov_x = f"'{ox}+({sw}-w)/2'"
                            ov_y = f"'{oy}+({sh}-h)/2+28*pow(max(0,(t-{ex_st:.3f})/{exit_dur:.3f}),2)'"
                        else:
                            ov_exit = ""
                            ov_x = str(ox)
                            ov_y = str(oy)
                        c_v = [f"[1:v]{pad_f}{crop_f}{scale_f}setpts=PTS-STARTPTS,{ov_exit}format=rgba[ov]", f"[0:v][ov]overlay=x={ov_x}:y={ov_y}:eval=frame:format=rgb:eof_action=pass,trim=0:{out_d:.3f},format=yuva444p10le[vout]"]
                        c_sfx_parts, c_sfx_labels = [], []
                        for i_ev, ev in enumerate(events, 1):
                            wav = SFX_DIR / ev["sfx"]
                            if not wav.exists():
                                continue
                            c_in += ["-i", str(wav)]
                            ms = int(round((float(ev["frame"]) / float(fps)) * 1000))
                            vol = float(ev.get("volume", 0.7))
                            a_idx = len(c_sfx_labels) + 2
                            c_sfx_parts.append(f"[{a_idx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{i_ev}]")
                            c_sfx_labels.append(f"[s{i_ev}]")
                        if c_sfx_labels:
                            c_sfx_parts.append(f"{''.join(c_sfx_labels)}amix=inputs={len(c_sfx_labels)}:duration=longest:dropout_transition=0:normalize=0,apad,alimiter=limit=0.95[aout]")
                        else:
                            c_in += ["-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={slot_dur:.3f}"]
                            c_sfx_parts.append("[2:a]anull[aout]")
                        run(["ffmpeg", "-y", *c_in, "-filter_complex", ";".join(c_v + c_sfx_parts),
                             "-map", "[vout]", "-map", "[aout]",
                             "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "9", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
                             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                             "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-t", f"{out_d:.3f}", str(card_mov)])
                    draft_cards.append({"mov": card_mov, "start": st, "end": ed})
            else:
                by_group = defaultdict(list)
                for raw_ly, abs_ly in zip(cfg["remotionLayers"], resolved["remotionLayers"]):
                    merged = dict(abs_ly)
                    merged["_clip"] = raw_ly.get("clip", 0)
                    gkey = raw_ly.get("scene") or f"clip_{raw_ly.get('clip', 0)}"
                    by_group[gkey].append(merged)

                for gkey, layers_in_group in by_group.items():
                    is_scene = not str(gkey).startswith("clip_")
                    if len(layers_in_group) == 1:
                        ly = layers_in_group[0]
                        raw_mov = render_remotion_layer(ly, cache_dir, bundle_dir, args.skip_render)
                        cid = ly["compositionId"]
                        clip_idx = ly["_clip"]
                        is_fs = ly.get("props", {}).get("transparentBg") is False
                        mode_tag = "全屏" if is_fs else "透明"
                        at_tag = f"{float(ly.get('start', 0.0)):05.2f}s"
                        out_mov = fx_dir / f"{at_tag}_{cid}_{mode_tag}带音效.mov"
                        raw_dur = ffprobe_duration(raw_mov)
                        req_dur = round(float(ly.get("end", 0)) - float(ly.get("start", 0)), 3) if ("start" in ly and "end" in ly) else 0.0
                        target_dur = max(raw_dur, req_dur)
                        need_pad_v = target_dur > raw_dur + 0.05
                        events = _resolve_layer_sfx_events(sfx_map, ly, fps=fps)
                        in_args, fparts, labels = ["-i", str(raw_mov)], [], []
                        if need_pad_v:
                            fparts.append(f"[0:v]tpad=stop_mode=clone:stop_duration={target_dur - raw_dur:.3f},trim=0:{target_dur:.3f},format=yuva444p10le[vout]")
                        for i_ev, ev in enumerate(events, 1):
                            wav = SFX_DIR / ev["sfx"]
                            if not wav.exists():
                                continue
                            in_args += ["-i", str(wav)]
                            ms = int(round((float(ev["frame"]) / float(fps)) * 1000))
                            vol = float(ev.get("volume", 0.7))
                            fparts.append(f"[{len(labels) + 1}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{i_ev}]")
                            labels.append(f"[s{i_ev}]")
                        if labels:
                            fparts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:dropout_transition=0:normalize=0,apad,alimiter=limit=0.95[aout]")
                        else:
                            in_args += ["-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={target_dur:.3f}"]
                            fparts.append("[1:a]anull[aout]")
                        v_map = "[vout]" if need_pad_v else "0:v"
                        v_codec = ["-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "9", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
                                   "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"] if need_pad_v else ["-c:v", "copy"]
                        run(["ffmpeg", "-y", *in_args, "-filter_complex", ";".join(fparts),
                             "-map", v_map, "-map", "[aout]", *v_codec, "-c:a", "pcm_s16le",
                             "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-t", f"{target_dur:.3f}", str(out_mov)])
                        print(f"导出剪映组件：{out_mov.name}（{ly.get('start', 0):.2f}s–{ly.get('end', target_dur):.2f}s，时长 {target_dur:.2f}s）")
                    else:
                        # 跨镜或同镜多组件组合（支持 1–2 卡同屏或先后交替，按整片绝对时间算出连续总长）
                        scene_start = min(float(ly.get("start", ly.get("at", 0.0))) for ly in layers_in_group)
                        scene_end = max(float(ly.get("end", scene_start + 3.5)) for ly in layers_in_group)
                        scene_dur = max(0.5, round(scene_end - scene_start, 3))
                        is_fs = any(ly.get("props", {}).get("transparentBg") is False for ly in layers_in_group)
                        mode_tag = "全屏" if is_fs else "透明"
                        at_tag = f"{scene_start:05.2f}s"
                        label_tag = str(gkey) if is_scene else "组合"
                        out_mov = _next_free_mov(fx_dir / (f"01_{gkey}_{mode_tag}带音效.mov" if str(gkey) == "中段全屏动效" else f"{at_tag}_{label_tag}_{mode_tag}带音效.mov"))
                        # 底板始终全透明，由各组件自身 transparentBg 控制是否实底覆盖底层人物，空档期自动硬切回人物全屏
                        bg_src = f"color=c=black@0.0:s={W}x{H}:r={fps}:d={scene_dur:.3f},format=rgba"
                        in_args = ["-f", "lavfi", "-i", bg_src]
                        vparts = ["[0:v]null[base0]"]
                        cur = "base0"
                        sfx_inputs, sfx_parts, sfx_labels, sfx_specs = [], [], [], []
                        v_idx = 1
                        for i_ly, ly in enumerate(layers_in_group, 1):
                            ly_render = dict(ly)
                            ly_render["props"] = dict(ly.get("props", {}))
                            sc = float(ly.get("scale", 1.0))
                            has_box = "box" in ly
                            need_fs_bg = (ly_render["props"].get("transparentBg") is False) and (has_box or abs(sc - 1.0) > 1e-3)
                            if need_fs_bg:
                                ly_render["props"]["transparentBg"] = True
                            raw_mov = render_remotion_layer(ly_render, cache_dir, bundle_dir, args.skip_render)
                            at_s = round(float(ly.get("start", ly.get("at", scene_start))) - scene_start, 3)
                            end_s = round(float(ly.get("end", scene_end)) - scene_start, 3)
                            slot_dur = max(0.1, end_s - at_s)
                            raw_dur = ffprobe_duration(raw_mov)
                            eff_dur = raw_dur
                            trim_f = ""
                            pad_f = f"{trim_f}tpad=stop_mode=clone:stop_duration={max(0.100, slot_dur - eff_dur + 0.100):.3f},"
                            if has_box and (ly_render["props"].get("transparentBg") is True):
                                tx, ty, tw, th = [int(v) for v in ly["box"]]
                                bx, by, bw, bh = probe_alpha_bbox(raw_mov, max(0.2, eff_dur - 0.15))
                                k = min(tw / float(bw), th / float(bh))
                                sw = max(2, int(round(bw * k)) // 2 * 2)
                                sh = max(2, int(round(bh * k)) // 2 * 2)
                                crop_f = f"crop={bw}:{bh}:{bx}:{by},"
                                scale_f = f"scale={sw}:{sh}:flags=lanczos,"
                                al = ly.get("align", "center")
                                ox = tx if al == "left" else (tx + tw - sw if al == "right" else tx + (tw - sw) // 2)
                                oy = ty
                            else:
                                crop_f = ""
                                sw, sh = (int(round(W * sc)) // 2 * 2, int(round(H * sc)) // 2 * 2) if abs(sc - 1.0) > 1e-3 else (W, H)
                                scale_f = f"scale={sw}:{sh}:flags=lanczos," if abs(sc - 1.0) > 1e-3 else ""
                                ox = int(ly.get("x", (W - sw) // 2))
                                oy = int(ly["centerY"] - sh // 2) if "centerY" in ly else int(ly.get("y", (H - sh) // 2))
                            if need_fs_bg:
                                th_name = ly_render["props"].get("theme", "laochen")
                                fs_hex = "0xFFFFFF" if th_name == "jack" else "0x0A152C"
                                in_args += ["-f", "lavfi", "-i", f"color=c={fs_hex}@1.0:s={W}x{H}:r={fps}:d={scene_dur:.3f},format=rgba"]
                                vparts.append(f"[{cur}][{v_idx}:v]overlay=0:0:enable='between(t,{at_s:.3f},{end_s:.3f})':eof_action=pass[fs{i_ly}]")
                                cur = f"fs{i_ly}"
                                v_idx += 1
                            in_args += ["-i", str(raw_mov)]
                            vparts.append(f"[{v_idx}:v]{pad_f}{crop_f}{scale_f}setpts=PTS+{at_s:.3f}/TB[ov{i_ly}]")
                            vparts.append(f"[{cur}][ov{i_ly}]overlay=x={ox}:y={oy}:format=rgb:enable='between(t,{at_s:.3f},{end_s:.3f})':eof_action=pass[b{i_ly}]")
                            cur = f"b{i_ly}"
                            v_idx += 1
                            for ev in _resolve_layer_sfx_events(sfx_map, ly, fps=fps):
                                wav = SFX_DIR / ev["sfx"]
                                if not wav.exists():
                                    continue
                                ms = int(round((at_s + float(ev["frame"]) / float(fps)) * 1000))
                                vol = float(ev.get("volume", 0.7))
                                sfx_specs.append((wav, ms, vol))
                        for i_sfx, (wav, ms, vol) in enumerate(sfx_specs, 1):
                            sfx_inputs += ["-i", str(wav)]
                            a_idx = v_idx + i_sfx - 1
                            sfx_parts.append(f"[{a_idx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{i_sfx}]")
                            sfx_labels.append(f"[s{i_sfx}]")
                        vparts.append(f"[{cur}]trim=0:{scene_dur:.3f},format=yuva444p10le[vout]")
                        if sfx_labels:
                            sfx_parts.append(f"{''.join(sfx_labels)}amix=inputs={len(sfx_labels)}:duration=longest:dropout_transition=0:normalize=0,apad,alimiter=limit=0.95[aout]")
                        else:
                            in_args += ["-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={scene_dur:.3f}"]
                            a_idx = v_idx
                            sfx_parts.append(f"[{a_idx}:a]anull[aout]")
                        all_parts = ";".join(vparts + sfx_parts)
                        run(["ffmpeg", "-y", *in_args, *sfx_inputs, "-filter_complex", all_parts,
                             "-map", "[vout]", "-map", "[aout]",
                             "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "9", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
                             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                             "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-t", f"{scene_dur:.3f}", str(out_mov)])
                        print(f"导出剪映组合组件：{out_mov.name}（{scene_start:.2f}s–{scene_end:.2f}s，共 {scene_dur:.2f}s）")
        aud_dir = proj / "05_音频与字幕"
        aud_dir.mkdir(parents=True, exist_ok=True)
        bgm_cfg_file, bgm_vol = _resolve_bgm_cfg(cfg, proj)
        _copy_sfx = [
            "音效33_竹挥转场BambooSwing.wav",
            "音效03_压暗重音Hit.wav",
        ]
        if bgm_cfg_file is not None:
            _copy_sfx.insert(0, "BGM_通用底乐.wav")
        if cfg.get("intro"):
            _copy_sfx.append("开场_先停一下_定稿带音效.wav")
        if cfg.get("outro"):
            _copy_sfx.append("片尾_A3定稿音效.wav")
        for fn in _copy_sfx:
            src_f = SFX_DIR / fn
            if src_f.exists():
                shutil.copy2(src_f, aud_dir / fn)
        if not args.two_mov:
            from jianying_draft_exporter import export_jianying_draft
            bgm_p = bgm_cfg_file if (bgm_cfg_file and bgm_cfg_file.exists()) else None
            w_mov = wrap_mov if ("wrap_mov" in locals() and wrap_mov.exists()) else None
            broll_items = []
            for _b in cfg.get("brollTracks", []):
                if not _b.get("file"):
                    continue
                _bf = resolve_file(_b["file"], proj)
                if not _bf.exists():
                    continue
                _b_abs = to_abs(_b, plan)
                _b_dur = max(0.2, round(float(_b_abs.get("end", 0.0)) - float(_b_abs.get("start", 0.0)), 3))
                _ext = _bf.suffix.lower()
                _is_img = _ext in (".png", ".jpg", ".jpeg", ".webp")
                _is_dim = bool(_b.get("dim"))
                if _is_img or _is_dim:
                    # 静态图必须转为足长 30fps CFR MP4，防止剪映草稿 _add_video_safe 仅导入 1 帧 (0.04s)
                    _b_sig = hashlib.md5(f"{_bf}|{_bf.stat().st_mtime:.0f}|{_b_dur:.3f}|{_is_dim}|broll_v2".encode("utf-8")).hexdigest()[:8]
                    _b_out = card_cache_dir / f"_broll_{'dim_' if _is_dim else ''}{_b_sig}.mp4"
                    if not _b_out.exists():
                        _vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
                        if _is_dim:
                            _vf += f",lutrgb=r='val*{DIM_BRIGHT}':g='val*{DIM_BRIGHT}':b='val*{DIM_BRIGHT}',gblur=sigma={DIM_BLUR}"
                        _vf += f",fps={fps},format=yuv420p"
                        if _is_img:
                            run(["ffmpeg", "-y", "-loop", "1", "-t", f"{_b_dur + 0.15:.3f}", "-i", str(_bf),
                                 "-vf", _vf, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                                 "-r", str(fps), "-pix_fmt", "yuv420p", str(_b_out)])
                        else:
                            run(["ffmpeg", "-y", "-i", str(_bf), "-vf", _vf, "-an", "-c:v", "libx264",
                                 "-preset", "veryfast", "-crf", "18", "-r", str(fps), "-pix_fmt", "yuv420p", str(_b_out)])
                    _bf = _b_out
                broll_items.append({**_b_abs, "file": str(_bf)})
            # 自动为中段纯全屏人物生成同参数（0.36 / sigma=4）压暗模糊底，供 94px 视觉正中字幕承托
            for _pclp in _person_hero_clips:
                _ps = float(_pclp["start"])
                _pd = float(_pclp["dur"])
                _p_src = Path(_pclp["path"])
                if not _p_src.exists():
                    continue
                _p_sig = hashlib.md5(f"{_p_src}|{_ps:.3f}|{_pd:.3f}|{DIM_BRIGHT}|{DIM_BLUR}|ph_v1".encode("utf-8")).hexdigest()[:8]
                _p_out = card_cache_dir / f"_person_dim_{_p_sig}.mp4"
                if not _p_out.exists():
                    _pt0 = float(_pclp["trim"][0])
                    _pvf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},lutrgb=r='val*{DIM_BRIGHT}':g='val*{DIM_BRIGHT}':b='val*{DIM_BRIGHT}',gblur=sigma={DIM_BLUR},fps={fps},format=yuv420p"
                    run(["ffmpeg", "-y", "-ss", f"{_pt0:.3f}", "-t", f"{_pd + 0.05:.3f}", "-i", str(_p_src),
                         "-vf", _pvf, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                         "-r", str(fps), "-pix_fmt", "yuv420p", str(_p_out)])
                broll_items.append({"start": _ps, "end": _ps + _pd, "file": str(_p_out)})
            broll_items.sort(key=lambda x: float(x.get("start", 0.0)))
            # 过滤掉纯全屏人物压暗段（_person_hero_clips）内的冗余 pipRanges，防原亮 scale=1.0 PipSpeaker 盖死压暗背景
            pip_items = [
                p_abs for p_abs in (to_abs(p_it, plan) for p_it in cfg.get("pipRanges", []))
                if not any(
                    float(pc["start"]) <= (float(p_abs.get("start", 0.0)) + float(p_abs.get("end", 0.0))) * 0.5 < float(pc["start"]) + float(pc["dur"])
                    for pc in _person_hero_clips
                )
            ]
            cam_zooms = [to_abs(z_it, plan) for z_it in cfg.get("cameraZooms", [])]
            top_p = resolve_file(cfg["topTitle"], proj) if cfg.get("topTitle") else None
            top_d = float(outro["_at"]) if outro else body_end
            top_fade_mov = None
            if top_p and top_p.exists():
                top_fade_mov = fx_dir / "02_顶栏常驻标题_渐显.mov"
                if not top_fade_mov.exists() or top_p.stat().st_mtime > top_fade_mov.stat().st_mtime:
                    run(["ffmpeg", "-y", "-loop", "1", "-t", "1.050", "-i", str(top_p),
                         "-vf", "format=rgba,fade=t=in:st=0.08:d=0.18:alpha=1,premultiply=inplace=1,format=yuva444p10le",
                         "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "9", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
                         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                         "-an", "-t", "1.050", str(top_fade_mov)])
            master_audio_p = resolve_file(cfg["masterAudio"], proj) if cfg.get("masterAudio") else None
            master_audio_st = float(cfg.get("masterAudioStart", float(plan[0]["start"]) if plan else 0.0))
            if not (master_audio_p and master_audio_p.exists()) and plan:
                master_audio_p = build_master_voice_from_clips(plan, aud_dir / "master_voice_auto.wav")
            open_sfx_list = []
            _th_cfg = cfg.get("topHeader") if isinstance(cfg.get("topHeader"), dict) else None
            open_sfx_mode = cfg.get("openSfx", _th_cfg.get("openSfx", "c3") if _th_cfg else None)
            if open_sfx_mode == "c3":
                sfx_dir = SFX_DIR
                for fn, vol in (("音效03_压暗重音Hit.wav", 0.88), ("音效35_清脆悬停UiHover.wav", 0.72)):
                    sp = sfx_dir / fn
                    if sp.exists():
                        open_sfx_list.append((sp, vol))
            transition_items = []
            complex_pool = [
                "TR03-PillarSweep",
                "CT01-BroadcastLouvers",
                "CT02-SwissGridMosaic",
                "CT03-DiagonalRibbonWall",
                "CT07-CornerCheckeredMatte",
            ]
            tr_default_frames = {
                "TR03-PillarSweep": 20,
                "CT01-BroadcastLouvers": 22,
                "CT02-SwissGridMosaic": 24,
                "CT03-DiagonalRibbonWall": 24,
                "CT07-CornerCheckeredMatte": 26,
            }
            # 自动探测开场后的首个切点（相对于正片起点 pb_lead，兼容 opener: kinetic_text）
            _pb_lead = float(plan[0]["start"]) if plan else 0.0
            _first_cands = [
                float(x.get("start", 0.0))
                for x in (
                    [to_abs(ch, plan) if "clip" in ch else {"start": float(ch.get("start", 0.0)) + _pb_lead} for ch in cfg.get("progressChapters", [])]
                    + list(resolved.get("remotionLayers", []))
                    + list(broll_items)
                )
                if float(x.get("start", 0.0)) > _pb_lead + 1.0
            ]
            first_cut_pt = round(min(_first_cands), 3) if _first_cands else None

            # 自动计算非全屏真人的场景区间，用于开场/结尾圆窗背景及转场切点探测
            other_scene_ranges = [
                (float(ly.get("start", 0.0)), float(ly.get("end", 0.0)))
                for ly in resolved.get("remotionLayers", [])
                if (
                    bool(ly.get("backdrop"))
                    or (
                        ly.get("props", {}).get("transparentBg") is False
                        and not ly.get("props", {}).get("hollowMode")
                    )
                )
            ] + [
                (float(b.get("start", 0.0)), float(b.get("end", 0.0)))
                for b in broll_items
            ]

            # 首尾圆窗动态背景轨（LC-01 / JK-01）：
            #   - 开场：未启用旧 1.05s 封面时，铺 0.00s → first_cut_pt
            #   - 结尾：未启用旧 A3 片尾且未设 outroBg: false 时，铺 last_cut_pt → body_end（与开场同款）
            def _render_round_bg(seg_start, seg_dur, label):
                ibg_tpl = TPL_ROOT / "engine" / "tpl_intro_bg.html"
                if not ibg_tpl.exists() or seg_dur <= 0.5:
                    return None
                th_ibg = cfg.get("theme", "laochen")
                d_r = round(seg_dur, 3)
                ibg_cache = fx_dir / "_draft_card_cache"
                ibg_cache.mkdir(parents=True, exist_ok=True)
                ibg_sig = hashlib.md5(
                    f"{th_ibg}:{d_r}:{ibg_tpl.stat().st_mtime_ns}".encode("utf-8")
                ).hexdigest()[:10]
                ibg_mp4 = ibg_cache / f"_intro_bg_{th_ibg}_{ibg_sig}.mp4"
                if not ibg_mp4.exists():
                    ibg_cfg = ibg_cache / f"_intro_bg_{ibg_sig}.json"
                    ibg_cfg.write_text(
                        json.dumps({"theme": th_ibg, "duration": d_r}, ensure_ascii=False),
                        encoding="utf-8",
                    )
                    print(f"渲染{label}动态背景（{'JK-01' if th_ibg == 'jack' else 'LC-01'}）：{ibg_mp4.name}（{d_r:.2f}s）")
                    run([
                        "python3", str(RENDER), str(ibg_tpl), str(ibg_mp4),
                        "--duration", f"{d_r:.3f}", "--fps", str(fps),
                        "--config", str(ibg_cfg),
                    ])
                if ibg_mp4.exists():
                    return {"path": ibg_mp4, "start": round(seg_start, 3), "dur": d_r}
                return None

            bg_items = []
            if (not cfg.get("intro")) and first_cut_pt and (first_cut_pt > _pb_lead + 0.5):
                _ibg = _render_round_bg(_pb_lead, first_cut_pt - _pb_lead, "开场")
                if _ibg:
                    bg_items.append(_ibg)

            _last_scene_ends = [ed for _, ed in other_scene_ranges if ed < body_end - 0.5]
            last_cut_pt = round(max(_last_scene_ends), 3) if _last_scene_ends else None
            if (
                (not cfg.get("outro"))
                and (cfg.get("outroBg", True) is not False)
                and last_cut_pt is not None
                and (body_end - last_cut_pt > 0.5)
                and ((not first_cut_pt) or (last_cut_pt >= first_cut_pt))
            ):
                _obg = _render_round_bg(last_cut_pt, body_end - last_cut_pt, "结尾")
                if _obg:
                    bg_items.append(_obg)

            raw_tr = cfg.get("transitions", "auto")
            if raw_tr is False or raw_tr == []:
                tr_defs = []
            elif raw_tr == "auto" or raw_tr is None:
                # 仅在以下切点投放 Complex-Transitions（已彻底移除 Simple-Transitions）：
                #   1) 开场之后的第一个切点（自动探测，不写死 4s，绝不遗漏）
                #   2) 全屏人物 → 其他场景（全屏 HTML/Remotion 或 B-roll，含半屏 B-roll 卡）

                def _is_speaker_at(t: float) -> bool:
                    return not any(st <= t < ed for st, ed in other_scene_ranges)

                cand_pts = [st for st, _ in other_scene_ranges]
                if first_cut_pt is not None:
                    cand_pts.append(first_cut_pt)
                end_guard = float(outro["_at"]) if outro else body_end
                merged_pts = []
                for pt in sorted(cand_pts):
                    if pt <= _pb_lead + 1.0 or pt >= end_guard - 1.0:
                        continue
                    is_first = first_cut_pt is not None and abs(pt - first_cut_pt) <= 0.05
                    is_speaker_to_other = _is_speaker_at(pt - 0.15) and (not _is_speaker_at(pt + 0.15))
                    if not (is_first or is_speaker_to_other):
                        continue
                    if not merged_pts or pt - merged_pts[-1] >= 0.8:
                        merged_pts.append(round(pt, 3))
                tr_defs = [
                    {"at": pt, "compositionId": complex_pool[i % len(complex_pool)]}
                    for i, pt in enumerate(merged_pts)
                ]
            else:
                tr_defs = list(raw_tr)
            if tr_defs:
                tr_cache_dir = fx_dir / "_remotion_cache"
                tr_bundle_dir = ensure_remotion_bundle(REMOTION_ROOT / ".remotion_bundle")
                for tr in tr_defs:
                    cid = tr.get("compositionId")
                    if not cid:
                        continue
                    tr_abs = to_abs(tr, plan) if "clip" in tr else tr
                    at_sec = float(tr_abs.get("at", tr_abs.get("start", 0.0)))
                    tr_frames = int(tr.get("durationInFrames") or tr_default_frames.get(cid, 24))
                    tr_dur = tr_frames / float(fps)
                    tr_st = max(0.0, round((at_sec - tr_dur * 0.5) * float(fps)) / float(fps))
                    tr_props = {
                        "theme": cfg.get("theme", "laochen"),
                        "transparentBg": True,
                        "showPreviewBg": False,
                    }
                    tr_mov = render_remotion_layer(
                        {"compositionId": cid, "props": tr_props},
                        tr_cache_dir,
                        tr_bundle_dir,
                        args.skip_render,
                    )
                    transition_items.append({"path": tr_mov, "start": tr_st, "dur": tr_dur, "compositionId": cid})
            export_jianying_draft(
                proj.name,
                plan,
                draft_cards,
                w_mov,
                bgm_p if (bgm_p and bgm_p.exists() and bgm_vol > 0) else None,
                top_title_path=top_p if (top_p and top_p.exists()) else None,
                top_title_dur=top_d,
                top_fade_mov=top_fade_mov if (top_fade_mov and top_fade_mov.exists()) else None,
                broll_items=broll_items,
                pip_items=pip_items,
                camera_zooms=cam_zooms,
                bgm_volume=bgm_vol,
                total_dur=total,
                master_audio_path=master_audio_p if (master_audio_p and master_audio_p.exists()) else None,
                master_audio_start=master_audio_st,
                open_sfx_paths=open_sfx_list or None,
                open_sfx_start=float(cfg.get("openSfxStart", _pb_lead)),
                transition_items=transition_items or None,
                bg_items=bg_items or None,
                kinetic_opener=kinetic_info,
            )
        # 自动清理同类旧版散件 .mov（始终保留最新 2 版，绝不触碰 _draft_card_cache 与 06_成片）
        for _pat_base in ("00_全片顶层包装_透明带音效", "01_中段全屏动效_全屏带音效"):
            _cands = [
                p for p in fx_dir.glob(f"{_pat_base}*.mov")
                if p.is_file() and (p.stem == _pat_base or re.fullmatch(re.escape(_pat_base) + r"_v\d+", p.stem))
            ]
            _cands.sort(key=lambda p: p.stat().st_mtime, reverse=True)
            for _old in _cands[2:]:
                try:
                    _sz_mb = _old.stat().st_size / (1024 * 1024)
                    _old.unlink()
                    print(f"🧹 已自动清理旧版散件：{_old.name}（释放 {_sz_mb:.0f} MB）")
                except OSError as _e:
                    print(f"⚠️  清理 {_old.name} 失败：{_e}")
        # 可选清理同项目旧剪映草稿（默认只提示，传 --prune-drafts 才删除）
        _jy_root = Path.home() / "Movies/JianyingPro/User Data/Projects/com.lveditor.draft"
        if _jy_root.exists():
            _d_cands = [
                d for d in _jy_root.iterdir()
                if d.is_dir() and (d.name == proj.name or re.fullmatch(re.escape(proj.name) + r"_v\d+", d.name))
            ]
            _d_cands.sort(key=lambda d: d.stat().st_mtime, reverse=True)
            if len(_d_cands) > 2:
                if args.prune_drafts:
                    for _old_d in _d_cands[2:]:
                        try:
                            shutil.rmtree(_old_d)
                            print(f"🧹 已自动清理旧剪映草稿：{_old_d.name}")
                        except OSError as _e:
                            print(f"⚠️  清理草稿 {_old_d.name} 失败：{_e}")
                else:
                    print(f"💡 检测到同项目 {len(_d_cands)} 个剪映草稿；加 --prune-drafts 可自动保留最新 2 版。")
        print(f"DONE (剪映散件导出完成) → {fx_dir}")
        return

    tag = args.suffix or "_v1"
    under_overlays, mid_overlays, top_overlays = [], [], []
    if resolved.get("remotionLayers"):
        bundle_dir = ensure_remotion_bundle(REMOTION_ROOT / ".remotion_bundle")
        cache_dir = fx_dir / "_remotion_cache"
        dim_wins = [(float(d.get("start", 0.0)), float(d.get("end", 1e9))) for d in resolved.get("dimRanges", [])]
        for ly in resolved["remotionLayers"]:
            mov_path = render_remotion_layer(ly, cache_dir, bundle_dir, args.skip_render)
            at_s = float(ly.get("start", ly.get("at", 0.0)))
            end_s = float(ly["end"]) if "end" in ly else None
            ly_end = end_s if end_s is not None else at_s + 3.5
            extra = {
                "scale": float(ly.get("scale", 1.0)),
                "end": end_s,
                "loop_dur": (end_s - at_s) if ly.get("loop") and end_s is not None else None,
            }
            for k_opt in ("x", "y", "centerY"):
                if k_opt in ly:
                    extra[k_opt] = int(ly[k_opt])
            overlaps_dim = any(max(at_s, ds) < min(ly_end, de) for ds, de in dim_wins)
            z_mode = ly.get("z", "under")
            if overlaps_dim and z_mode == "under":
                z_mode = "top"
            target_list = top_overlays if z_mode == "top" else under_overlays
            target_list.append((mov_path, at_s, False, extra))

    if profile == "fast":
        ov = fx_dir / f"整片包装_透明{tag}.mov"
        cfg_for_tpl = fx_dir / f"_overlay_config{tag}.json"
        cfg_for_tpl.write_text(json.dumps(resolved, ensure_ascii=False), encoding="utf-8")
        tpl_path = resolve_file(cfg["overlayTemplate"], proj) if cfg.get("overlayTemplate") else PROFILES["fast"]["overlay_tpl"]
        if not (args.skip_render and ov.exists()):
            run([sys.executable, str(RENDER), str(tpl_path), str(ov),
                 "--config", str(cfg_for_tpl), "--duration", f"{total:.3f}", "--fps", str(fps), "--transparent"], quiet=False)
        mid_overlays.append((ov, 0.0, False, {}))
        if cfg.get("progressChapters"):
            pb_mov_f = fx_dir / f"02b_章节进度条_透明{tag}.mov"
            pb_cfg_f = fx_dir / f"_progress_config{tag}.json"
            pb_cfg_f.write_text(json.dumps({
                "theme": cfg.get("theme", "jack"),
                "total": round(total, 3),
                "fadeIn": bool(cfg.get("progressFadeIn", True)),
                "nameplate": cfg.get("nameplate", ""),
                "chapters": [{"label": c.get("label", ""), "start": float(c.get("start", 0.0)), "end": float(c.get("end", total))} for c in cfg["progressChapters"]],
            }, ensure_ascii=False), encoding="utf-8")
            pb_tpl = TPL_ROOT / "tpl_progress_bar.html"
            if pb_tpl.exists() and not (args.skip_render and pb_mov_f.exists()):
                run([sys.executable, str(RENDER), str(pb_tpl), str(pb_mov_f),
                     "--config", str(pb_cfg_f), "--duration", f"{total:.3f}", "--fps", str(fps),
                     "--transparent", "--premultiply"], quiet=False)
            if pb_mov_f.exists():
                mid_overlays.append((pb_mov_f, 0.0, False, {}))
    else:
        sub_mov = fx_dir / f"03_动态花字字幕_透明{tag}.mov"
        sub_cfg = fx_dir / "_subtitles_config.json"
        sub_cfg.write_text(json.dumps({
            "cues": subtitles,
            "lightRanges": cfg.get("lightRanges", []),
            "tokenStyle": cfg.get("subtitleStyle", ""),
            "subZoneTop": cfg.get("subZoneTop"),
        }, ensure_ascii=False), encoding="utf-8")
        if not (args.skip_render and sub_mov.exists()):
            run([sys.executable, str(RENDER), str(PROFILES["jingpin"]["subtitle_tpl"]), str(sub_mov),
                 "--config", str(sub_cfg), "--duration", f"{total:.3f}", "--fps", str(fps), "--transparent"], quiet=False)
        for ly in resolved.get("layers", []):       # 每期现造组件（已渲染好的 .mov/.mp4）
            mid_overlays.append((resolve_file(ly["file"], proj), float(ly.get("start", ly.get("at", 0))), False, {}))
        mid_overlays.append((sub_mov, 0.0, False, {}))
        if cfg.get("topTitle"):
            mid_overlays.append((resolve_file(cfg["topTitle"], proj), 0.0, True, {}))
        if (cfg.get("intro") or {}).get("mov"):
            mid_overlays.append((resolve_file(cfg["intro"]["mov"], proj), 0.0, False, {}))
        if outro and outro.get("mov"):
            mid_overlays.append((resolve_file(outro["mov"], proj), outro["_at"], False, {}))
    overlays = under_overlays + mid_overlays + top_overlays

    mix = proj / "05_音频与字幕" / "整片混音_BGM音效.wav"
    mix.parent.mkdir(parents=True, exist_ok=True)
    build_bgm_sfx(cfg, plan, total, proj, mix)

    # ---------------- FFmpeg 合成
    inputs, parts = [], []
    for c in plan:
        inputs += ["-i", str(c["path"])]
    n = len(plan)
    concat = []
    for i, c in enumerate(plan):
        clip_video_chain(i, c, profile, fps, f"{i}:v", f"v{i}", parts)
        st, ed = c["trim"]
        dur_a = max(0.02, (ed - st) / c["speed"])
        fd_a = min(0.006, dur_a / 4.0)
        atempo = f"atempo={c['speed']:.4f}," if abs(c["speed"] - 1) > 1e-4 else ""
        parts.append(f"[{i}:a]atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,{atempo}"
                     f"afade=t=in:st=0:d={fd_a:.4f},afade=t=out:st={max(0.0, dur_a - fd_a):.4f}:d={fd_a:.4f},"
                     f"aresample=48000,aformat=channel_layouts=stereo[a{i}]")
        concat.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(concat)}concat=n={n}:v=1:a=1[body0][voice0]")
    if cfg.get("filmGrade"):
        # 去 AI 磨皮数码感：极轻电影胶片微颗粒 + 暗部对比度拉深 + 微锐化 + 轻微暗角
        parts.append("[body0]eq=contrast=1.06:brightness=-0.015:saturation=0.95,"
                     "unsharp=3:3:0.35:3:3:0.0,noise=alls=7:allf=t+u,vignette=angle=0.38[body]")
    else:
        parts.append("[body0]null[body]")
    lead = plan[0]["start"]
    parts.append(f"color=c=black:s={W}x{H}:r={fps}:d={total:.3f}[bk]")
    parts.append(f"[body]setpts=PTS+{lead:.3f}/TB[bodyd]")
    parts.append("[bk][bodyd]overlay=eof_action=pass[base0]")
    cur = "base0"
    k = n
    for f, at, still, extra in overlays:
        if extra.get("loop_dur"):
            inputs += ["-stream_loop", "-1", "-t", f"{extra['loop_dur']:.3f}", "-i", str(f)]
        elif still:
            inputs += ["-loop", "1", "-t", f"{total:.3f}", "-i", str(f)]
        else:
            inputs += ["-i", str(f)]
        sc = extra.get("scale", 1.0)
        sw, sh = (int(round(W * sc)) // 2 * 2, int(round(H * sc)) // 2 * 2) if abs(sc - 1.0) > 1e-3 else (W, H)
        scale_f = f"scale={sw}:{sh}:flags=lanczos," if abs(sc - 1.0) > 1e-3 else ""
        ox = extra.get("x", (W - sw) // 2)
        oy = (extra["centerY"] - sh // 2) if "centerY" in extra else extra.get("y", (H - sh) // 2)
        end_s = extra.get("end")
        enable_f = f":enable='between(t,{at:.3f},{end_s:.3f})'" if end_s is not None else ""
        parts.append(f"[{k}:v]{scale_f}setpts=PTS+{at:.3f}/TB[ov{k}]")
        parts.append(f"[{cur}][ov{k}]overlay=x={ox}:y={oy}{enable_f}:eof_action=pass:format=auto[b{k}]")
        cur = f"b{k}"
        k += 1
    parts.append(f"[{cur}]trim=0:{total:.3f},format=yuv420p[vout]")
    inputs += ["-i", str(mix)]
    parts.append(f"[voice0]{VOICE_CHAIN_AF},adelay={int(lead * 1000)}|{int(lead * 1000)},"
                 f"apad,atrim=0:{total:.3f}[voice]")
    parts.append(f"[voice][{k}:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]")

    out = proj / "06_成片" / f"{proj.name}_成片{args.suffix}.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[vout]", "-map", "[aout]",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
         "-movflags", "+faststart", str(out)])
    print(f"DONE → {out}")


if __name__ == "__main__":
    main()
