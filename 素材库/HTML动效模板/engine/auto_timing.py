#!/usr/bin/env python3
"""
自动断句 + 停顿对齐（不用语音识别模型）

思路：
1. FFmpeg silencedetect 找出每个镜头的「开口点 / 收口点 / 句中换气停顿」；
2. 把这一镜台词按标点切成 ≤ 12 字的短句；
3. 按字数比例把短句铺到开口~收口区间，再把标点处的断点吸附到最近的真实停顿上；
4. 按规则把短句组装成字幕 cue（staggered / flash_relay / kinetic_pop / stack_clear / clean_anchor），
   时间全部是「镜头内相对时间」，由 build_video.py 换算成整片绝对时间。

可单独调试：
  python3 auto_timing.py 某镜.mp4 "这一镜的台词，逗号分句。"
"""

import json
import re
import subprocess
import sys
from pathlib import Path

PUNCT_STRONG = "。！？!?；;"
PUNCT_WEAK = "，、,：:"
ALL_PUNCT = PUNCT_STRONG + PUNCT_WEAK
MAX_PHRASE = 12      # 每屏短句最多字数
MIN_PHRASE = 3       # 少于这个字数并入相邻短句


# ---------------------------------------------------------------- 音频分析
def ffprobe_duration(path: Path) -> float:
    """优先取视频流时长（与剪映时间轴对齐）；无视频流时退回容器 format=duration。"""
    try:
        v_out = subprocess.check_output([
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
            stderr=subprocess.DEVNULL).decode().strip()
        if v_out and v_out != "N/A":
            return float(v_out)
    except Exception:
        pass
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)]).decode().strip()
    return float(out)


def detect_silences(path: Path, noise_db: float = -32.0, min_dur: float = 0.12):
    """返回 [(start, end), ...] 静音区间（秒）。"""
    proc = subprocess.run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn",
        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-f", "null", "-"],
        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    sil, cur = [], None
    for line in proc.stderr.splitlines():
        m = re.search(r"silence_start: ([\d.]+)", line)
        if m:
            cur = float(m.group(1))
        m = re.search(r"silence_end: ([\d.]+)", line)
        if m and cur is not None:
            sil.append((cur, float(m.group(1))))
            cur = None
    if cur is not None:
        sil.append((cur, ffprobe_duration(path)))
    return sil


def analyze_clip(path: Path):
    """开口点、收口点、句中停顿（相对镜头起点）。"""
    dur = ffprobe_duration(path)
    sil = detect_silences(path)
    s0, s1 = 0.0, dur
    inner = []
    for a, b in sil:
        if a <= 0.05:                 # 开头静音
            s0 = max(s0, b)
        elif b >= dur - 0.05:         # 结尾静音
            s1 = min(s1, a)
        else:
            inner.append((a, b))
    if s1 - s0 < 0.5:                 # 检测失败兜底
        s0, s1, inner = 0.0, dur, []
    return {"duration": dur, "speech_start": s0, "speech_end": s1, "pauses": inner}


# ---------------------------------------------------------------- 文本切分
def _clean_len(s: str) -> int:
    return len(re.sub(f"[{re.escape(ALL_PUNCT)}\\s]", "", s))


def split_phrases(text: str, protect=()):
    """按标点切短句；超长句在中点附近切开，但不切断关键词。"""
    raw = re.findall(f"[^{re.escape(ALL_PUNCT)}]+[{re.escape(ALL_PUNCT)}]*", text.strip())
    out = []
    for seg in raw:
        seg = seg.strip()
        if not seg:
            continue
        while _clean_len(seg) > MAX_PHRASE:
            mid = len(seg) // 2
            best = None
            for d in range(0, mid):
                for c in (mid - d, mid + d):
                    if 2 <= c <= len(seg) - 2 and not any(
                            seg.find(h) != -1 and seg.find(h) < c < seg.find(h) + len(h) for h in protect if h):
                        best = c
                        break
                if best:
                    break
            best = best or mid
            out.append(seg[:best])
            seg = seg[best:]
        out.append(seg)
    # 合并过短
    merged = []
    for p in out:
        if merged and (_clean_len(p) < MIN_PHRASE or _clean_len(merged[-1]) < MIN_PHRASE) \
                and _clean_len(merged[-1]) + _clean_len(p) <= MAX_PHRASE + 2:
            merged[-1] += p
        else:
            merged.append(p)
    return merged


