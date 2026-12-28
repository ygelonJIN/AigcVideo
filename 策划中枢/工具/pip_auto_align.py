#!/usr/bin/env python3
"""
人物小窗（PipSpeaker）人脸自动对齐工具（完全离线 · 零 API 成本）

解决痛点：
  不同角色底图/视频里人物头顶位置、脸部大小和左右偏移各不相同；
  写死同一组缩放与偏移参数会导致有的切头、有的偏低、有的脸一大一小。
  本脚本用 OpenCV 自动检测人脸框，统一按“目标脸宽占比 + 目标眼/脸中心高度”
  反推出每一张底图/视频的精确裁切框与 normalized anchor（cx, cy, zoom）。

用法：
  # 输出单个或多个图片/视频的对齐参数 JSON + 可视化对比图
  python3 "策划中枢/工具/pip_auto_align.py" img1.png img2.png --compare out.png
"""

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

OUT_SIZE = 420  # 小窗预览边长（正方形）
# 目标：顶部留足头发与背景呼吸空间，完整露出整个头部，脖子以下只留一点点领口/肩线
TARGET_FACE_W_RATIO = 0.38  # 人脸框宽度占小窗宽度的目标比例
TARGET_FACE_CY_RATIO = 0.52  # 人脸框中心偏下一点，为头顶与头发留足上方空间


def load_frame_bgr(path: Path) -> np.ndarray:
    ext = path.suffix.lower()
    if ext in {".mp4", ".mov", ".mkv", ".webm", ".avi"}:
        cap = cv2.VideoCapture(str(path))
        ok, frame = cap.read()
        cap.release()
        if not ok or frame is None:
            raise RuntimeError(f"无法读取视频首帧: {path}")
        return frame
    # Use PIL so Unicode Chinese paths always load cleanly on macOS
    pil_img = Image.open(path).convert("RGB")
    return cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)


import subprocess
import tempfile

SCRIPT_DIR = Path(__file__).resolve().parent
FACE_BIN = SCRIPT_DIR / "face_detect"
FACE_SWIFT = SCRIPT_DIR / "face_detect.swift"


def ensure_face_bin() -> Path:
    if FACE_BIN.exists():
        return FACE_BIN
    subprocess.run(
        ["swiftc", "-O", str(FACE_SWIFT), "-o", str(FACE_BIN)],
        check=True,
    )
    return FACE_BIN


def detect_face(frame_bgr: np.ndarray) -> tuple[int, int, int, int]:
    """Use macOS native Apple Vision neural face detector (100% offline, ultra accurate)."""
    h, w = frame_bgr.shape[:2]
    bin_path = ensure_face_bin()
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tf:
        tmp_path = Path(tf.name)
    try:
        Image.fromarray(cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)).save(
            tmp_path, quality=92
        )
        res = subprocess.run(
            [str(bin_path), str(tmp_path)],
            check=True,
            capture_output=True,
            text=True,
        )
        faces = json.loads(res.stdout.strip() or "[]")
    finally:
        tmp_path.unlink(missing_ok=True)
    if not faces:
        raise RuntimeError("未检测到人脸（请检查是否为正脸/侧脸角度过大）")
    f = faces[0]
    return (
        int(round(f["x"] * w)),
        int(round(f["y"] * h)),
        int(round(f["w"] * w)),
        int(round(f["h"] * h)),
    )


def compute_crop(
    w: int,
    h: int,
    face_box: tuple[int, int, int, int],
    target_face_w_ratio: float = TARGET_FACE_W_RATIO,
    target_face_cy_ratio: float = TARGET_FACE_CY_RATIO,
) -> dict:
    fx, fy, fw, fh = face_box
    fcx = fx + fw * 0.5
    fcy = fy + fh * 0.5

    crop_side = fw / target_face_w_ratio
    crop_side = min(crop_side, float(min(w, h)))
    x1 = fcx - crop_side * 0.5
    y1 = fcy - crop_side * target_face_cy_ratio

    # Clamp inside image bounds so we never introduce black borders
    x1 = max(0.0, min(x1, w - crop_side))
    y1 = max(0.0, min(y1, h - crop_side))

    scale = OUT_SIZE / crop_side
    return {
        "imageSize": [w, h],
        "faceBox": [fx, fy, fw, fh],
        "cropBox": [round(x1), round(y1), round(crop_side), round(crop_side)],
        "normalizedAnchor": {
            "cx": round(fcx / w, 4),
            "cy": round(fcy / h, 4),
            "zoom": round(min(w, h) / crop_side, 3),
        },
        "previewScale": round(scale, 4),
    }


def render_naive_crop(frame_rgb: np.ndarray) -> Image.Image:
    h, w, _ = frame_rgb.shape
    side = min(w, h)
    # Typical fixed upper-center crop people hardcode
    x1 = (w - side) // 2
    y1 = max(0, min(int(h * 0.08), h - side))
    crop = frame_rgb[y1 : y1 + side, x1 : x1 + side]
    return Image.fromarray(crop).resize((OUT_SIZE, OUT_SIZE), Image.Resampling.LANCZOS)


def render_aligned_crop(frame_rgb: np.ndarray, crop_box: list[int]) -> Image.Image:
    x1, y1, cw, ch = crop_box
    h, w, _ = frame_rgb.shape
    x2 = min(w, x1 + cw)
    y2 = min(h, y1 + ch)
    crop = frame_rgb[y1:y2, x1:x2]
    return Image.fromarray(crop).resize((OUT_SIZE, OUT_SIZE), Image.Resampling.LANCZOS)


