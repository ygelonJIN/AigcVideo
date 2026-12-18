#!/usr/bin/env python3
"""
Audio-First 音频前置与 DTW 逐段音画对齐工具
1. prepare: 压缩音频先解 48kHz PCM WAV -> 气口收紧(0.14s/0.18s) -> -12 LUFS 润色 -> 切分短干声 + audio_slices.json
2. align:   8 频段 DTW 校验归位(严禁靠 mtime 猜) -> [vs..ve] 严格开口区间分段重映射 -> 30fps CFR + -g 15 + 尾帧垫片
"""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np


def ffprobe_dur(p: Path) -> float:
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(p)
    ]).decode().strip())


def detect_silences(p: Path, noise_db: str = "-35dB", min_d: float = 0.14):
    dur = ffprobe_dur(p)
    res = subprocess.run([
        "ffmpeg", "-i", str(p), "-vn", "-af", f"silencedetect=noise={noise_db}:d={min_d}",
        "-f", "null", "-"
    ], capture_output=True, text=True)
    raw, cs = [], None
    for l in res.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([\d.]+)", l)
        m2 = re.search(r"silence_end:\s*([\d.]+)", l)
        if m1:
            cs = float(m1.group(1))
        elif m2 and cs is not None:
            raw.append([cs, float(m2.group(1))])
            cs = None
    if cs is not None:
        raw.append([cs, dur])
    merged = []
    for s, e in raw:
        if merged and s - merged[-1][1] < 0.05:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    return dur, merged


def speech_span(p: Path):
    dur, sils = detect_silences(p, min_d=0.10)
    st = sils[0][1] if (sils and sils[0][0] < 0.05) else 0.0
    ed = sils[-1][0] if (sils and sils[-1][1] > dur - 0.05) else dur
    return dur, st, ed


def load_pcm_span(p: Path, st: float, ed: float, sr: int = 16000) -> np.ndarray:
    out = subprocess.run([
        "ffmpeg", "-v", "error", "-ss", f"{st:.4f}", "-to", f"{ed:.4f}", "-i", str(p),
        "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"
    ], capture_output=True).stdout
    return np.frombuffer(out, np.int16).astype(np.float32) / 32768.0


