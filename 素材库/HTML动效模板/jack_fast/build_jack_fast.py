#!/usr/bin/env python3
"""
jack快速工作流：一键渲染整片透明动效 + 自动混音(BGM+音效) + 零剪映合片直出 MP4。

用法：
  # 1. 仅预渲染透明动效层 + 混音包（在等待即梦视频期间提前跑完）
  python3 素材库/HTML动效模板/jack_fast/build_jack_fast.py 产出/脚本07_中东买家挖掘 --overlay-only

  # 2. 即梦分镜放进 02_AI分镜视频/ 后，一键直出成片
  python3 素材库/HTML动效模板/jack_fast/build_jack_fast.py 产出/脚本07_中东买家挖掘
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TEMPLATE_HTML = ROOT / "tpl_jack_fast.html"
SFX_DIR = ROOT / "sfx"
RENDER_SCRIPT = ROOT.parent / "render_html_video.py"


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).decode().strip()
    return float(out)


def build_mixed_audio(cfg: dict, total_dur: float, out_wav: Path) -> Path:
    """根据配置中的 audioCues 与 BGM 自动合成一条整片 BGM+音效 WAV。"""
    bgm_name = cfg.get("bgm", "BGM_通用底乐.wav")
    bgm_path = SFX_DIR / bgm_name
    if not bgm_path.exists():
        raise FileNotFoundError(f"找不到 BGM: {bgm_path}")

    cues = cfg.get("audioCues", [])
    inputs = ["-stream_loop", "-1", "-i", str(bgm_path)]
    filter_parts = []

    # BGM volume: -18dB baseline (~0.125), silence dip during muteRanges
    mute_ranges = cfg.get("bgmMuteRanges", [])
    if mute_ranges:
        conds = "+".join(f"between(t,{r['start']},{r['end']})" for r in mute_ranges)
        vol_expr = f"if(gt({conds},0),0.0,0.125)"
        filter_parts.append(
            f"[0:a]atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS,"
            f"volume='{vol_expr}':eval=frame,afade=t=out:st={max(0, total_dur-1.2):.3f}:d=1.2[bgm]"
        )
    else:
        filter_parts.append(
            f"[0:a]atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS,"
            f"volume=0.125,afade=t=out:st={max(0, total_dur-1.2):.3f}:d=1.2[bgm]"
        )

    mix_labels = ["[bgm]"]
    valid_idx = 1
    for cue in cues:
        sfx_file = SFX_DIR / cue["file"]
        if not sfx_file.exists():
            continue
        inputs.extend(["-i", str(sfx_file)])
        ms = int(round(cue["at"] * 1000))
        vol = cue.get("volume", 0.55)
        lbl = f"[s{valid_idx}]"
        filter_parts.append(f"[{valid_idx}:a]volume={vol},adelay={ms}|{ms}{lbl}")
        mix_labels.append(lbl)
        valid_idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit=0.95[outa]"
    )

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[outa]",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    print(f"OK: {out_wav.name} ({total_dur:.2f}s)")
    return out_wav


def main() -> None:
    parser = argparse.ArgumentParser(description="jack快速一键合片器")
    parser.add_argument("project_dir", type=Path, help="如 产出/脚本07_中东买家挖掘")
    parser.add_argument("--overlay-only", action="store_true", help="仅渲染透明包装层与混音包")
    parser.add_argument("--skip-render", action="store_true", help="跳过透明层重渲染，直接复用已有 .mov")
    parser.add_argument("--suffix", default="", help="输出成片后缀（如 _C风格），保留旧成片不覆盖")
    args = parser.parse_args()

    proj = args.project_dir.resolve()
    cfg_path = proj / "04_HTML动效" / "jack_fast_config.json"
    if not cfg_path.exists():
        raise FileNotFoundError(f"找不到配置文件: {cfg_path}")

    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    fps = int(cfg.get("fps", 30))
    duration = float(cfg.get("duration", 45.06))

    sfx_tag = args.suffix.strip()
    overlay_mov = proj / "04_HTML动效" / f"整片包装_透明{sfx_tag or '_v1'}.mov"
    mixed_wav = proj / "05_音频与字幕" / "整片混音_BGM音效.wav"

    # Check Jimeng clips if not overlay-only
    clip_speeds = {int(k): float(v) for k, v in cfg.get("clipSpeeds", {}).items()}
    clip_trims = {int(k): v for k, v in cfg.get("clipTrims", {}).items()}
    clip_zooms = {int(k): float(v) for k, v in cfg.get("clipZooms", {}).items()}
    clips = sorted((proj / "02_AI分镜视频").glob("*.mp4"))
    if not args.overlay_only and clips:
        real_total = 0.0
        for i, c in enumerate(clips):
            d = ffprobe_duration(c)
            if i in clip_trims:
                st, ed = float(clip_trims[i][0]), float(clip_trims[i][1])
                d = max(0.05, min(d, ed) - st)
            real_total += d / clip_speeds.get(i, 1.0)
        print(f"检测到 {len(clips)} 个即梦分镜，实测总时长(含裁切/倍速): {real_total:.3f}s")
        duration = real_total

    if not args.skip_render or not overlay_mov.exists():
        subprocess.run([
            sys.executable, str(RENDER_SCRIPT),
            str(TEMPLATE_HTML), str(overlay_mov),
            "--config", str(cfg_path),
            "--duration", f"{duration:.3f}",
            "--fps", str(fps),
            "--transparent",
        ], check=True)

    build_mixed_audio(cfg, duration, mixed_wav)

    if args.overlay_only:
        print("预渲染完成！即梦分镜就位后去掉 --overlay-only 再跑一次即可直出成片。")
        return

    if not clips:
        print("提示：02_AI分镜视频/ 目前为空，已生成透明包装层与混音包。放入即梦视频后再跑本脚本即可直出成片。")
        return

    # Concat Jimeng clips with per-clip trim, speed & close-up zoom support + loudnorm + overlay + mixed BGM/SFX
    out_mp4 = proj / "06_成片" / f"{proj.name}_成片{sfx_tag}.mp4"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    inputs = []
    filter_parts = []
    concat_streams = []
    for i, clip in enumerate(clips):
        inputs.extend(["-i", str(clip.resolve())])
        spd = clip_speeds.get(i, 1.0)
        zm = clip_zooms.get(i, 1.0)
        v_trim = ""
        a_trim = ""
        if i in clip_trims:
            st, ed = float(clip_trims[i][0]), float(clip_trims[i][1])
            v_trim = f"trim=start={st:.4f}:end={ed:.4f},setpts=PTS-STARTPTS,"
            a_trim = f"atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,"
        v_spd = f"setpts=PTS/{spd:.4f}," if abs(spd - 1.0) > 1e-4 else "setpts=PTS-STARTPTS,"
        a_spd = f"atempo={spd:.4f}," if abs(spd - 1.0) > 1e-4 else ""
        sw = int(round(1080 * zm))
        sh = int(round(1920 * zm))
        cy = int(round((sh - 1920) * 0.35))
        filter_parts.append(
            f"[{i}:v]{v_trim}{v_spd}scale={sw}:{sh}:force_original_aspect_ratio=increase,"
            f"crop=1080:1920:(iw-1080)/2:{cy},fps={fps},setsar=1[v{i}]"
        )
        filter_parts.append(
            f"[{i}:a]{a_trim}{a_spd}aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS[a{i}]"
        )
        concat_streams.append(f"[v{i}][a{i}]")

    ov_idx = len(clips)
    au_idx = len(clips) + 1
    inputs.extend(["-i", str(overlay_mov), "-i", str(mixed_wav)])

    filter_parts.append(f"{''.join(concat_streams)}concat=n={len(clips)}:v=1:a=1[base][voice_raw]")
    filter_parts.append(f"[base][{ov_idx}:v]overlay=0:0:shortest=1,format=yuv420p[vout]")
    filter_parts.append("[voice_raw]loudnorm=I=-16:TP=-1.5:LRA=11[voice]")
    filter_parts.append(
        f"[voice][{au_idx}:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]"
    )

    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    print(f"DONE: 成片已直出 -> {out_mp4}")


if __name__ == "__main__":
    main()