def apply_circle_mask(img: Image.Image, border_color=(255, 255, 255, 235), border_w=4) -> Image.Image:
    """Create a crisp anti-aliased circular masked PipSpeaker tile (transparent outside)."""
    ss = 2  # 2x supersampling for silky smooth circle edge
    sz = img.size[0] * ss
    big = img.resize((sz, sz), Image.Resampling.LANCZOS).convert("RGBA")
    mask = Image.new("L", (sz, sz), 0)
    md = ImageDraw.Draw(mask)
    inset = border_w * ss
    md.ellipse([inset, inset, sz - inset, sz - inset], fill=255)
    out = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    out.paste(big, (0, 0), mask)
    od = ImageDraw.Draw(out)
    od.ellipse(
        [inset, inset, sz - inset, sz - inset],
        outline=border_color,
        width=border_w * ss,
    )
    return out.resize(img.size, Image.Resampling.LANCZOS)


def make_comparison(items: list[dict], out_path: Path) -> None:
    n = len(items)
    pad = 24
    header = 56
    row_label = 34
    canvas_w = pad + n * (OUT_SIZE + pad)
    canvas_h = header + 2 * (row_label + OUT_SIZE + pad) + pad
    canvas = Image.new("RGB", (canvas_w, canvas_h), (242, 244, 248))
    draw = ImageDraw.Draw(canvas)

    draw.text(
        (pad, 18),
        "PipSpeaker Headroom + Auto Circle Mask  |  Top: Masked Small Window  vs  Bottom: Aligned Framing Guide",
        fill=(25, 30, 42),
    )

    ref_y_in_tile = int(OUT_SIZE * TARGET_FACE_CY_RATIO)
    for row_idx, (label, mode) in enumerate(
        [
            ("Top: Automatic Circular Mask (no Jianying needed, clean anti-aliased ring)", "masked"),
            ("Bottom: Headroom Check (whole head + top space + minimal neck/collar)", "guide"),
        ]
    ):
        ry = header + row_idx * (row_label + OUT_SIZE + pad)
        draw.text((pad, ry + 8), label, fill=(40, 48, 65))
        ty = ry + row_label
        for i, it in enumerate(items):
            tx = pad + i * (OUT_SIZE + pad)
            if mode == "masked":
                # Preview over dark slate card so the circular mask edge pops clearly
                bg = Image.new("RGBA", (OUT_SIZE, OUT_SIZE), (18, 34, 62, 255))
                masked = apply_circle_mask(it["aligned"])
                bg.alpha_composite(masked)
                canvas.paste(bg.convert("RGB"), (tx, ty))
            else:
                tile = it["aligned"].copy()
                td = ImageDraw.Draw(tile)
                # Circle safe outline + alignment guides
                td.ellipse([4, 4, OUT_SIZE - 4, OUT_SIZE - 4], outline=(80, 200, 255), width=2)
                for dx in range(0, OUT_SIZE, 16):
                    td.line(
                        [(dx, ref_y_in_tile), (min(dx + 8, OUT_SIZE), ref_y_in_tile)],
                        fill=(255, 80, 60),
                        width=2,
                    )
                cx = OUT_SIZE // 2
                for dy in range(0, OUT_SIZE, 16):
                    td.line(
                        [(cx, dy), (cx, min(dy + 8, OUT_SIZE))],
                        fill=(255, 200, 60),
                        width=1,
                    )
                canvas.paste(tile, (tx, ty))
            draw.rectangle([tx, ty, tx + OUT_SIZE, ty + OUT_SIZE], outline=(205, 210, 220), width=2)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, quality=92)


def main() -> None:
    parser = argparse.ArgumentParser(description="人物小窗人脸自动对齐测试")
    parser.add_argument("inputs", nargs="+", help="图片或视频路径（可传多个）")
    parser.add_argument("--compare", help="输出前后对比图 PNG 路径")
    parser.add_argument("--face-w", type=float, default=TARGET_FACE_W_RATIO, help="目标脸宽占比")
    parser.add_argument("--face-cy", type=float, default=TARGET_FACE_CY_RATIO, help="目标脸中心Y占比")
    args = parser.parse_args()

    results = []
    preview_items = []
    for p_str in args.inputs:
        p = Path(p_str).expanduser().resolve()
        if not p.exists():
            print(f"找不到文件: {p}", file=sys.stderr)
            continue
        frame_bgr = load_frame_bgr(p)
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        h, w, _ = frame_rgb.shape
        face_box = detect_face(frame_bgr)
        info = compute_crop(w, h, face_box, args.face_w, args.face_cy)
        info["file"] = p.name
        results.append(info)
        preview_items.append(
            {
                "label": p.stem[:26],
                "naive": render_naive_crop(frame_rgb),
                "aligned": render_aligned_crop(frame_rgb, info["cropBox"]),
            }
        )

    print(json.dumps(results, ensure_ascii=False, indent=2))
    if args.compare and preview_items:
        out_p = Path(args.compare).expanduser().resolve()
        make_comparison(preview_items, out_p)
        print(f"对比图已生成: {out_p}")


if __name__ == "__main__":
    main()