def display_text(p: str) -> str:
    """屏幕显示去掉句尾逗号/句号，保留问号叹号。"""
    return p.rstrip("，、,。；;：: ").strip()


# ---------------------------------------------------------------- 时间分配
def time_phrases(phrases, info):
    """返回每个短句的 (start, end)，相对镜头起点。"""
    s0, s1 = info["speech_start"], info["speech_end"]
    weights = []
    for p in phrases:
        w = _clean_len(p)
        if p and p[-1] in PUNCT_STRONG:
            w += 1.2                  # 句末自然停顿
        elif p and p[-1] in PUNCT_WEAK:
            w += 0.6
        weights.append(max(w, 1))
    total = sum(weights)
    bounds = [s0]
    acc = 0.0
    for w in weights[:-1]:
        acc += w
        bounds.append(s0 + (s1 - s0) * acc / total)
    # 吸附：估算断点 ±0.4s 内有真实停顿，断点改为停顿结束（下一句开口）
    pauses = info["pauses"]
    for i in range(1, len(bounds)):
        if not phrases[i - 1] or phrases[i - 1][-1] not in ALL_PUNCT:
            continue
        cand = [b for a, b in pauses if abs(((a + b) / 2) - bounds[i]) <= 0.4]
        if cand:
            nb = min(cand, key=lambda x: abs(x - bounds[i]))
            if bounds[i - 1] + 0.35 < nb < s1 - 0.3:
                bounds[i] = nb
    spans = []
    for i, st in enumerate(bounds):
        ed = bounds[i + 1] if i + 1 < len(bounds) else s1
        spans.append((round(max(0.0, st - 0.06), 3), round(ed, 3)))   # 字比嘴早 60ms 出现，观感更跟手
    return spans


# ---------------------------------------------------------------- 组装字幕 cue
def _pick_hl(text, highlights, danger):
    hs = [h for h in highlights if h and h in text]
    if not hs:
        return None, None
    h = hs[0]
    return h, ("danger" if h in danger else None)


