#!/usr/bin/env python3
"""
公共 BGM 素材库入库质检工具。

用法：
  python3 素材库/HTML动效模板/engine/bgm/check_bgm.py [文件或目录]

检查标准（彻底杜绝单声道、闷糊、死平循环）：
  1. 双声道真立体声（channels == 2 且 side/mid >= 0.05）
  2. 时长 >= 60s（避免 30s 短曲频繁机械循环）
  3. 高频空气感 2kHz+ >= 2.0%（避免低频淤积发闷）
  4. 无过度削波（True Peak <= -0.1 dBFS）
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

BGM_DIR = Path(__file__).resolve().parent
EXTS = {".wav", ".mp3", ".m4a", ".flac", ".aac", ".ogg"}


def analyze_file(path: Path) -> dict:
    probe = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=channels,sample_rate,codec_name:format=duration",
        "-of", "json", str(path),
    ]).decode("utf-8"))
    stream = probe["streams"][0]
    channels = int(stream["channels"])
    sample_rate = int(stream["sample_rate"])
    dur = float(probe["format"]["duration"])

    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-t", str(min(dur, 120.0)),
        "-ar", "22050", "-ac", "2", "-f", "f32le", "-",
    ])
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
    mid = (x[:, 0] + x[:, 1]) * 0.5
    side = (x[:, 0] - x[:, 1]) * 0.5
    side_mid = float(np.sqrt(np.mean(side ** 2)) / (np.sqrt(np.mean(mid ** 2)) + 1e-9))

    sr = 22050
    n_fft = 4096
    specs = [
        np.abs(np.fft.rfft(mid[i:i + n_fft] * np.hanning(n_fft))) ** 2
        for i in range(0, len(mid) - n_fft, n_fft)
    ]
    S = np.mean(specs, axis=0)
    freqs = np.fft.rfftfreq(n_fft, 1.0 / sr)
    tot = float(S.sum()) + 1e-12
    bass_pct = 100.0 * float(S[(freqs >= 60) & (freqs < 200)].sum()) / tot
    hi_pct = 100.0 * float(S[freqs >= 2000].sum()) / tot
    peak_db = float(20.0 * np.log10(np.max(np.abs(x)) + 1e-9))

    wlen = sr
    rms_db = [20.0 * np.log10(float(np.sqrt(np.mean(mid[i:i + wlen] ** 2))) + 1e-9) for i in range(0, len(mid) - wlen, wlen)]
    rms_std = float(np.std(rms_db)) if rms_db else 0.0

    issues = []
    if channels < 2:
        issues.append("单声道（必须双声道立体声）")
    elif side_mid < 0.05:
        issues.append(f"立体声宽度过窄 (side/mid={side_mid:.3f} < 0.05)")
    if dur < 60.0:
        issues.append(f"时长偏短 ({dur:.1f}s < 60s)")
    if hi_pct < 2.0:
        issues.append(f"高频偏闷 (2kHz+={hi_pct:.1f}% < 2.0%)")
    if bass_pct > 55.0:
        issues.append(f"低频淤积 (60-200Hz={bass_pct:.1f}% > 55%)")
    if peak_db > -0.1:
        issues.append(f"接近削波 (Peak={peak_db:.1f} dBFS)")

    return {
        "file": path.name,
        "channels": channels,
        "sample_rate": sample_rate,
        "duration": round(dur, 2),
        "side_mid": round(side_mid, 3),
        "bass_pct": round(bass_pct, 1),
        "hi_pct": round(hi_pct, 1),
        "rms_std": round(rms_std, 2),
        "peak_db": round(peak_db, 1),
        "passed": len(issues) == 0,
        "issues": issues,
    }


def main():
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else BGM_DIR
    files = [target] if target.is_file() else sorted(p for p in target.iterdir() if p.is_file() and p.suffix.lower() in EXTS)
    if not files:
        print(f"未在 {target} 找到音频文件（支持：{', '.join(sorted(EXTS))}）")
        return
    all_ok = True
    for f in files:
        r = analyze_file(f)
        flag = "✅ PASS" if r["passed"] else "❌ FAIL"
        print(
            f"{flag} | {r['file']} | {r['channels']}ch {r['sample_rate']}Hz {r['duration']}s | "
            f"side/mid={r['side_mid']} | bass={r['bass_pct']}% | 2kHz+={r['hi_pct']}% | std={r['rms_std']}dB"
        )
        for iss in r["issues"]:
            print(f"       ↳ {iss}")
        all_ok = all_ok and r["passed"]
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
