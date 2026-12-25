#!/usr/bin/env python3
"""
词级时间戳提取与 cueWords 解析引擎（基于本地 whisper-cli + ggml-large-v3-turbo.bin）

用法：
  # 1. 对整条干声（Audio-First 或即梦原声合并轨）生成 05_音频与字幕/words.json
  python3 "素材库/HTML动效模板/engine/word_timing.py" \
    "产出/脚本XX_主题简称/05_音频与字幕/master_voice.wav" \
    --out "产出/脚本XX_主题简称/05_音频与字幕/words.json" \
    --offset 1.05 \
    --prompt "可选逐字稿提示词，提高专有名词准确率"

  # 2. 在 build_video.py 中自动调用 resolve_cue_words()：
  #    组件 props 写 "cueWords": ["下单", "寄件", "送"]（支持 "送#2" 指定第 2 次出现）
  #    会自动换算为相对组件 start 的 30fps 帧号 cueFrames。
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Dict, List, Optional, Tuple

ENGINE_DIR = Path(__file__).resolve().parent
DEFAULT_MODEL = ENGINE_DIR / "models" / "ggml-large-v3-turbo.bin"
PUNCT_RE = re.compile(r'[\s，。！？、；：“”‘’（）()\[\]【】,.!?;:\'"\-—…·]+')


def _clean_text(s: str) -> str:
    return PUNCT_RE.sub("", s or "")


def _parse_whisper_json(data: dict, offset_s: float = 0.0) -> List[Dict]:
    """从 whisper-cli -ojf JSON 中提取字/词级时间戳（优先 token 级，兼容段级回退）。"""
    words: List[Dict] = []
    for seg in data.get("transcription", []):
        tokens = seg.get("tokens") or []
        seg_words: List[Dict] = []
        for tk in tokens:
            raw = tk.get("text", "")
            # 跳过 whisper 特殊控制 token（如 [_BEG_], [_TT_123]）
            if not raw or raw.startswith("[_") and raw.endswith("]"):
                continue
            txt = _clean_text(raw)
            if not txt:
                continue
            offsets = tk.get("offsets") or {}
            st = float(offsets.get("from", 0)) / 1000.0 + offset_s
            ed = float(offsets.get("to", 0)) / 1000.0 + offset_s
            if ed < st:
                ed = st
            prob = tk.get("p")
            # 中文单 token 若包含多字，按字数均匀切分并标记 estimated
            n = len(txt)
            if n == 1:
                seg_words.append({
                    "w": txt,
                    "start": round(st, 3),
                    "end": round(ed, 3),
                    "p": round(float(prob), 3) if prob is not None else None,
                    "estimated": False,
                })
            else:
                dur = max(0.0, ed - st)
                for idx, ch in enumerate(txt):
                    seg_words.append({
                        "w": ch,
                        "start": round(st + dur * idx / n, 3),
                        "end": round(st + dur * (idx + 1) / n, 3),
                        "p": round(float(prob), 3) if prob is not None else None,
                        "estimated": True,
                    })
        if seg_words:
            words.extend(seg_words)
        else:
            # 兜底：无 token 时间戳时按段均摊并标记 estimated
            txt = _clean_text(seg.get("text", ""))
            if not txt:
                continue
            offsets = seg.get("offsets") or {}
            st = float(offsets.get("from", 0)) / 1000.0 + offset_s
            ed = float(offsets.get("to", 0)) / 1000.0 + offset_s
            dur = max(0.0, ed - st)
            for idx, ch in enumerate(txt):
                words.append({
                    "w": ch,
                    "start": round(st + dur * idx / len(txt), 3),
                    "end": round(st + dur * (idx + 1) / len(txt), 3),
                    "p": None,
                    "estimated": True,
                })
    return words


def extract_words(
    media_path: Path,
    model_path: Optional[Path] = None,
    lang: str = "zh",
    offset_s: float = 0.0,
    prompt: str = "",
    use_dtw: bool = True,
) -> Dict:
    """运行 whisper-cli 并返回标准化 words.json 结构。"""
    whisper_bin = shutil.which("whisper-cli")
    if not whisper_bin:
        raise RuntimeError("未找到 whisper-cli，请确认已安装 whisper.cpp。")
    model = Path(model_path) if model_path else DEFAULT_MODEL
    if not model.exists():
        raise FileNotFoundError(f"未找到 Whisper 模型：{model}")
    if not media_path.exists():
        raise FileNotFoundError(f"未找到音频/视频文件：{media_path}")

    with tempfile.TemporaryDirectory(prefix="wt_") as tmp:
        tmp_dir = Path(tmp)
        wav_path = tmp_dir / "audio16k.wav"
        # 统一转为 16kHz 单声道 WAV，避免采样率/容器兼容问题
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(media_path), "-vn", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        out_prefix = tmp_dir / "res"
        cmd = [
            whisper_bin,
            "-m", str(model),
            "-f", str(wav_path),
            "-l", lang,
            "-ojf",
            "-of", str(out_prefix),
            "-np",
        ]
        if use_dtw:
            cmd += ["-dtw", "large.v3.turbo"]
        if prompt:
            cmd += ["--prompt", prompt]
        subprocess.run(cmd, check=True)
        res_json = Path(f"{out_prefix}.json")
        if not res_json.exists():
            raise RuntimeError("whisper-cli 未生成 JSON 输出文件。")
        data = json.loads(res_json.read_text(encoding="utf-8"))

    words = _parse_whisper_json(data, offset_s=offset_s)
    return {
        "source": str(media_path),
        "model": model.name,
        "lang": lang,
        "offset": offset_s,
        "dtw": use_dtw,
        "count": len(words),
        "words": words,
    }


def _parse_cue_spec(spec) -> Tuple[str, int, float]:
    """支持 '下单'、'下单#2'、{'word': '下单', 'n': 2, 'offset': -0.05}。"""
    if isinstance(spec, dict):
        return _clean_text(str(spec.get("word", ""))), max(1, int(spec.get("n", 1))), float(spec.get("offset", 0.0))
    s = str(spec).strip()
    m = re.match(r'^(.+?)#(\d+)$', s)
    if m:
        return _clean_text(m.group(1)), max(1, int(m.group(2))), 0.0
    return _clean_text(s), 1, 0.0


def find_word_time(words: List[Dict], phrase: str, occurrence: int = 1, min_t: float = 0.0, max_t: Optional[float] = None) -> Optional[float]:
    """在 words 列表中按连续字符匹配短语，返回第 occurrence 次命中的起音秒数。"""
    target = _clean_text(phrase).lower()
    if not target or not words:
        return None
    # 拼接全文并建立字符→word索引映射
    chars: List[str] = []
    owners: List[int] = []
    for idx, w in enumerate(words):
        t = float(w.get("start", 0.0))
        if t < min_t - 0.01 or (max_t is not None and t > max_t + 0.01):
            continue
        ch_str = _clean_text(str(w.get("w", ""))).lower()
        for ch in ch_str:
            chars.append(ch)
            owners.append(idx)
    joined = "".join(chars)
    pos = 0
    hits = 0
    while True:
        found = joined.find(target, pos)
        if found == -1:
            return None
        hits += 1
        if hits == occurrence:
            return float(words[owners[found]]["start"])
        pos = found + 1


def resolve_cue_words(
    cue_words: List,
    words: List[Dict],
    slot_start: float,
    slot_end: Optional[float] = None,
    fps: int = 30,
    lead_frames: int = 6,
) -> Tuple[List[int], List[str]]:
    """
    将 cueWords 解析为相对组件 slot_start 的帧号数组 cueFrames（默认提前 lead_frames=6 帧 / 0.20s 抵消识别与缓动滞后）。
    返回 (cue_frames, warnings)。
    """
    frames: List[int] = []
    warnings: List[str] = []
    for item in cue_words:
        phrase, occ, extra_s = _parse_cue_spec(item)
        # 优先在本组件时间窗内查找；找不到再放宽到全片（带警告）
        t = find_word_time(words, phrase, occurrence=occ, min_t=slot_start, max_t=slot_end)
        if t is None:
            t = find_word_time(words, phrase, occurrence=occ, min_t=0.0, max_t=None)
            if t is not None:
                warnings.append(f"'{phrase}' 未落在 [{slot_start:.2f}s, {slot_end:.2f}s] 窗内，已使用全片匹配 {t:.2f}s")
        if t is None:
            warnings.append(f"未在 words.json 中匹配到 '{phrase}'，已回退为帧 0")
            frames.append(0)
        else:
            rel_f = max(0, round((t + extra_s - slot_start) * fps) - int(lead_frames))
            frames.append(rel_f)
    return frames, warnings


def attach_subtitle_char_times(
    subtitles: List[Dict],
    words: List[Dict],
    pad_s: float = 0.4,
) -> Tuple[int, int]:
    """将 words.json 真实字级时间戳注入每条字幕行的 ln['charTimes']（供 subtitle_engine.js 真逐字触发）。

    返回 (matched_lines, total_lines)。未匹配到或已手写 charTimes 的行保持原样，安全回退为匀速 step。
    """
    if not subtitles or not words:
        return 0, 0
    matched = 0
    total = 0
    for cue in subtitles:
        c_start = float(cue.get("start", 0.0))
        c_end = float(cue.get("end", c_start + 3.0))
        win = [
            w for w in words
            if float(w.get("end", w.get("start", 0.0))) >= c_start - pad_s
            and float(w.get("start", 0.0)) <= c_end + pad_s
        ]
        if not win:
            total += len(cue.get("lines") or [])
            continue
        win_chars = "".join(str(w.get("w", "")) for w in win)
        cursor = 0
        for ln in (cue.get("lines") or []):
            total += 1
            if ln.get("charTimes") is not None:
                continue
            text = str(ln.get("text", ""))
            clean_ln = _clean_text(text)
            if not clean_ln:
                continue
            # 1. 优先在窗口内从 cursor 起做连续精确子串匹配
            pos = win_chars.find(clean_ln, cursor)
            if pos < 0:
                pos = win_chars.find(clean_ln)
            times_clean: Optional[List[float]] = None
            if pos >= 0:
                times_clean = [float(win[pos + k]["start"]) for k in range(len(clean_ln))]
                cursor = pos + len(clean_ln)
            else:
                # 2. 退回局部顺序单字对齐（匹配率 ≥ 60% 才采纳，防止错配）
                hit_map: List[Optional[float]] = []
                p_scan = cursor
                hits = 0
                for ch in clean_ln:
                    idx = win_chars.find(ch, p_scan)
                    if idx >= 0 and idx - p_scan <= 8:
                        hit_map.append(float(win[idx]["start"]))
                        p_scan = idx + 1
                        hits += 1
                    else:
                        hit_map.append(None)
                if hits / max(1, len(clean_ln)) >= 0.6:
                    # 线性插值填补缺失单字
                    known = [(i, v) for i, v in enumerate(hit_map) if v is not None]
                    filled: List[float] = []
                    for i, v in enumerate(hit_map):
                        if v is not None:
                            filled.append(v)
                        else:
                            prev_k = [x for x in known if x[0] < i]
                            next_k = [x for x in known if x[0] > i]
                            if prev_k and next_k:
                                i0, t0 = prev_k[-1]
                                i1, t1 = next_k[0]
                                filled.append(t0 + (t1 - t0) * (i - i0) / max(1, i1 - i0))
                            elif prev_k:
                                filled.append(prev_k[-1][1] + 0.08 * (i - prev_k[-1][0]))
                            else:
                                filled.append(max(c_start, next_k[0][1] - 0.08 * (next_k[0][0] - i)))
                    times_clean = filled
                    cursor = p_scan
            if not times_clean:
                continue
            # 3. 映射回含标点/空格的原始 ln['text']，保证数组长度与 text 一致
            char_times: List[float] = []
            ci = 0
            last_t = times_clean[0]
            for ch in text:
                if _clean_text(ch):
                    t_val = round(times_clean[min(ci, len(times_clean) - 1)], 3)
                    char_times.append(t_val)
                    last_t = t_val
                    ci += 1
                else:
                    char_times.append(round(last_t, 3))
            ln["charTimes"] = char_times
            matched += 1
    return matched, total


def main():
    ap = argparse.ArgumentParser(description="提取中文词级时间戳并输出 words.json")
    ap.add_argument("media", help="输入音频/视频路径")
    ap.add_argument("--out", "-o", help="输出 words.json 路径（默认同目录 words.json）")
    ap.add_argument("--model", default=str(DEFAULT_MODEL), help="whisper.cpp 模型路径")
    ap.add_argument("--lang", default="zh", help="语言代码（默认 zh）")
    ap.add_argument("--offset", type=float, default=0.0, help="整轨起始偏移秒数（如老陈有 1.05s 开场封面传 1.05）")
    ap.add_argument("--prompt", default="", help="可选逐字稿提示词")
    ap.add_argument("--no-dtw", action="store_true", help="关闭 DTW token 时间戳对齐")
    args = ap.parse_args()

    media_path = Path(args.media).expanduser().resolve()
    out_path = Path(args.out).expanduser().resolve() if args.out else media_path.with_name("words.json")
    result = extract_words(
        media_path=media_path,
        model_path=Path(args.model),
        lang=args.lang,
        offset_s=args.offset,
        prompt=args.prompt,
        use_dtw=not args.no_dtw,
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"✅ 已输出词级时间戳：{out_path}（共 {result['count']} 字/词）")


if __name__ == "__main__":
    main()
