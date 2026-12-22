#!/usr/bin/env python3
"""
HeyGen 一镜到底视频温和精修工具（heygen_polish.py）

默认原则（保护真人呼吸感、零跳帧抽搐）：
  1. 不默认强行加速（推荐直接在 HeyGen 原生设 1.1x；如需微调可用 --speed）
  2. 只对 > min_silence (默认 0.42s) 的明显死静音做温和压缩，压到 keep_silence (默认 0.26s)
  3. 同步对画面与音频做 trim/concat，加 6ms 防爆音微淡入淡出，保持嘴型 100% 锁定
  4. 统一转码为 30fps CFR + -g 15 密集关键帧 + VOICE_CHAIN_AF 人声响度精修
  5. 输出 polish_report.json，标记每处压缩点的新时间轴位置（方便在全屏真人处叠轻 cameraZoom 藏跳切）

用法：
  # 预演检查拟压缩的停顿（不输出新视频）
  python3 "素材库/HTML动效模板/engine/heygen_polish.py" "input.mp4" --dry-run

  # 温和压气口 + 30fps CFR + 响度精修
  python3 "素材库/HTML动效模板/engine/heygen_polish.py" "input.mp4" -o "HeyGen_polished_30fps.mp4"
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import List, Tuple

VOICE_CHAIN_AF = (
    "highpass=f=85,"
    "acompressor=threshold=-18dB:ratio=2.5:attack=8:release=100,"
    "loudnorm=I=-12.2:TP=-1.5:LRA=4"
)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def detect_silences(path: Path, noise_db: str, min_dur: float) -> List[Tuple[float, float]]:
    p = subprocess.run(
        [
            "ffmpeg", "-i", str(path), "-vn",
            "-af", f"silencedetect=noise={noise_db}:d={min_dur:.3f}",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    silences: List[Tuple[float, float]] = []
    cur_start = None
    for line in p.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([\d.]+)", line)
        m2 = re.search(r"silence_end:\s*([\d.]+)", line)
        if m1:
            cur_start = float(m1.group(1))
        elif m2 and cur_start is not None:
            silences.append((cur_start, float(m2.group(1))))
            cur_start = None
    return silences


def build_keep_segments(
    total_dur: float,
    silences: List[Tuple[float, float]],
    min_silence: float,
    keep_silence: float,
    trim_tail: bool = True,
) -> Tuple[List[Tuple[float, float]], List[dict]]:
    """把超长静音温和压缩为 keep_silence（前半留一半、后半留一半，口型过渡更自然）。"""
    cuts: List[Tuple[float, float]] = []
    for st, ed in silences:
        d = ed - st
        if d <= min_silence:
            continue
        # 尾部死静音直接裁到只留 0.15s
        if trim_tail and ed >= total_dur - 0.12:
            cut_st = min(total_dur, st + 0.15)
            cut_ed = total_dur
        else:
            half = keep_silence / 2.0
            cut_st = st + half
            cut_ed = ed - half
        if cut_ed - cut_st > 0.04:
            cuts.append((round(cut_st, 4), round(cut_ed, 4)))

    keeps: List[Tuple[float, float]] = []
    report_cuts: List[dict] = []
    cursor = 0.0
    out_cursor = 0.0
    for c_st, c_ed in cuts:
        if c_st > cursor + 0.02:
            keeps.append((cursor, c_st))
            out_cursor += c_st - cursor
        report_cuts.append({
            "origStart": c_st,
            "origEnd": c_ed,
            "removedSec": round(c_ed - c_st, 3),
            "newAtSec": round(out_cursor, 3),
        })
        cursor = c_ed
    if cursor < total_dur - 0.02:
        keeps.append((cursor, total_dur))
    return keeps, report_cuts


def render_polished(
    src: Path,
    dst: Path,
    keeps: List[Tuple[float, float]],
    fps: int = 30,
    speed: float = 1.0,
) -> None:
    parts: List[str] = []
    v_labels: List[str] = []
    a_labels: List[str] = []
    for i, (st, ed) in enumerate(keeps):
        dur = max(0.02, ed - st)
        fd = min(0.006, dur / 4.0)
        v_spd = f",setpts=(PTS-STARTPTS)/{speed:.5f}" if abs(speed - 1.0) > 1e-4 else ",setpts=PTS-STARTPTS"
        a_spd = f"atempo={speed:.5f}," if abs(speed - 1.0) > 1e-4 else ""
        parts.append(f"[0:v]trim=start={st:.4f}:end={ed:.4f}{v_spd}[v{i}]")
        parts.append(
            f"[0:a]atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,{a_spd}"
            f"afade=t=in:st=0:d={fd:.4f},afade=t=out:st={max(0.0, (dur / speed) - fd):.4f}:d={fd:.4f}[a{i}]"
        )
        v_labels.append(f"[v{i}]")
        a_labels.append(f"[a{i}]")

    n = len(keeps)
    interleaved = "".join(f"{v}{a}" for v, a in zip(v_labels, a_labels))
    parts.append(f"{interleaved}concat=n={n}:v=1:a=1[vc][ac]")
    parts.append(f"[vc]fps={fps},format=yuv420p[vout]")
    parts.append(f"[ac]{VOICE_CHAIN_AF},aresample=48000,aformat=channel_layouts=stereo[aout]")

    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-filter_complex", ";".join(parts),
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-g", "15", "-keyint_min", "15", "-sc_threshold", "0",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(dst),
    ]
    subprocess.run(cmd, check=True)


def main():
    ap = argparse.ArgumentParser(description="HeyGen 一镜到底温和压气口 + 30fps CFR + 响度精修")
    ap.add_argument("input", help="原始 HeyGen 视频路径")
    ap.add_argument("-o", "--output", help="输出路径（默认同目录 <name>_polished_30fps.mp4）")
    ap.add_argument("--noise", default="-34dB", help="静音检测阈值（默认 -34dB）")
    ap.add_argument("--min-silence", type=float, default=0.42, help="超过多少秒才温和压缩（默认 0.42s）")
    ap.add_argument("--keep-silence", type=float, default=0.26, help="压缩后保留的自然呼吸时长（默认 0.26s）")
    ap.add_argument("--speed", type=float, default=1.0, help="可选同倍加速（默认 1.0，建议直接去 HeyGen 改 1.1x）")
    ap.add_argument("--fps", type=int, default=30, help="输出恒定帧率（默认 30）")
    ap.add_argument("--dry-run", action="store_true", help="仅检测并打印拟裁剪点，不生成新视频")
    args = ap.parse_args()

    src = Path(args.input).expanduser().resolve()
    if not src.exists():
        print(f"❌ 找不到输入文件：{src}", file=sys.stderr)
        sys.exit(1)

    total = probe_duration(src)
    silences = detect_silences(src, args.noise, args.min_silence)
    keeps, report_cuts = build_keep_segments(total, silences, args.min_silence, args.keep_silence)
    saved = sum(c["removedSec"] for c in report_cuts)
    est_dur = (total - saved) / args.speed

    print(f"🎬 原片时长：{total:.2f}s | 检测到 >{args.min_silence:.2f}s 静音：{len(report_cuts)} 处")
    print(f"✂️  温和压缩后预计省下：{saved:.2f}s | 新时长：{est_dur:.2f}s（保留呼吸 {args.keep_silence:.2f}s，倍率 {args.speed:.2f}x）")
    for c in report_cuts[:15]:
        print(f"   - 原 [{c['origStart']:.2f}s → {c['origEnd']:.2f}s] 缩去 {c['removedSec']:.2f}s  → 新时间轴 {c['newAtSec']:.2f}s")
    if len(report_cuts) > 15:
        print(f"   ... 其余 {len(report_cuts) - 15} 处详见 report JSON")

    if args.dry_run:
        return

    dst = Path(args.output).expanduser().resolve() if args.output else src.with_name(f"{src.stem}_polished_30fps.mp4")
    render_polished(src, dst, keeps, fps=args.fps, speed=args.speed)
    rep_path = dst.with_name(f"{dst.stem}_polish_report.json")
    rep_path.write_text(
        json.dumps(
            {
                "source": str(src),
                "output": str(dst),
                "origDurationSec": round(total, 3),
                "estNewDurationSec": round(est_dur, 3),
                "savedSec": round(saved, 3),
                "params": {
                    "noise": args.noise,
                    "minSilence": args.min_silence,
                    "keepSilence": args.keep_silence,
                    "speed": args.speed,
                    "fps": args.fps,
                },
                "cuts": report_cuts,
            },
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    print(f"✅ 已输出精修视频：{dst}")
    print(f"📝 裁剪点报告：{rep_path}（若新时间轴某点在全屏真人上，建议在剪点叠轻微 cameraZoom 1.0→1.04）")
    print("⚠️  提醒：若该视频需进 build_video.py，请对新视频重新跑一次 word_timing.py 生成匹配的新 words.json。")


if __name__ == "__main__":
    main()
