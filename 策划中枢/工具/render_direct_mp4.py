#!/usr/bin/env python3
"""
零剪映直出合成脚本（以 脚本21_消费税变革 完整复现验证）

特点：
  1. 完全不打开剪映、不依赖剪映草稿
  2. 复用 04_HTML动效/_draft_card_cache/ 已有缓存的 Remotion 卡片、字体开场、网格底与顶层包装
  3. 自动调用 Apple Vision（pip_auto_align.py）识别人物脸框，按 --face-w / --face-cy
     统一裁切并套上 2x 超采样抗锯齿圆形蒙版 + 细白环，彻底解决“头对不齐 + 手动蒙版”痛点
  4. 输出：06_成片/脚本21_零剪映直出版.mp4（1080x1920 30fps H.264 + AAC）
"""

from __future__ import annotations

import argparse
import glob
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw
import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from pip_auto_align import compute_crop, detect_face, load_frame_bgr  # noqa: E402


def run(cmd: list[str]) -> None:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        print("FFmpeg failed:\n", res.stderr[-2000:], file=sys.stderr)
        sys.exit(res.returncode)


def make_circle_assets(size: int, out_dir: Path, border_w: int = 4) -> tuple[Path, Path]:
    """Generate anti-aliased grayscale mask PNG + crisp white ring RGBA PNG."""
    ss = 2
    sz = size * ss
    inset = border_w * ss

    mask = Image.new("L", (sz, sz), 0)
    ImageDraw.Draw(mask).ellipse([inset, inset, sz - inset, sz - inset], fill=255)
    mask_path = out_dir / f"mask_{size}.png"
    mask.resize((size, size), Image.Resampling.LANCZOS).save(mask_path)

    ring = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse(
        [inset, inset, sz - inset, sz - inset],
        outline=(255, 255, 255, 238),
        width=border_w * ss,
    )
    ring_path = out_dir / f"ring_{size}.png"
    ring.resize((size, size), Image.Resampling.LANCZOS).save(ring_path)
    return mask_path, ring_path


def find_single(pattern: str) -> Path:
    matches = sorted(glob.glob(pattern))
    if not matches:
        raise FileNotFoundError(f"找不到匹配文件: {pattern}")
    return Path(matches[0])


def find_word_start_body(words_path: Path, phrase: str, lead: float) -> float | None:
    """Look up a phrase in words.json and return its start time relative to body (seconds)."""
    if not words_path.exists():
        return None
    data = json.loads(words_path.read_text(encoding="utf-8"))
    words = data.get("words", []) if isinstance(data, dict) else data
    chars = "".join(w.get("w", "") for w in words)
    idx = chars.find(phrase)
    if idx < 0:
        return None
    pos = 0
    for w in words:
        tok = w.get("w", "")
        if pos <= idx < pos + len(tok):
            return max(0.0, float(w["start"]) - lead)
        pos += len(tok)
    return None


def compute_punch_crop(w: int, h: int, face_box: tuple[int, int, int, int], zoom: float) -> tuple[int, int, int, int]:
    """Compute a face-centered hard punch-in crop preserving eye/face headroom."""
    fx, fy, fw, fh = face_box
    fcx = fx + fw * 0.5
    fcy = fy + fh * 0.45
    cw = int(round(w / zoom))
    ch = int(round(h / zoom))
    x1 = int(round(max(0.0, min(fcx - cw * 0.5, w - cw))))
    y1 = int(round(max(0.0, min(fcy - ch * 0.36, h - ch))))
    return x1, y1, cw, ch


