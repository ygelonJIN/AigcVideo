#!/usr/bin/env python3
"""将精品流单卡透明 MOV、底轨分镜与顶层包装自动组装为剪映草稿工程。"""
import os
import sys
from pathlib import Path
from typing import Dict, List, Optional


def _ensure_jy_skill() -> Path:
    skill_root = Path(
        os.environ.get("JY_SKILL_ROOT", "/Volumes/TUF ESD-T1A Media/jianying-editor-skill")
    )
    scripts_dir = skill_root / "scripts"
    if not scripts_dir.exists():
        raise FileNotFoundError(
            f"未找到 jianying-editor-skill：{scripts_dir}；可加 --two-mov 回退两段 MOV 模式"
        )
    if str(scripts_dir) not in sys.path:
        sys.path.insert(0, str(scripts_dir))
    return scripts_dir


def _next_free_draft_name(base_name: str, drafts_root: Path) -> str:
    if not (drafts_root / base_name).exists():
        return base_name
    v = 2
    while True:
        cand = f"{base_name}_v{v}"
        if not (drafts_root / cand).exists():
            return cand
        v += 1


def export_jianying_draft(
    base_name: str,
    plan: List[Dict],
    card_items: List[Dict],
    wrap_mov: Optional[Path],
    bgm_path: Optional[Path],
) -> Path:
    """生成自包含剪映草稿（主视频轨 + 单卡透明 MOV 轨 + 顶层包装轨 + BGM）。"""
    _ensure_jy_skill()
    from jy_wrapper import JyProject  # type: ignore
    from utils.formatters import get_default_drafts_root  # type: ignore

    root = Path(get_default_drafts_root())
    draft_name = _next_free_draft_name(base_name, root)
    p = JyProject(draft_name, width=1080, height=1920, overwrite=True)

    # 1. 主视频轨（按 plan 的 start / trim / dur 对齐，微秒级防重叠）
    cursor_s = float(plan[0]["start"]) if plan else 0.0
    for c in plan:
        st = max(cursor_s, float(c["start"]))
        dur = max(0.05, float(c["dur"]))
        p.add_media_safe(
            str(c["path"]),
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name="MainVideo",
            source_start=f"{float(c['trim'][0]):.6f}s",
        )
        cursor_s = st + dur + 0.000002

    # 2. 中段独立透明/全屏 MOV 卡（绕过 MP4 转码，保留 ProRes 4444 Alpha）
    track_ends: List[float] = []
    for item in card_items:
        mov_path = Path(item["mov"])
        if not mov_path.exists():
            continue
        st = float(item["start"])
        ed = float(item["end"])
        dur = max(0.1, ed - st)
        t_idx = None
        for idx, prev_end in enumerate(track_ends):
            if st >= prev_end + 0.001:
                t_idx = idx
                track_ends[idx] = st + dur
                break
        if t_idx is None:
            t_idx = len(track_ends)
            track_ends.append(st + dur)
        track_name = "MidMotion" if t_idx == 0 else f"MidMotion_{t_idx + 1}"
        staged = p._stage_local_asset(str(mov_path))
        p._add_video_safe(
            staged,
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name=track_name,
        )

    # 3. 顶层包装 MOV（开场封面 + 常驻顶栏 + 动态花字字幕 + A3 片尾）
    if wrap_mov and wrap_mov.exists():
        staged_wrap = p._stage_local_asset(str(wrap_mov))
        p._add_video_safe(staged_wrap, start_time="0.000s", track_name="TopPackaging")

    # 4. 通用 BGM
    if bgm_path and bgm_path.exists():
        seg = p.add_audio_safe(str(bgm_path), start_time="0.000s", track_name="BGM")
        if seg is not None and hasattr(seg, "volume"):
            seg.volume = 0.18

    p.save()
    draft_path = Path(p.draft_dir)
    print(f"✅ 已直出剪映草稿：{draft_name} → {draft_path}")
    return draft_path
