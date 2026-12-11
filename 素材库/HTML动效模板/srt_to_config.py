#!/usr/bin/env python3
"""
将剪映导出的 .srt 字幕文件转换为 tpl_subtitles.html 可直接消费的 JSON 骨架。

用法：
  python3 srt_to_config.py 输入.srt 输出_subtitles.json
"""

import argparse
import json
import re
from pathlib import Path
from typing import List, Dict, Any

TIME_RE = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)


def _to_sec(h: str, m: str, s: str, ms: str) -> float:
    return round(int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0, 3)


def parse_srt(srt_text: str) -> List[Dict[str, Any]]:
    blocks = re.split(r"\r?\n\s*\r?\n", srt_text.strip())
    items: List[Dict[str, Any]] = []
    for block in blocks:
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        match = None
        text_start_idx = 0
        for idx, ln in enumerate(lines):
            m = TIME_RE.search(ln)
            if m:
                match = m
                text_start_idx = idx + 1
                break
        if not match:
            continue
        start = _to_sec(*match.groups()[:4])
        end = _to_sec(*match.groups()[4:])
        text = " ".join(lines[text_start_idx:]).strip()
        if not text:
            continue
        items.append(
            {
                "mode": "flash_relay",
                "start": start,
                "end": end,
                "lines": [{"text": text, "highlight": ""}],
            }
        )
    return items


def main() -> None:
    parser = argparse.ArgumentParser(description="将剪映 .srt 转换为 tpl_subtitles.html 的 JSON 配置骨架")
    parser.add_argument("srt", type=Path, help="输入 .srt 路径")
    parser.add_argument("output", type=Path, help="输出 .json 路径")
    args = parser.parse_args()

    if not args.srt.exists():
        raise FileNotFoundError(f"找不到 SRT 文件: {args.srt}")

    cues = parse_srt(args.srt.read_text(encoding="utf-8-sig"))
    config = {
        "theme": {},
        "lightRanges": [],
        "cues": cues,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK: 已解析 {len(cues)} 条字幕 -> {args.output}")


if __name__ == "__main__":
    main()