def build_clip_cues(clip_cfg: dict, info: dict, clip_index: int, has_card: bool = False):
    text = clip_cfg.get("text", "").strip()
    if not text:
        return []
    highlights = clip_cfg.get("highlight", []) or []
    if isinstance(highlights, str):
        highlights = [highlights]
    danger = clip_cfg.get("danger", []) or []
    mode = clip_cfg.get("mode", "auto")
    phrases = split_phrases(text, protect=highlights)
    spans = time_phrases(phrases, info)
    items = []
    for p, (st, ed) in zip(phrases, spans):
        hl, acc = _pick_hl(p, highlights, danger)
        ln = {"text": display_text(p), "at": st}
        if hl:
            ln["highlight"] = hl
        if acc:
            ln["accent"] = acc
        items.append((ln, st, ed, p))
    clip_end = min(info["duration"], info["speech_end"] + 0.25)

    def end_of(k):
        return items[k + 1][1] if k + 1 < len(items) else clip_end

    cues = []
    if mode == "auto" and has_card:
        mode = "clean_anchor"

    if mode in ("clean_anchor", "flash_relay", "kinetic_pop"):
        for k, (ln, st, ed, _) in enumerate(items):
            cues.append({"mode": mode, "start": st, "end": end_of(k), "lines": [ln]})
    elif mode == "stack_clear":
        for g in range(0, len(items), 3):
            grp = items[g:g + 3]
            cues.append({"mode": "stack_clear", "start": grp[0][1], "end": end_of(g + len(grp) - 1),
                         "lines": [x[0] for x in grp]})
    else:   # auto：智能调度 10 模式 + 9 入场 + 4 关键词特效（裸字优先，绝不单调）
        k = 0
        line_anims = ["pop", "slam", "wipe", "flip", "blur_in", "rise", "stamp_drop", "tracking_snap", "bounce_drop"]
        single_modes = ["char_wave", "type_reveal", "kinetic_pop", "flash_relay"]
        kw_anims = ["wave_underline_svg", "", "kw_slam", "kinetic_shadow_layer", "marker", ""]
        ai = clip_index * 2
        last_mode = ""
        while k < len(items):
            ln, st, ed, raw = items[k]
            clean_n = _clean_len(raw)
            is_punch = (raw[-1:] in "？！?!" or ln.get("accent") == "danger") and clean_n <= 7

            # 1. 短痛点 / 反问爆点 -> 轮换 kinetic_pop / stamp_drop / slam
            if is_punch or mode == "kinetic_pop":
                if last_mode != "kinetic_pop":
                    cues.append({"mode": "kinetic_pop", "anim": "bounce_drop", "start": st, "end": end_of(k), "lines": [ln]})
                    last_mode = "kinetic_pop"
                else:
                    cues.append({"mode": "flash_relay", "anim": "stamp_drop", "start": st, "end": end_of(k), "lines": [ln]})
                    last_mode = "stamp_drop"
                ai += 1
                k += 1
                continue

            # 2. 连续 3 个短句（每句 <= 7 字）-> word_cascade 逐词咬字弹入（纯裸字放大换色）
            if k + 2 < len(items) and all(_clean_len(items[k + j][3]) <= 7 for j in range(3)) and last_mode != "word_cascade":
                words = [{"text": items[k + j][0]["text"], "at": items[k + j][1],
                          "accent": items[k + j][0].get("accent") or ("accent" if items[k + j][0].get("highlight") else None),
                          "box": False} for j in range(3)]
                cues.append({"mode": "word_cascade", "start": st, "end": end_of(k + 2), "words": words})
                last_mode = "word_cascade"
                ai += 1
                k += 3
                continue

            # 3. 带高亮的金句单行（轮换 char_wave / type_reveal / kinetic_pop / flash_relay + 丰富入场动画）
            if ln.get("highlight") and (ai % 2 == 1) and last_mode not in ("char_wave", "type_reveal", "kinetic_pop"):
                pick = single_modes[ai % len(single_modes)]
                anim = line_anims[ai % len(line_anims)]
                ka = kw_anims[ai % len(kw_anims)]
                ln_copy = dict(ln)
                if ka and pick == "flash_relay":
                    ln_copy["kwAnim"] = ka
                ai += 1
                cues.append({"mode": pick, "anim": anim, "start": st, "end": end_of(k), "lines": [ln_copy]})
                last_mode = pick
                k += 1
                continue

            # 4. 两句一组 -> staggered / stack_clear（全部带上轮换入场动画 + 关键词特效）
            if k + 1 < len(items) and not (items[k + 1][3][-1:] in "？！?!" and _clean_len(items[k + 1][3]) <= 7):
                anim = line_anims[ai % len(line_anims)]
                ka = kw_anims[ai % len(kw_anims)]
                lns = [dict(items[k][0]), dict(items[k + 1][0])]
                if ka:
                    for l in lns:
                        if l.get("highlight"):
                            l["kwAnim"] = ka
                if ai % 3 == 2 and last_mode != "stack_clear":
                    cues.append({"mode": "stack_clear", "anim": anim, "start": st, "end": end_of(k + 1), "lines": lns})
                    last_mode = "stack_clear"
                else:
                    cues.append({"mode": "staggered", "anim": anim, "start": st, "end": end_of(k + 1), "lines": lns})
                    last_mode = f"staggered_{anim}"
                ai += 1
                k += 2
            else:
                anim = "stamp_drop" if ln.get("accent") == "danger" else line_anims[ai % len(line_anims)]
                ln_copy = dict(ln)
                ka = kw_anims[ai % len(kw_anims)]
                if ka and ln_copy.get("highlight"):
                    ln_copy["kwAnim"] = ka
                cues.append({"mode": "flash_relay", "anim": anim,
                             "start": st, "end": end_of(k), "lines": [ln_copy]})
                last_mode = "flash_relay"
                ai += 1
                k += 1
    return cues


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    clip = Path(sys.argv[1])
    inf = analyze_clip(clip)
    print(json.dumps(inf, ensure_ascii=False))
    print(json.dumps(build_clip_cues({"text": sys.argv[2]}, inf, 0), ensure_ascii=False, indent=1))
