#!/usr/bin/env python3
"""
灵感视频本地预处理工具（零 API 成本、完全离线）

功能：
  1. 用 ffprobe 读取视频时长 / 分辨率 / 帧率 / 音频轨信息
  2. 用 ffmpeg 提取 16kHz 单声道 wav
  3. 复用工作区已有 whisper-cli + ggml-large-v3-turbo.bin 生成带时间戳逐字稿
  4. 用 ffmpeg 抽取 12 张均匀分布的关键帧，并拼成 1 张 4×3 预览网格图（keyframes_grid.jpg）

用法：
  python3 "策划中枢/工具/analyze_prep.py" "/path/to/video.mp4"
  python3 "策划中枢/工具/analyze_prep.py" "/path/to/video.mp4" --out-dir "/path/to/out"
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_MODEL = (
    WORKSPACE_ROOT
    / "素材库"
    / "HTML动效模板"
    / "engine"
    / "models"
    / "ggml-large-v3-turbo.bin"
)
DEFAULT_OUT_BASE = WORKSPACE_ROOT / "策划中枢" / "灵感库" / "01_待分析" / "_prep"


def fmt_ts(ms: int) -> str:
    s = max(0, ms) // 1000
    m, sec = divmod(s, 60)
    return f"{m:02d}:{sec:02d}"


def run(cmd: list[str], capture: bool = False) -> subprocess.CompletedProcess:
    return subprocess.run(
        cmd,
        check=True,
        stdout=subprocess.PIPE if capture else subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        text=True,
    )


def probe_video(video_path: Path) -> dict:
    res = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate",
            "-of",
            "json",
            str(video_path),
        ],
        capture=True,
    )
    data = json.loads(res.stdout)
    duration = float(data.get("format", {}).get("duration", 0.0))
    v_stream = next(
        (s for s in data.get("streams", []) if s.get("codec_type") == "video"), {}
    )
    a_stream = next(
        (s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None
    )
    return {
        "duration_s": round(duration, 2),
        "width": v_stream.get("width"),
        "height": v_stream.get("height"),
        "video_codec": v_stream.get("codec_name"),
        "frame_rate": v_stream.get("r_frame_rate"),
        "has_audio": a_stream is not None,
        "audio_codec": a_stream.get("codec_name") if a_stream else None,
    }


def extract_keyframes_grid(video_path: Path, duration_s: float, out_path: Path) -> None:
    # Evenly sample 12 frames into a 4x3 contact sheet
    fps_val = 12.0 / max(duration_s, 1.0)
    vf = (
        f"fps={fps_val:.5f},"
        "scale=360:-1:force_original_aspect_ratio=decrease,"
        "pad=360:640:(ow-iw)/2:(oh-ih)/2:black,"
        "drawtext=text='%{pts\\:hms}':x=10:y=10:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.55,"
        "tile=4x3:margin=6:padding=6"
    )
    try:
        run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(video_path),
                "-vf",
                vf,
                "-frames:v",
                "1",
                "-q:v",
                "3",
                str(out_path),
            ]
        )
    except subprocess.CalledProcessError:
        # Fallback without drawtext in case ffmpeg was built without libfreetype
        vf_simple = (
            f"fps={fps_val:.5f},"
            "scale=360:-1:force_original_aspect_ratio=decrease,"
            "pad=360:640:(ow-iw)/2:(oh-ih)/2:black,"
            "tile=4x3:margin=6:padding=6"
        )
        run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(video_path),
                "-vf",
                vf_simple,
                "-frames:v",
                "1",
                "-q:v",
                "3",
                str(out_path),
            ]
        )


def transcribe_audio(wav_path: Path, model_path: Path, out_prefix: Path) -> list[dict]:
    run(
        [
            "whisper-cli",
            "-m",
            str(model_path),
            "-l",
            "zh",
            "-f",
            str(wav_path),
            "-oj",
            "-of",
            str(out_prefix),
        ]
    )
    json_path = out_prefix.with_suffix(".json")
    data = json.loads(json_path.read_text(encoding="utf-8"))
    segments = []
    for item in data.get("transcription", []):
        off = item.get("offsets", {})
        text = (item.get("text") or "").strip()
        if not text:
            continue
        segments.append(
            {
                "from": fmt_ts(int(off.get("from", 0))),
                "to": fmt_ts(int(off.get("to", 0))),
                "text": text,
            }
        )
    return segments


def main() -> None:
    parser = argparse.ArgumentParser(description="灵感视频本地预处理（逐字稿 + 关键帧拼图）")
    parser.add_argument("video", help="原视频 .mp4 路径")
    parser.add_argument("--out-dir", help="输出目录（默认：策划中枢/灵感库/01_待分析/_prep/<文件名>/）")
    parser.add_argument("--model", default=str(DEFAULT_MODEL), help="whisper ggml 模型路径")
    args = parser.parse_args()

    video_path = Path(args.video).expanduser().resolve()
    if not video_path.exists():
        print(f"找不到视频文件: {video_path}", file=sys.stderr)
        sys.exit(1)

    model_path = Path(args.model).expanduser().resolve()
    if not model_path.exists():
        print(f"找不到 whisper 模型: {model_path}", file=sys.stderr)
        sys.exit(1)

    out_dir = (
        Path(args.out_dir).expanduser().resolve()
        if args.out_dir
        else DEFAULT_OUT_BASE / video_path.stem
    )
    out_dir.mkdir(parents=True, exist_ok=True)

    meta = probe_video(video_path)
    (out_dir / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    grid_path = out_dir / "keyframes_grid.jpg"
    extract_keyframes_grid(video_path, meta["duration_s"], grid_path)

    segments = []
    if meta["has_audio"]:
        wav_path = out_dir / "audio_16k.wav"
        run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(video_path),
                "-ar",
                "16000",
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                str(wav_path),
            ]
        )
        segments = transcribe_audio(wav_path, model_path, out_dir / "transcript")
        lines = [f"[{s['from']}-{s['to']}] {s['text']}" for s in segments]
        (out_dir / "transcript.txt").write_text("\n".join(lines), encoding="utf-8")
        # Remove temporary wav to keep folder lean
        wav_path.unlink(missing_ok=True)
    else:
        (out_dir / "transcript.txt").write_text("（视频无音轨）", encoding="utf-8")

    print(f"预处理完成: {out_dir}")
    print(f"- 时长: {meta['duration_s']}s | 分辨率: {meta['width']}x{meta['height']}")
    print(f"- 逐字稿: {out_dir / 'transcript.txt'} ({len(segments)} 段)")
    print(f"- 关键帧拼图: {grid_path}")


if __name__ == "__main__":
    main()