def choose_best_pip_slot(
    mov_path: Path,
    sample_ts: float,
    bd_rgb: np.ndarray | None,
    size: int = 280,
    clean_threshold: float = 0.1,
) -> tuple[str, int, int, float]:
    """Measure 4 candidate circular slots and pick best slot by priority: 右上 -> 左上 -> 左下 -> 右下."""
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
        tmp_png = Path(tf.name)
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-ss", f"{sample_ts:.2f}",
                "-i", str(mov_path), "-frames:v", "1", "-pix_fmt", "rgba", str(tmp_png),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        arr = np.array(Image.open(tmp_png).convert("RGBA"))
    finally:
        tmp_png.unlink(missing_ok=True)

    alpha = arr[:, :, 3]
    is_transparent = (alpha < 245).mean() > 0.05
    if is_transparent:
        fg_mask = alpha > 20
    elif bd_rgb is not None:
        rgb = arr[:, :, :3].astype(np.int16)
        fg_mask = np.abs(rgb - bd_rgb).max(axis=2) > 22
    else:
        return "右上角", 1080 - size - 40, 315, 0.0

    r = size / 2.0
    yy, xx = np.ogrid[:size, :size]
    circle_mask = (xx - r + 0.5) ** 2 + (yy - r + 0.5) ** 2 <= r ** 2
    total_px = int(circle_mask.sum())

    slots = [
        ("右上角", 1080 - size - 40, 315, 1),
        ("左上角", 40, 315, 2),
        ("左下角", 40, 1080, 3),
        ("右下角", 1080 - size - 40, 1080, 4),
    ]
    results = []
    for name, x, y, prio in slots:
        patch = fg_mask[y : y + size, x : x + size]
        occ_pct = int((patch & circle_mask).sum()) / total_px * 100.0
        results.append((name, x, y, prio, occ_pct))

    clean = [s for s in results if s[4] <= clean_threshold]
    chosen = (
        sorted(clean, key=lambda s: s[3])[0]
        if clean
        else sorted(results, key=lambda s: (s[4], s[3]))[0]
    )
    return chosen[0], chosen[1], chosen[2], round(chosen[4], 2)


