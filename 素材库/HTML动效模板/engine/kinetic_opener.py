#!/usr/bin/env python3
"""
字体开场（opener: "kinetic_text"）复用渲染模块。

结构：
- Phase 1（4 组 × 30f = 120f / 4.00s）：15f 文字镂空透真人（4x 快放原片）↔ 15f 全屏情绪（用户精剪 15f 高光 .mov）
- Phase 2（N 字 × 5f，默认 10 字 = 50f / 1.67s）：极简 2 色纯字闪砸，末尾 0.30s 叠 Whoosh 衔接音
- 紧接正常开场（LC-01 / JK-01 空背景 + 06-3 Live 顶栏 + 固定 M2 名牌 + 正片第 1 句）

固定素材目录：
- Jack：素材库/人物底图/jack01/03_片头情绪空镜/
- 老陈：素材库/人物底图/老陈01/03_片头情绪空镜/（待补齐 4 组素材后零改代码自动启用）
"""
import hashlib
import json
import math
import subprocess
import wave
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np

SR = 48000
FPS = 30
ENGINE_DIR = Path(__file__).resolve().parent
TPL_ROOT = ENGINE_DIR.parent
PROJECT_ROOT = TPL_ROOT.parent.parent
RENDER_PY = TPL_ROOT / "render_html_video.py"
TPL_HTML = ENGINE_DIR / "tpl_opener_kinetic.html"
SFX_WHOOSH = ENGINE_DIR / "sfx" / "音效51_转场疾风FastWhoosh.wav"

ROLE_DIRS = {
    "jack": PROJECT_ROOT / "素材库/人物底图/jack01/03_片头情绪空镜",
    "laochen": PROJECT_ROOT / "素材库/人物底图/老陈01/03_片头情绪空镜",
}


def _find_emotion_pairs(theme: str) -> List[Tuple[Path, Path]]:
    folder = ROLE_DIRS.get(theme)
    if folder is None or not folder.exists():
        raise FileNotFoundError(
            f"未找到 {theme} 的片头情绪空镜目录：{folder}。\n"
            f"请在该目录放入 4 组无口播纯动作素材（*_raw.mp4 + *_15f.mov），"
            f"或先将 video_config.json 中 opener 改为 \"normal\"。"
        )
    raws = sorted(folder.glob("*_raw.mp4"))
    movs = sorted(folder.glob("*_15f.mov"))
    if len(raws) < 4 or len(movs) < 4:
        raise FileNotFoundError(
            f"{theme} 片头情绪空镜不足 4 组（当前 raw={len(raws)}, 15f={len(movs)}）：{folder}。\n"
            f"请补齐 4 组素材后再启用 \"opener\": \"kinetic_text\"。"
        )
    return list(zip(raws[:4], movs[:4]))


def calc_slam_schedule(n_chars: int, max_f: int = 7, min_f: int = 2) -> Tuple[List[int], List[int], int]:
    """后段单字线性加速排帧（默认从 7f 线性加速至 2f），返回 (char_durs, char_starts, total_slam_f)。"""
    if n_chars <= 0:
        return [], [], 0
    durs: List[int] = []
    starts: List[int] = []
    cur = 0
    for i in range(n_chars):
        u = i / float(max(1, n_chars - 1))
        df = max(min_f, int(round(max_f + (min_f - max_f) * u)))
        starts.append(cur)
        durs.append(df)
        cur += df
    return durs, starts, cur


