#!/usr/bin/env python3
"""
统一合片引擎（精品流 / jack快速 共用）—— 零剪映自动剪辑直出成片

用法：
  python3 素材库/HTML动效模板/engine/build_video.py 产出/脚本XX_主题 [--resolve-only] [--skip-render] [--suffix _v2]

配置：产出/脚本XX_主题/04_HTML动效/video_config.json
  所有时间默认写「镜头内相对时间」（"clip": 镜号从 1 开始, "at": 秒），引擎按实际裁切/倍速自动换算，
  改一镜的裁切或倍速，后面所有卡片/字幕/音效不用手动挪。

两种预设（profile）：
  jack     ：全自动；整片包装走 jack_fast/tpl_jack_fast.html（紫靛 Token），无片头片尾
  jingpin  ：精品流；字幕走 tpl_subtitles.html（style_H Token）+ 开场封面 / 顶栏 / A3 片尾 + 每期现造组件 layers
            审核点由工作流文档规定（--resolve-only 先出时间轴给你看，确认后再出片）
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parent
TPL_ROOT = ENGINE.parent
sys.path.insert(0, str(ENGINE))
from auto_timing import analyze_clip, build_clip_cues, ffprobe_duration  # noqa: E402

RENDER = TPL_ROOT / "render_html_video.py"
SFX_DIR = ENGINE / "sfx"

PROFILES = {
    "jack": {
        "overlay_tpl": TPL_ROOT / "jack_fast" / "tpl_jack_fast.html",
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


# ================================================================ 时间轴
def plan_timeline(cfg, clips, profile):
    """逐镜：自动裁头尾气口 → 倍速 → 得到每镜在整片中的起点。"""
    lead = float(cfg.get("intro", {}).get("lead", 0.0)) if cfg.get("intro") else 0.0
    auto_trim = cfg.get("autoTrim", PROFILES[profile]["auto_trim"])
    plan, t = [], lead
    clip_cfgs = cfg.get("clips", [])
    for i, path in enumerate(clips):
        cc = clip_cfgs[i] if i < len(clip_cfgs) else {}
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
        out_dur = (ed - st) / spd
        plan.append({"index": i + 1, "path": path, "trim": (st, ed), "speed": spd,
                     "start": t, "dur": out_dur, "info": rel, "cfg": cc})
        t += out_dur
    return plan, t


def to_abs(item, plan, key_at="at"):
    """镜头相对时间 → 整片绝对时间（clip + at / start / end）。"""
    it = dict(item)
    if "clip" not in it:
        return it
    c = plan[int(it.pop("clip")) - 1]
    f = lambda x: round(c["start"] + float(x) / c["speed"], 3)
    for k in ("at", "start", "end"):
        if k in it:
            it[k] = f(it[k])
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


# ================================================================ 音频（BGM + 音效）
def build_bgm_sfx(cfg, plan, total, proj, out_wav):
    inputs, parts, labels = [], [], []
    idx = 0
    if cfg.get("bgm"):
        inputs += ["-stream_loop", "-1", "-i", str(resolve_file(cfg["bgm"], proj))]
        vol = float(cfg.get("bgmVolume", 0.125))
        mutes = [to_abs(m, plan) for m in cfg.get("bgmMuteRanges", [])]
        if mutes:
            conds = "+".join(f"between(t,{m['start']},{m['end']})" for m in mutes)
            expr = f"if(gt({conds},0),0,{vol})"
        else:
            expr = str(vol)
        parts.append(f"[0:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,volume='{expr}':eval=frame,"
                     f"afade=t=out:st={max(0, total - 1.2):.3f}:d=1.2[bgm]")
        labels.append("[bgm]")
        idx = 1
    cues = [to_abs(a, plan) for a in cfg.get("audioCues", [])]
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
    ap.add_argument("--skip-render", action="store_true", help="复用已渲染的透明层（时间轴没变时用）")
    ap.add_argument("--suffix", default="")
    args = ap.parse_args()

    proj = args.project_dir.resolve()
    fx_dir = proj / "04_HTML动效"
    cfg = json.loads((fx_dir / "video_config.json").read_text(encoding="utf-8"))
    profile = cfg.get("profile", "jack")
    fps = int(cfg.get("fps", 30))
    clips = list_clips(proj)
    if not clips:
        sys.exit("02_AI分镜视频/ 里还没有镜头。")

    plan, body_end = plan_timeline(cfg, clips, profile)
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
    resolved = {
        "profile": profile, "duration": total, "fps": fps,
        "timeline": [{"clip": c["index"], "file": c["path"].name, "start": round(c["start"], 3),
                      "dur": round(c["dur"], 3), "trim": [round(x, 3) for x in c["trim"]], "speed": c["speed"]}
                     for c in plan],
        "subtitles": subtitles,
    }
    for key in ("cards", "headlines", "flashes", "dimRanges", "layers"):
        if key in cfg:
            resolved[key] = [to_abs(x, plan) for x in cfg[key]]
    for key in ("urlLabel", "topTitle", "lightRanges", "theme"):
        if key in cfg:
            resolved[key] = cfg[key]
    (fx_dir / "_resolved.json").write_text(json.dumps(resolved, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"时间轴：{len(plan)} 镜，正片 {body_end:.2f}s，总长 {total:.2f}s，字幕 {len(subtitles)} 条 → 04_HTML动效/_resolved.json")
    if args.resolve_only:
        return

    tag = args.suffix or "_v1"
    overlays = []                                   # (文件, 起点秒, 是否循环静图)
    if profile == "jack":
        ov = fx_dir / f"整片包装_透明{tag}.mov"
        cfg_for_tpl = fx_dir / "_overlay_config.json"
        cfg_for_tpl.write_text(json.dumps(resolved, ensure_ascii=False), encoding="utf-8")
        if not (args.skip_render and ov.exists()):
            run([sys.executable, str(RENDER), str(PROFILES["jack"]["overlay_tpl"]), str(ov),
                 "--config", str(cfg_for_tpl), "--duration", f"{total:.3f}", "--fps", str(fps), "--transparent"], quiet=False)
        overlays.append((ov, 0.0, False))
    else:
        sub_mov = fx_dir / f"03_动态花字字幕_透明{tag}.mov"
        sub_cfg = fx_dir / "_subtitles_config.json"
        sub_cfg.write_text(json.dumps({"cues": subtitles, "lightRanges": cfg.get("lightRanges", [])},
                                      ensure_ascii=False), encoding="utf-8")
        if not (args.skip_render and sub_mov.exists()):
            run([sys.executable, str(RENDER), str(PROFILES["jingpin"]["subtitle_tpl"]), str(sub_mov),
                 "--config", str(sub_cfg), "--duration", f"{total:.3f}", "--fps", str(fps), "--transparent"], quiet=False)
        for ly in resolved.get("layers", []):       # 每期现造组件（已渲染好的 .mov/.mp4）
            overlays.append((resolve_file(ly["file"], proj), float(ly.get("start", ly.get("at", 0))), False))
        overlays.append((sub_mov, 0.0, False))
        if cfg.get("topTitle"):
            overlays.append((resolve_file(cfg["topTitle"], proj), 0.0, True))
        if cfg.get("intro", {}).get("mov"):
            overlays.append((resolve_file(cfg["intro"]["mov"], proj), 0.0, False))
        if outro and outro.get("mov"):
            overlays.append((resolve_file(outro["mov"], proj), outro["_at"], False))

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
        atempo = f"atempo={c['speed']:.4f}," if abs(c["speed"] - 1) > 1e-4 else ""
        parts.append(f"[{i}:a]atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,{atempo}"
                     f"aresample=48000,aformat=channel_layouts=stereo[a{i}]")
        concat.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(concat)}concat=n={n}:v=1:a=1[body][voice0]")
    lead = plan[0]["start"]
    parts.append(f"color=c=black:s={W}x{H}:r={fps}:d={total:.3f}[bk]")
    parts.append(f"[body]setpts=PTS+{lead:.3f}/TB[bodyd]")
    parts.append("[bk][bodyd]overlay=eof_action=pass[base0]")
    cur = "base0"
    k = n
    for f, at, still in overlays:
        if still:
            inputs += ["-loop", "1", "-t", f"{total:.3f}", "-i", str(f)]
        else:
            inputs += ["-i", str(f)]
        parts.append(f"[{k}:v]setpts=PTS+{at:.3f}/TB[ov{k}]")
        parts.append(f"[{cur}][ov{k}]overlay=eof_action=pass:format=auto[b{k}]")
        cur = f"b{k}"
        k += 1
    parts.append(f"[{cur}]trim=0:{total:.3f},format=yuv420p[vout]")
    inputs += ["-i", str(mix)]
    parts.append(f"[voice0]loudnorm=I=-16:TP=-1.5:LRA=11,adelay={int(lead * 1000)}|{int(lead * 1000)},"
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