def main() -> None:
    parser = argparse.ArgumentParser(description="零剪映直出脚本21成片（含 Apple Vision 小窗自动对齐、圆形蒙版、防闪帧与词级硬切近）")
    parser.add_argument("project_dir", help="项目目录，如 产出/脚本21_消费税变革")
    parser.add_argument("--out", help="输出 mp4 路径")
    parser.add_argument("--face-w", type=float, default=0.33, help="小窗人脸宽度占比")
    parser.add_argument("--face-cy", type=float, default=0.46, help="小窗人脸中心Y占比")
    parser.add_argument("--center-pip-size", type=int, default=610, help="全屏暗化B-roll居中圆窗直径")
    parser.add_argument("--corner-pip-size", type=int, default=280, help="左上/右上角圆窗直径")
    parser.add_argument("--config", help="自定义 video_config.json 路径（用于测试新 B-roll，不改原配置）")
    args = parser.parse_args()

    proj = Path(args.project_dir).expanduser().resolve()
    cfg_path = Path(args.config).expanduser().resolve() if args.config else (proj / "04_HTML动效" / "video_config.json")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    resolved = json.loads((proj / "04_HTML动效" / "_resolved.json").read_text(encoding="utf-8"))
    cache = proj / "04_HTML动效" / "_draft_card_cache"

    fps = int(resolved.get("fps", 30))
    lead = float(resolved["timeline"][0]["start"])
    body_dur = float(resolved["timeline"][0]["dur"])
    total_dur = float(resolved["duration"])

    base_video = proj / cfg["clips"][0]["file"]
    top_overlay = proj / "04_HTML动效" / "00_全片顶层包装_透明带音效.mov"
    master_voice = proj / "05_音频与字幕" / "master_voice_auto.wav"
    backdrop_png = cache / "_backdrop_laochen_grid_v4.png"
    kinetic_base = find_single(str(cache / "_kinetic_base_*.mp4"))
    kinetic_ov = find_single(str(cache / "_kinetic_ov_*.mov"))
    kinetic_bgm = find_single(str(cache / "_kinetic_bgm_*.wav"))
    card_movs = sorted(Path(p) for p in glob.glob(str(cache / "[0-9][0-9]_*.mov")))

    out_mp4 = (
        Path(args.out).expanduser().resolve()
        if args.out
        else proj / "06_成片" / "脚本21_零剪映直出版_v4.mp4"
    )
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    words_path = proj / "05_音频与字幕" / "words.json"

    # Build word-triggered punch-in jump cuts (config punchCuts, or sensible defaults for 脚本21 opening)
    punch_cfg = cfg.get("punchCuts")
    if punch_cfg is None and "脚本21" in proj.name:
        punch_cfg = [
            {"word": "真能", "end": 3.88, "scale": 1.18},
            {"word": "一分没给", "end": 12.80, "scale": 1.22},
        ]
    punch_cuts: list[tuple[float, float, float]] = []
    for pc in (punch_cfg or []):
        st = pc.get("start")
        if st is None and pc.get("word"):
            st = find_word_start_body(words_path, pc["word"], lead)
        if st is None:
            continue
        en = float(pc.get("end", st + 2.2))
        sc = float(pc.get("scale", 1.18))
        punch_cuts.append((st, en, sc))
        print(f"[PunchCut] '{pc.get('word', '')}' → {st:.3f}s..{en:.3f}s @ {sc:.2f}x")

    # 1. Detect face box on the speaker video using Apple Vision
    frame_bgr = load_frame_bgr(base_video)
    h, w = frame_bgr.shape[:2]
    face_box = detect_face(frame_bgr)
    crop_info = compute_crop(w, h, face_box, args.face_w, args.face_cy)
    cx1, cy1, csw, csh = crop_info["cropBox"]
    print(f"[Apple Vision] 人脸框={face_box} → 小窗自动裁切框={crop_info['cropBox']}")

    with tempfile.TemporaryDirectory(prefix="direct_mp4_") as td_str:
        td = Path(td_str)

        # Stage A: Opener (0..lead)
        opener_mp4 = td / "stage_opener.mp4"
        print(f"[1/4] 合成字体开场 ({lead:.3f}s)...")
        run(
            [
                "ffmpeg", "-y",
                "-i", str(kinetic_base),
                "-i", str(kinetic_ov),
                "-filter_complex",
                f"[0:v]fps={fps},scale=1080:1920,format=yuv420p[b];"
                f"[1:v]fps={fps},scale=1080:1920,format=rgba[o];"
                f"[b][o]overlay=0:0:shortest=1,trim=duration={lead:.3f},setpts=PTS-STARTPTS[v]",
                "-map", "[v]", "-an",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
                "-r", str(fps),
                str(opener_mp4),
            ]
        )

        # Stage B: Body base + punch-in jump cuts + frame-snapped zero-gap B-roll tracks
        body_broll_mp4 = td / "stage_body_broll.mp4"
        brolls = cfg.get("brollTracks", [])
        print(f"[2/4] 合成主画面（含 {len(punch_cuts)} 处硬切近）+ {len(brolls)} 段无缝 B-roll...")
        cmd = ["ffmpeg", "-y", "-i", str(base_video)]
        # Input 1..N: B-roll files (padded +0.08s so frame rounding NEVER drops a frame!)
        for i, br in enumerate(brolls):
            p = Path(br["file"]) if Path(br["file"]).is_absolute() else (proj / br["file"])
            st_f = round(float(br["start"]) * fps)
            en_f = round(float(br["end"]) * fps)
            dur = max(0.10, (en_f - st_f) / fps + 0.08)
            if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
                cmd += ["-loop", "1", "-t", f"{dur:.3f}", "-i", str(p)]
            else:
                cmd += ["-t", f"{dur:.3f}", "-i", str(p)]

        fc_parts = [f"[0:v]trim=0:{body_dur:.3f},setpts=PTS-STARTPTS,fps={fps},scale=1080:1920[v0]"]
        cur = "v0"

        # Apply face-centered hard punch-in cuts before B-roll overlays
        if punch_cuts:
            pc_splits = ["pc_base"] + [f"pc_s{k}" for k in range(len(punch_cuts))]
            fc_parts.append(f"[{cur}]split={len(pc_splits)}" + "".join(f"[{l}]" for l in pc_splits))
            cur = "pc_base"
            for k, (pst, pen, psc) in enumerate(punch_cuts):
                px1, py1, pcw, pch = compute_punch_crop(w, h, face_box, psc)
                fc_parts.append(f"[pc_s{k}]crop={pcw}:{pch}:{px1}:{py1},scale=1080:1920:flags=lanczos[pc_z{k}]")
                fc_parts.append(
                    f"[{cur}][pc_z{k}]overlay=0:0:enable='between(t,{pst:.3f},{pen:.3f})'[pc_out{k}]"
                )
                cur = f"pc_out{k}"

        for idx, br in enumerate(brolls, 1):
            st_f = round(float(br["start"]) * fps)
            en_f = round(float(br["end"]) * fps)
            st = st_f / fps
            # Pad +1.5 frames if immediately followed by another B-roll to guarantee zero flash gaps
            next_st = float(brolls[idx]["start"]) if idx < len(brolls) else 1e9
            pad_end = 0.05 if (next_st - float(br["end"])) < 0.06 else 0.0
            en = en_f / fps + pad_end
            out_lbl = f"vb{idx}"
            fc_parts.append(
                f"[{idx}:v]fps={fps},scale=1080:1920:force_original_aspect_ratio=increase,"
                f"crop=1080:1920,setpts=PTS-STARTPTS+{st:.3f}/TB[br{idx}]"
            )
            fc_parts.append(
                f"[{cur}][br{idx}]overlay=0:0:enable='between(t,{st:.3f},{en:.3f})':eof_action=pass[{out_lbl}]"
            )
            cur = out_lbl
        cmd += [
            "-filter_complex", ";".join(fc_parts),
            "-map", f"[{cur}]", "-an",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
            "-r", str(fps),
            str(body_broll_mp4),
        ]
        run(cmd)

        # Stage C: Body + backdrop + 10 Remotion cards + auto-aligned circular-masked PipSpeaker
        body_full_mp4 = td / "stage_body_full.mp4"
        layers = resolved["remotionLayers"]
        pips = cfg.get("pipRanges", [])
        print(f"[3/4] 合成 {len(layers)} 张 Remotion 卡片 + {len(pips)} 段人脸对齐圆形蒙版小窗...")

        cmd = ["ffmpeg", "-y", "-i", str(body_broll_mp4)]
        # input 1: backdrop png
        cmd += ["-loop", "1", "-t", f"{body_dur:.3f}", "-i", str(backdrop_png)]
        card_input_start = 2
        for mv in card_movs:
            cmd += ["-i", str(mv)]
        pip_src_idx = card_input_start + len(card_movs)
        cmd += ["-i", str(base_video)]

        # Clean, balanced PipSpeaker layout presets (ignoring cramped legacy corner coordinates)
        corner_sz = args.corner_pip_size
        center_sz = args.center_pip_size
        sizes = sorted({corner_sz, center_sz})
        mask_inputs: dict[int, tuple[int, int]] = {}
        next_idx = pip_src_idx + 1
        for sz in sizes:
            mp, rp = make_circle_assets(sz, td, border_w=5 if sz >= 500 else 4)
            cmd += ["-loop", "1", "-t", f"{body_dur:.3f}", "-i", str(mp)]
            cmd += ["-loop", "1", "-t", f"{body_dur:.3f}", "-i", str(rp)]
            mask_inputs[sz] = (next_idx, next_idx + 1)
            next_idx += 2

        fc = [f"[0:v]fps={fps},setpts=PTS-STARTPTS[base0]"]
        cur = "base0"

        # Add backdrop behind all backdrop=True layers
        bd_conds = [
            f"between(t,{float(ly['start'])-lead:.3f},{float(ly['end'])-lead:.3f})"
            for ly in layers
            if ly.get("backdrop")
        ]
        if bd_conds:
            bd_expr = "+".join(bd_conds)
            fc.append(f"[1:v]fps={fps},scale=1080:1920[bd]")
            fc.append(f"[{cur}][bd]overlay=0:0:enable='{bd_expr}':eof_action=pass[withbd]")
            cur = "withbd"

        # Overlay each cached Remotion .mov card
        for i, (ly, _mv) in enumerate(zip(layers, card_movs)):
            inp = card_input_start + i
            st = float(ly["start"]) - lead
            en = float(ly["end"]) - lead
            out_lbl = f"c{i}"
            fc.append(f"[{inp}:v]fps={fps},setpts=PTS-STARTPTS+{st:.3f}/TB[cd{i}]")
            fc.append(
                f"[{cur}][cd{i}]overlay=0:0:enable='between(t,{st:.3f},{en:.3f})':eof_action=pass[{out_lbl}]"
            )
            cur = out_lbl

        # Prepare pre-cropped PipSpeaker master stream (face aligned by Apple Vision!)
        fc.append(
            f"[{pip_src_idx}:v]trim=0:{body_dur:.3f},setpts=PTS-STARTPTS,fps={fps},"
            f"crop={csw}:{csh}:{cx1}:{cy1}[pip_crop]"
        )
        # Split into one masked stream per unique size
        split_labels = [f"pc{sz}" for sz in sizes]
        if len(sizes) == 1:
            fc.append(f"[pip_crop]copy[{split_labels[0]}]")
        else:
            fc.append(f"[pip_crop]split={len(sizes)}" + "".join(f"[{l}]" for l in split_labels))

        pip_ready: dict[int, str] = {}
        for sz in sizes:
            m_idx, r_idx = mask_inputs[sz]
            fc.append(f"[pc{sz}]scale={sz}:{sz}:flags=lanczos,format=rgba[ps{sz}]")
            fc.append(f"[{m_idx}:v]fps={fps},format=gray[pm{sz}]")
            fc.append(f"[ps{sz}][pm{sz}]alphamerge[pa{sz}]")
            fc.append(f"[{r_idx}:v]fps={fps},format=rgba[pr{sz}]")
            fc.append(f"[pa{sz}][pr{sz}]overlay=0:0:format=auto[pfin{sz}]")
            pip_ready[sz] = f"pfin{sz}"

        # Auto-pick 4-corner non-blocking Pip slot per pipRange (priority: 右上 -> 左上 -> 左下 -> 右下)
        # Keep 610px centered circle when abs(transformX) < 0.15 (dimmed fullscreen B-roll moments).
        bd_rgb = (
            np.array(Image.open(backdrop_png).convert("RGB").resize((1080, 1920), Image.Resampling.LANCZOS), dtype=np.int16)
            if backdrop_png.exists()
            else None
        )
        grouped: dict[tuple[int, int, int], list[str]] = {}
        for pr in pips:
            pst = float(pr["start"])
            pen = float(pr["end"])
            tx = float(pr["transformX"])
            if abs(tx) < 0.15:
                sz = center_sz
                px = (1080 - sz) // 2
                py = 540
                slot_desc = "居中大圆窗"
            else:
                sz = corner_sz
                # Find any overlapping backdrop=True Remotion card
                matched_card = None
                for ly, mv in zip(layers, card_movs):
                    if not ly.get("backdrop"):
                        continue
                    lst = float(ly["start"]) - lead
                    len_ = float(ly["end"]) - lead
                    ov = min(pen, len_) - max(pst, lst)
                    if ov > 0.5:
                        matched_card = (ly, mv, max(0.5, (len_ - lst) * 0.55))
                        break
                if matched_card is not None:
                    ly_m, mv_m, sample_ts = matched_card
                    sname, px, py, occ = choose_best_pip_slot(mv_m, sample_ts, bd_rgb, size=sz)
                    slot_desc = f"{sname} (避让 {ly_m['compositionId']}, 遮挡 {occ:.2f}%)"
                else:
                    # Pure B-roll / non-card background: default to top-right
                    px = 1080 - sz - 40
                    py = 315
                    slot_desc = "右上角 (默认)"
            print(f"  [Pip] {pst:6.2f}-{pen:6.2f}s → {slot_desc}")
            grouped.setdefault((sz, px, py), []).append(f"between(t,{pst:.3f},{pen:.3f})")

        # Split each sized pip stream across its position groups
        by_size_groups: dict[int, list[tuple[int, int, str]]] = {}
        for (sz, px, py), conds in grouped.items():
            by_size_groups.setdefault(sz, []).append((px, py, "+".join(conds)))

        g_idx = 0
        for sz, glist in by_size_groups.items():
            src_lbl = pip_ready[sz]
            if len(glist) > 1:
                sub_lbls = [f"pgs_{sz}_{k}" for k in range(len(glist))]
                fc.append(f"[{src_lbl}]split={len(glist)}" + "".join(f"[{l}]" for l in sub_lbls))
            else:
                sub_lbls = [src_lbl]
            for (px, py, expr), sl in zip(glist, sub_lbls):
                out_lbl = f"pout{g_idx}"
                fc.append(f"[{cur}][{sl}]overlay={px}:{py}:enable='{expr}':eof_action=pass[{out_lbl}]")
                cur = out_lbl
                g_idx += 1

        cmd += [
            "-filter_complex", ";".join(fc),
            "-map", f"[{cur}]", "-an",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
            "-r", str(fps),
            str(body_full_mp4),
        ]
        run(cmd)

        # Stage D: Concat opener + body, overlay top packaging (header/progress/nameplate/subtitles), mix audio
        print(f"[4/4] 拼接全片 + 叠加顶层包装与字幕 + 混音输出 → {out_mp4.name}...")
        lead_ms = int(round(lead * 1000))
        run(
            [
                "ffmpeg", "-y",
                "-i", str(opener_mp4),
                "-i", str(body_full_mp4),
                "-i", str(top_overlay),
                "-i", str(kinetic_bgm),
                "-i", str(master_voice),
                "-filter_complex",
                f"[0:v][1:v]concat=n=2:v=1:a=0,fps={fps},format=yuv420p[catv];"
                f"[2:v]fps={fps},format=rgba[topv];"
                f"[catv][topv]overlay=0:0:shortest=1[outv];"
                f"[3:a]apad=whole_dur={total_dur:.3f}[op_a];"
                f"[4:a]adelay={lead_ms}|{lead_ms},apad=whole_dur={total_dur:.3f}[vc_a];"
                f"[2:a]apad=whole_dur={total_dur:.3f}[sfx_a];"
                f"[op_a][vc_a][sfx_a]amix=inputs=3:duration=first:normalize=0,atrim=0:{total_dur:.3f}[outa]",
                "-map", "[outv]",
                "-map", "[outa]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart",
                str(out_mp4),
            ]
        )

    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"✅ 零剪映直出完成: {out_mp4} ({size_mb:.1f} MB, {total_dur:.2f}s)")


if __name__ == "__main__":
    main()