def _build_bgm_wav(out_wav: Path, n_pairs: int, char_starts: List[int], total_slam_f: int) -> None:
    total_f = n_pairs * 30 + total_slam_f
    total_dur = total_f / float(FPS)
    n = int(SR * total_dur)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(2030)

    def add_kick(t0: float, gain: float = 1.0, deep: bool = True) -> None:
        i0 = int(t0 * SR)
        seg = min(int(SR * 0.34), n - i0)
        if seg <= 0:
            return
        t = np.arange(seg) / SR
        f = (178.0 if deep else 142.0) * np.exp(-t * 24.0) + (44.0 if deep else 62.0)
        v = np.tanh((np.sin(np.cumsum(2 * math.pi * f / SR)) * np.exp(-t * 8.6) * (1 - np.exp(-t * 360)) + rng.standard_normal(seg) * np.exp(-t * 165) * 0.24) * 1.8) * gain
        l[i0:i0 + seg] += v
        r[i0:i0 + seg] += v

    def add_snare(t0: float, gain: float = 0.62) -> None:
        i0 = int(t0 * SR)
        seg = min(int(SR * 0.17), n - i0)
        if seg <= 0:
            return
        t = np.arange(seg) / SR
        v = (np.diff(rng.standard_normal(seg), prepend=0.0) * np.exp(-t * 30) * 0.65 + np.sin(2 * math.pi * (215 * np.exp(-t * 20) + 150) * t) * np.exp(-t * 26) * 0.45) * gain
        l[i0:i0 + seg] += v * 0.96
        r[i0:i0 + seg] += v * 1.04

    def add_tick(t0: float, pitch: float = 1.0, gain: float = 0.45) -> None:
        i0 = int(t0 * SR)
        seg = min(int(SR * 0.065), n - i0)
        if seg <= 0:
            return
        t = np.arange(seg) / SR
        v = (np.diff(rng.standard_normal(seg), prepend=0.0) * np.exp(-t * 95) * 0.55 + np.sin(2 * math.pi * (920 * pitch) * t) * np.exp(-t * 75) * 0.55) * gain
        l[i0:i0 + seg] += v * 0.94
        r[i0:i0 + seg] += v * 1.02

    def add_sub_stab(t0: float, dur: float, freq: float = 82.4, gain: float = 0.30) -> None:
        i0 = int(t0 * SR)
        seg = min(int(SR * dur), n - i0)
        if seg <= 0:
            return
        t = np.arange(seg) / SR
        v = np.tanh((np.sin(2 * math.pi * freq * t) + 0.45 * np.sin(2 * math.pi * freq * 2 * t)) * 1.5) * np.exp(-t * 3.8) * (1 - np.exp(-t * 240)) * gain
        l[i0:i0 + seg] += v
        r[i0:i0 + seg] += v * 0.98

    bass = [82.4, 82.4, 98.0, 98.0, 110.0, 98.0, 82.4, 73.4]
    for idx in range(n_pairs * 2):
        t0 = (idx * 15) / float(FPS)
        add_kick(t0, 0.92 if idx % 2 == 1 else 0.85, idx % 2 == 0)
        if idx % 2 == 1:
            add_snare(t0, 0.52)
        add_sub_stab(t0, 0.42, bass[idx % len(bass)], 0.28)
        add_tick((idx * 15 + 7.5) / float(FPS), 1.65, 0.22)

    slam_start_f = n_pairs * 30
    n_chars = len(char_starts)
    for j, off_f in enumerate(char_starts):
        tj = (slam_start_f + off_f) / float(FPS)
        u = j / max(1, n_chars - 1)
        add_tick(tj, 0.85 + 1.05 * u, 0.50 + 0.24 * u)
        if j % 2 == 0 or j == n_chars - 1:
            add_kick(tj, 0.45 + 0.28 * u, False)

    peak = max(float(np.max(np.abs(l))), float(np.max(np.abs(r))), 1e-9)
    sc = (10 ** (-1.8 / 20.0)) / peak
    inter = np.empty(n * 2, dtype=np.int16)
    inter[0::2] = np.clip(l * sc * 32767.0, -32767, 32767).astype(np.int16)
    inter[1::2] = np.clip(r * sc * 32767.0, -32767, 32767).astype(np.int16)
    raw = out_wav.with_suffix(".raw.wav")
    with wave.open(str(raw), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())

    wh_ms = max(0, int(round((total_dur - 0.30) * 1000)))
    # 片头纯音效混音（非人声，与 audio_master.py 的 -9.6 LUFS 人声母带独立）
    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw), "-i", str(SFX_WHOOSH),
        "-filter_complex",
        f"[0:a]equalizer=f=90:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.4:g=2.0,loudnorm=I=-10.0:TP=-1.0:LRA=4,afade=t=out:st={max(0.05, total_dur - 0.10):.3f}:d=0.10[m];"
        f"[1:a]volume=0.80,adelay={wh_ms}|{wh_ms}[wh];"
        f"[m][wh]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89",
        "-t", f"{total_dur:.3f}", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
        str(out_wav), "-loglevel", "error"
    ], check=True)
    raw.unlink(missing_ok=True)


