#!/usr/bin/env python3
"""
老陈精品 · 抖音商业财经杂志封面一键生成器（2x 超采样锐利直出，零错别字）
用法：
  python3 "素材库/HTML动效模板/engine/render_cover.py" \
    --image "<底图png>" --eyebrow "商业合规 · 深度拆解" \
    --line1 "390块缴职工社保" --hl1 "390块" \
    --line2 "真合规，还是隐形大坑？" \
    --out "产出/脚本XX/06_成片/封面.png"
"""
import argparse, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

TPL = Path(__file__).resolve().parent.parent / "style_H" / "feed_cover.html"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", required=True)
    ap.add_argument("--eyebrow", default="商业合规 · 深度拆解")
    ap.add_argument("--line1", required=True)
    ap.add_argument("--hl1", default="")
    ap.add_argument("--line2", default="")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    img_path = Path(args.image).resolve()
    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cfg = {
        "image": f"file://{img_path}",
        "eyebrow": args.eyebrow,
        "line1": args.line1,
        "hl1": args.hl1,
        "line2": args.line2,
    }
    raw_2x = Path("/tmp/_feed_cover_2x.png")
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=2)
        pg.add_init_script(f"window.__COVER_CONFIG__ = {json.dumps(cfg, ensure_ascii=False)};")
        pg.goto(f"file://{TPL}")
        pg.wait_for_timeout(180)
        pg.screenshot(path=str(raw_2x))
        b.close()

    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_2x),
        "-vf", "scale=1080:1920:flags=lanczos",
        str(out_path)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    raw_2x.unlink(missing_ok=True)
    print(f"✅ 已生成老陈杂志封面：{out_path}")


if __name__ == "__main__":
    main()
