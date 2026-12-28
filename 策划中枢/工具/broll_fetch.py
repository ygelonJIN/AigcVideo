#!/usr/bin/env python3
"""
免费 B-roll 视频自动检索与下载工具（支持 Pixabay / Pexels）

说明：
  - 若 Pexels API 暂时无法申请，首选免费替代：Pixabay API（https://pixabay.com/api/docs/）
  - 通过环境变量传入 Key（严禁把 Key 写进文档或提交 Git）：
      export PIXABAY_API_KEY="你的Key"
      export PEXELS_API_KEY="你的Key"

用法：
  python3 "策划中枢/工具/broll_fetch.py" "business finance office" --count 3 --orientation vertical
  python3 "策划中枢/工具/broll_fetch.py" "restaurant kitchen" --provider pixabay --out-dir "./broll_test"
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_OUT = WORKSPACE_ROOT / "策划中枢" / "灵感库" / "_broll_downloads"


def slugify(s: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "_", s.strip())[:40].strip("_") or "clip"


def http_get_json(url: str, headers: dict | None = None) -> dict:
    req = urllib.request.Request(url, headers=headers or {"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(1024 * 64)
            if not chunk:
                break
            f.write(chunk)


def search_pixabay(query: str, api_key: str, count: int, min_dur: int, orientation: str) -> list[dict]:
    params = urllib.parse.urlencode(
        {
            "key": api_key,
            "q": query,
            "video_type": "film",
            "per_page": max(10, count * 4),
            "safesearch": "true",
        }
    )
    data = http_get_json(f"https://pixabay.com/api/videos/?{params}")
    results = []
    for hit in data.get("hits", []):
        dur = int(hit.get("duration", 0))
        if dur < min_dur:
            continue
        videos = hit.get("videos", {})
        best = videos.get("medium") or videos.get("small") or videos.get("large")
        if not best or not best.get("url"):
            continue
        w, h = int(best.get("width", 0)), int(best.get("height", 0))
        if orientation == "vertical" and w > h:
            continue
        if orientation == "horizontal" and h > w:
            continue
        results.append(
            {
                "provider": "pixabay",
                "id": str(hit.get("id")),
                "duration": dur,
                "width": w,
                "height": h,
                "url": best["url"],
                "pageURL": hit.get("pageURL", ""),
                "tags": hit.get("tags", ""),
            }
        )
        if len(results) >= count:
            break
    return results


def search_pexels(query: str, api_key: str, count: int, min_dur: int, orientation: str) -> list[dict]:
    ori = "portrait" if orientation == "vertical" else ("landscape" if orientation == "horizontal" else "")
    params_dict = {"query": query, "per_page": max(10, count * 3)}
    if ori:
        params_dict["orientation"] = ori
    params = urllib.parse.urlencode(params_dict)
    data = http_get_json(
        f"https://api.pexels.com/videos/search?{params}",
        headers={"Authorization": api_key, "User-Agent": "Mozilla/5.0"},
    )
    results = []
    for vid in data.get("videos", []):
        dur = int(vid.get("duration", 0))
        if dur < min_dur:
            continue
        files = [f for f in vid.get("video_files", []) if f.get("file_type") == "video/mp4"]
        if not files:
            continue
        # Prefer ~1080p mp4
        files.sort(key=lambda f: abs((f.get("height") or 0) - 1080))
        best = files[0]
        results.append(
            {
                "provider": "pexels",
                "id": str(vid.get("id")),
                "duration": dur,
                "width": int(best.get("width") or 0),
                "height": int(best.get("height") or 0),
                "url": best["link"],
                "pageURL": vid.get("url", ""),
                "tags": query,
            }
        )
        if len(results) >= count:
            break
    return results


def main() -> None:
    parser = argparse.ArgumentParser(description="Pixabay / Pexels B-roll 自动检索下载")
    parser.add_argument("query", help="英文关键词（如 'business finance office'）")
    parser.add_argument("--provider", choices=["auto", "pixabay", "pexels"], default="auto")
    parser.add_argument("--count", type=int, default=3, help="下载数量")
    parser.add_argument("--min-dur", type=int, default=4, help="最短时长（秒）")
    parser.add_argument("--orientation", choices=["vertical", "horizontal", "any"], default="vertical")
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT))
    parser.add_argument("--dry-run", action="store_true", help="仅列结果不下载")
    args = parser.parse_args()

    pixabay_key = os.environ.get("PIXABAY_API_KEY", "").strip()
    pexels_key = os.environ.get("PEXELS_API_KEY", "").strip()

    provider = args.provider
    if provider == "auto":
        if pixabay_key:
            provider = "pixabay"
        elif pexels_key:
            provider = "pexels"
        else:
            print(
                "未检测到 API Key！\n"
                "推荐免费方案（Pixabay）：前往 https://pixabay.com/api/docs/ 登录免费获取 Key，然后执行：\n"
                '  export PIXABAY_API_KEY="你的Key"\n'
                "或者使用已有 Pexels Key：\n"
                '  export PEXELS_API_KEY="你的Key"',
                file=sys.stderr,
            )
            sys.exit(2)

    if provider == "pixabay":
        if not pixabay_key:
            sys.exit("缺少环境变量 PIXABAY_API_KEY")
        items = search_pixabay(args.query, pixabay_key, args.count, args.min_dur, args.orientation)
    else:
        if not pexels_key:
            sys.exit("缺少环境变量 PEXELS_API_KEY")
        items = search_pexels(args.query, pexels_key, args.count, args.min_dur, args.orientation)

    if not items:
        print("未找到符合条件的视频（可放宽 --orientation any 或换更短的英文关键词）。")
        return

    out_dir = Path(args.out_dir).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    log_path = out_dir / "broll_index.json"
    existing = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else []
    seen_ids = {f"{x.get('provider')}:{x.get('id')}" for x in existing}

    for it in items:
        key_id = f"{it['provider']}:{it['id']}"
        fname = f"{slugify(args.query)}_{it['provider']}_{it['id']}_{it['width']}x{it['height']}.mp4"
        dest = out_dir / fname
        if args.dry_run:
            print(f"[DRY-RUN] {fname} | {it['duration']}s | {it['pageURL']}")
            continue
        if key_id in seen_ids or dest.exists():
            print(f"[跳过重复] {fname}")
            continue
        print(f"下载中: {fname} ({it['duration']}s) ...")
        download_file(it["url"], dest)
        it["localFile"] = str(dest)
        existing.append(it)
        seen_ids.add(key_id)

    if not args.dry_run:
        log_path.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"索引已更新: {log_path}")


if __name__ == "__main__":
    main()