def build_kinetic_opener(theme: str, opener_cfg: Dict, cache_dir: Path) -> Dict:
    """渲染字体开场 3 件套（底视频 base_mp4 + 透明文字层 overlay_mov + 帧锁定音效 bgm_wav）。"""
    words = list(opener_cfg.get("words") or (["AI剪辑", "总踩坑", "全自动", "直出片"] if theme == "jack" else ["390块", "缴社保", "真合规", "还是坑"]))[:4]
    subs = list(opener_cfg.get("subs") or ["", "", "", ""])[:4]
    slam_text = str(opener_cfg.get("slamText") or ("AI剪辑零基础全流程" if theme == "jack" else "390块社保真合规吗")).strip()
    slam_chars = [ch for ch in slam_text if ch.strip()]
    pairs = _find_emotion_pairs(theme)

    char_durs, char_starts, total_slam_f = calc_slam_schedule(len(slam_chars))
    total_f = len(words) * 30 + total_slam_f
    total_dur = round(total_f / float(FPS), 3)
    cache_dir.mkdir(parents=True, exist_ok=True)
    sig = hashlib.md5(
        json.dumps({"theme": theme, "words": words, "subs": subs, "slam": slam_chars, "charStarts": char_starts, "tpl": TPL_HTML.stat().st_mtime_ns}, ensure_ascii=False).encode("utf-8")
    ).hexdigest()[:10]

    base_mp4 = cache_dir / f"_kinetic_base_{theme}_{sig}.mp4"
    overlay_mov = cache_dir / f"_kinetic_ov_{theme}_{sig}.mov"
    bgm_wav = cache_dir / f"_kinetic_bgm_{theme}_{sig}.wav"

    if not base_mp4.exists():
        segs: List[Path] = []
        for idx, (raw_mp4, user_mov) in enumerate(pairs[:len(words)]):
            m_seg = cache_dir / f"_kb_m_{sig}_{idx}.mp4"
            f_seg = cache_dir / f"_kb_f_{sig}_{idx}.mp4"
            subprocess.run([
                "ffmpeg", "-y", "-ss", "0.4", "-i", str(raw_mp4), "-t", "2.0",
                "-vf", "setpts=0.25*PTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,trim=0:0.5,setpts=PTS-STARTPTS",
                "-frames:v", "15", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-g", "15",
                str(m_seg), "-loglevel", "error"
            ], check=True)
            subprocess.run([
                "ffmpeg", "-y", "-i", str(user_mov),
                "-vf", "setpts=2.0*PTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1",
                "-frames:v", "15", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-g", "15",
                str(f_seg), "-loglevel", "error"
            ], check=True)
            segs.extend([m_seg, f_seg])
        pad_s = max(0.05, total_dur - len(words) * 1.0)
        pad_col = "white" if theme == "jack" else "0x071022"
        inp: List[str] = []
        for s in segs:
            inp += ["-i", str(s)]
        lbls = "".join(f"[{i}:v]" for i in range(len(segs)))
        subprocess.run([
            "ffmpeg", "-y", *inp,
            "-f", "lavfi", "-t", f"{pad_s:.3f}", "-i", f"color=c={pad_col}:s=1080x1920:r=30",
            "-filter_complex", f"{lbls}[{len(segs)}:v]concat=n={len(segs)+1}:v=1:a=0,format=yuv420p[vo]",
            "-map", "[vo]", "-an", "-c:v", "libx264", "-crf", "17", "-g", "15",
            str(base_mp4), "-loglevel", "error"
        ], check=True)
        for s in segs:
            s.unlink(missing_ok=True)

    if not overlay_mov.exists():
        cfg_p = cache_dir / f"_kinetic_cfg_{sig}.json"
        cfg_p.write_text(json.dumps({
            "theme": theme,
            "words": words,
            "subs": subs,
            "slamChars": slam_chars,
            "pairFrames": 30,
            "maskFrames": 15,
            "charFrames": 5,
            "charStarts": char_starts,
        }, ensure_ascii=False), encoding="utf-8")
        subprocess.run([
            "python3", str(RENDER_PY), str(TPL_HTML), str(overlay_mov),
            "--duration", f"{total_dur:.3f}", "--fps", str(FPS),
            "--config", str(cfg_p), "--transparent", "--premultiply"
        ], check=True)
        cfg_p.unlink(missing_ok=True)

    if not bgm_wav.exists():
        _build_bgm_wav(bgm_wav, len(words), char_starts, total_slam_f)

    return {
        "base_mp4": base_mp4,
        "overlay_mov": overlay_mov,
        "bgm_wav": bgm_wav,
        "duration": total_dur,
        "frames": total_f,
    }