def feat_frames(x: np.ndarray, sr: int = 16000, hop: int = 320, win: int = 640) -> np.ndarray:
    n_frames = max(1, (len(x) - win) // hop + 1)
    hann = np.hanning(win)
    edges = np.geomspace(100, 7500, 9)
    freqs = np.fft.rfftfreq(win, 1.0 / sr)
    masks = [(freqs >= edges[b]) & (freqs < edges[b + 1]) for b in range(8)]
    feats = np.zeros((n_frames, 8), dtype=np.float32)
    for i in range(n_frames):
        seg = x[i * hop: i * hop + win]
        if len(seg) < win:
            seg = np.pad(seg, (0, win - len(seg)))
        spec = np.abs(np.fft.rfft(seg * hann)) ** 2
        for b in range(8):
            feats[i, b] = np.log1p(spec[masks[b]].sum() * 1e3)
    return (feats - feats.mean(axis=0, keepdims=True)) / (feats.std(axis=0, keepdims=True) + 1e-6)


def dtw_align(A: np.ndarray, B: np.ndarray):
    N, M = len(A), len(B)
    An = A / (np.linalg.norm(A, axis=1, keepdims=True) + 1e-9)
    Bn = B / (np.linalg.norm(B, axis=1, keepdims=True) + 1e-9)
    C = 1.0 - (An @ Bn.T)
    dp = np.full((N + 1, M + 1), 1e9, dtype=np.float32)
    bt = np.zeros((N + 1, M + 1), dtype=np.int8)
    dp[0, 0] = 0.0
    for i in range(1, N + 1):
        for j in range(1, M + 1):
            c0, c1, c2 = dp[i - 1, j - 1], dp[i - 1, j], dp[i, j - 1]
            if c0 <= c1 and c0 <= c2:
                dp[i, j] = C[i - 1, j - 1] + c0; bt[i, j] = 0
            elif c1 <= c2:
                dp[i, j] = C[i - 1, j - 1] + c1; bt[i, j] = 1
            else:
                dp[i, j] = C[i - 1, j - 1] + c2; bt[i, j] = 2
    path, i, j = [], N, M
    while i > 0 and j > 0:
        path.append((i - 1, j - 1))
        b = bt[i, j]
        if b == 0: i -= 1; j -= 1
        elif b == 1: i -= 1
        else: j -= 1
    path.reverse()
    return float(dp[N, M]) / (N + M), path


def cmd_prepare(proj: Path, raw_audio: Path, target_shots: int):
    aud_dir = proj / "05_音频与字幕"
    slices_dir = aud_dir / "audio_slices"
    aud_dir.mkdir(parents=True, exist_ok=True)
    slices_dir.mkdir(parents=True, exist_ok=True)

    raw_pcm = Path("/tmp/_afs_raw_pcm.wav")
    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_audio), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(raw_pcm)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    dur, sils = detect_silences(raw_pcm, min_d=0.14)
    cuts = []
    for s, e in sils:
        ln = e - s
        if s < 0.05:
            if ln > 0.06: cuts.append((s, e - 0.04))
        elif e > dur - 0.05:
            if ln > 0.12: cuts.append((s + 0.10, e))
        elif ln > 0.20:
            kh = 0.16 / 2.0
            cuts.append((s + kh, e - kh))

    keeps, pos = [], 0.0
    for cs, ce in cuts:
        if cs > pos + 0.02:
            keeps.append((pos, cs))
        pos = ce
    if pos < dur - 0.02:
        keeps.append((pos, dur))

    tmp_segs = []
    for i, (ks, ke) in enumerate(keeps):
        p = Path(f"/tmp/_afs_k_{i:03d}.wav")
        d = ke - ks
        fd = min(0.006, d / 4.0)
        subprocess.run([
            "ffmpeg", "-y", "-ss", f"{ks:.4f}", "-to", f"{ke:.4f}", "-i", str(raw_pcm),
            "-af", f"afade=t=in:st=0:d={fd:.4f},afade=t=out:st={max(0, d-fd):.4f}:d={fd:.4f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(p)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        tmp_segs.append(p)

    concat_txt = Path("/tmp/_afs_concat.txt")
    concat_txt.write_text("\n".join(f"file '{p}'" for p in tmp_segs), encoding="utf-8")
    out_wav = aud_dir / "master_voice.wav"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-af", "highpass=f=85,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=100,loudnorm=I=-12.2:TP=-1.5:LRA=4",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for p in tmp_segs:
        p.unlink(missing_ok=True)
    concat_txt.unlink(missing_ok=True)
    raw_pcm.unlink(missing_ok=True)

    # Greedy 3.0-3.9s grouping at silence midpoints
    new_dur, sils2 = detect_silences(out_wav, min_d=0.12)
    mids = [round((s + e) / 2.0, 3) for s, e in sils2 if 0.5 < (s + e) / 2.0 < new_dur - 0.5]
    bounds = [0.0]
    if target_shots > 1 and len(mids) >= target_shots - 1:
        ideal_step = new_dur / target_shots
        for k in range(1, target_shots):
            target_t = ideal_step * k
            cand = [m for m in mids if m > bounds[-1] + 1.8]
            best_m = min(cand, key=lambda m: abs(m - target_t)) if cand else target_t
            bounds.append(best_m)
    bounds.append(round(new_dur, 3))

    meta = []
    for idx in range(1, len(bounds)):
        st, ed = bounds[idx - 1], bounds[idx]
        sl_wav = slices_dir / f"{idx:02d}_镜{idx}.wav"
        subprocess.run([
            "ffmpeg", "-y", "-ss", f"{st:.4f}", "-to", f"{ed:.4f}", "-i", str(out_wav),
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(sl_wav)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        meta.append({
            "shot": idx,
            "file": f"05_音频与字幕/audio_slices/{idx:02d}_镜{idx}.wav",
            "startSec": round(st, 3),
            "endSec": round(ed, 3),
            "durationSec": round(ed - st, 3),
        })
    (aud_dir / "audio_slices.json").write_text(
        json.dumps({"totalDurationSec": round(new_dur, 3), "slices": meta}, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    print(f"✅ prepare 完成：{out_wav.name} ({new_dur:.3f}s) → {len(meta)} 段切片")


def cmd_align(proj: Path, lead_s: float):
    vdir = proj / "02_AI分镜视频"
    raw_dir = vdir / "_raw_jimeng"
    raw_dir.mkdir(parents=True, exist_ok=True)
    aud_dir = proj / "05_音频与字幕"
    slices = json.loads((aud_dir / "audio_slices.json").read_text(encoding="utf-8"))["slices"]

    # Collect raw clips (prefer existing _raw_jimeng or unrenamed jimeng-*.mp4)
    cands = sorted(vdir.glob("jimeng-*.mp4"))
    for c in cands:
        shutil.move(str(c), str(raw_dir / c.name))
    raw_files = sorted(raw_dir.glob("*.mp4"))
    if len(raw_files) != len(slices):
        print(f"❌ 视频数 ({len(raw_files)}) 与切片数 ({len(slices)}) 不一致，请先核对 {raw_dir}")
        sys.exit(1)

    v_feats = {f: feat_frames(load_pcm_span(f, *speech_span(f)[1:])) for f in raw_files}
    s_feats = {s["shot"]: feat_frames(load_pcm_span(proj / s["file"], 0.0, s["durationSec"])) for s in slices}

    # Greedy optimal bipartite match by lowest DTW cost
    pairs = []
    for f, vf in v_feats.items():
        for sid, sf in s_feats.items():
            d, _ = dtw_align(vf, sf)
            pairs.append((d, f, sid))
    pairs.sort(key=lambda x: x[0])
    used_f, used_s, matched = set(), set(), {}
    for d, f, sid in pairs:
        if f not in used_f and sid not in used_s:
            used_f.add(f); used_s.add(sid); matched[sid] = (f, d)

    for s in slices:
        sid = s["shot"]
        bak, d_score = matched[sid]
        wav = proj / s["file"]
        target_dur = float(s["durationSec"])
        _, vs, ve = speech_span(bak)
        _, path = dtw_align(v_feats[bak], s_feats[sid])

        a2v = {}
        for vi, ai in path:
            a2v.setdefault(ai, []).append(vi)
        hop_s, n_seg = 0.020, 8
        a_knots = [round(target_dur * k / n_seg, 4) for k in range(n_seg + 1)]
        v_knots = [vs]
        for ak in a_knots[1:-1]:
            ai = min(len(s_feats[sid]) - 1, max(0, int(round(ak / hop_s))))
            vi = float(np.median(a2v.get(ai, [ai])))
            v_knots.append(min(ve - 0.05, max(vs + 0.05, vs + vi * hop_s)))
        v_knots.append(ve)
        for k in range(1, len(v_knots)):
            if v_knots[k] < v_knots[k - 1] + 0.12:
                v_knots[k] = min(ve, v_knots[k - 1] + 0.12)
        v_knots[-1] = ve

        fc_parts, labels = [], []
        for k in range(n_seg):
            v0, v1 = v_knots[k], v_knots[k + 1]
            ad_k, vd_k = a_knots[k + 1] - a_knots[k], max(0.08, v1 - v0)
            fc_parts.append(f"[0:v]trim=start={v0:.4f}:end={v1:.4f},setpts=(PTS-STARTPTS)*{ad_k/vd_k:.6f}[v{k}]")
            labels.append(f"[v{k}]")
        concat_f = f"{''.join(labels)}concat=n={n_seg}:v=1:a=0"
        if sid == 1 and lead_s > 0.0:
            fc_parts.append(f"{concat_f},tpad=start_duration={lead_s:.3f}:start_mode=clone:stop_duration=0.25:stop_mode=clone,fps=30[vout]")
            fc_parts.append(f"[1:a]adelay={int(round(lead_s*1000))}|{int(round(lead_s*1000))}[aout]")
            out_t = target_dur + lead_s + 0.06
        else:
            fc_parts.append(f"{concat_f},tpad=stop_duration=0.25:stop_mode=clone,fps=30[vout]")
            fc_parts.append("[1:a]anull[aout]")
            out_t = target_dur + 0.06
        out_mp4 = vdir / f"{sid:02d}_镜{sid}.mp4"
        subprocess.run([
            "ffmpeg", "-y", "-i", str(bak), "-i", str(wav),
            "-filter_complex", ";".join(fc_parts),
            "-map", "[vout]", "-map", "[aout]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-g", "15", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-t", f"{out_t:.4f}", str(out_mp4)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"镜{sid:02d} <- {bak.name[:22]} (DTW={d_score:.3f}, onset={vs:.3f}s) → {out_mp4.name}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p1 = sub.add_parser("prepare")
    p1.add_argument("proj")
    p1.add_argument("--raw", required=True)
    p1.add_argument("--shots", type=int, default=15)
    p2 = sub.add_parser("align")
    p2.add_argument("proj")
    p2.add_argument("--lead", type=float, required=True, help="镜1前置静帧秒数（有1.05s开场传 0.50，无开场传 0.0）")
    args = ap.parse_args()
    if args.cmd == "prepare":
        cmd_prepare(Path(args.proj), Path(args.raw), args.shots)
    else:
        cmd_align(Path(args.proj), args.lead)
