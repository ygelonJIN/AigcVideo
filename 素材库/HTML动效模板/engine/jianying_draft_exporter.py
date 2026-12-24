#!/usr/bin/env python3
"""将精品流单卡透明 MOV、底轨分镜、B-roll、小窗人物、镜头推拉与顶层包装自动组装为剪映草稿工程。"""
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
    used = set()
    rm_path = drafts_root / "root_meta_info.json"
    if rm_path.exists():
        try:
            rm = json.loads(rm_path.read_text(encoding="utf-8"))
            for item in rm.get("all_draft_store", []):
                nm = item.get("draft_name")
                if nm:
                    used.add(str(nm))
        except Exception:
            pass

    def _taken(name: str) -> bool:
        return (drafts_root / name).exists() or (name in used)

    if not _taken(base_name):
        return base_name
    v = 2
    while True:
        cand = f"{base_name}_v{v}"
        if not _taken(cand):
            return cand
        v += 1


def _find_source_for_abs(plan: List[Dict], abs_t: float):
    """把整片绝对时间映射到主视频源文件及 source_start（避开上一镜末尾 <0.05s 的边界误命中）。"""
    for c in plan:
        cs, cd = float(c["start"]), float(c["dur"])
        if cs - 0.01 <= abs_t < cs + cd - 0.05:
            rel = max(0.0, abs_t - cs)
            src_st = float(c["trim"][0]) + rel * float(c.get("speed", 1.0))
            return str(c["path"]), src_st
    if plan:
        return str(plan[0]["path"]), float(plan[0]["trim"][0])
    return None, 0.0


def export_jianying_draft(
    base_name: str,
    plan: List[Dict],
    card_items: List[Dict],
    wrap_mov: Optional[Path],
    bgm_path: Optional[Path],
    top_title_path: Optional[Path] = None,
    top_title_dur: float = 0.0,
    top_fade_mov: Optional[Path] = None,
    broll_items: Optional[List[Dict]] = None,
    pip_items: Optional[List[Dict]] = None,
    camera_zooms: Optional[List[Dict]] = None,
    bgm_volume: float = 0.36,
    total_dur: float = 0.0,
    master_audio_path: Optional[Path] = None,
    master_audio_start: float = 0.0,
    open_sfx_paths: Optional[List] = None,
    open_sfx_start: float = 0.0,
    transition_items: Optional[List[Dict]] = None,
    intro_bg_item: Optional[Dict] = None,
    bg_items: Optional[List[Dict]] = None,
    kinetic_opener: Optional[Dict] = None,
) -> Path:
    """生成自包含剪映草稿（可选首尾圆窗动态背景轨 + 主视频轨 + B-roll轨 + 动效卡轨 + 小窗人物轨 + 转场轨 + 顶层包装轨 + 原生PNG顶栏 + BGM）。"""
    _ensure_jy_skill()
    from jy_wrapper import JyProject, draft  # type: ignore
    from utils.formatters import get_default_drafts_root  # type: ignore

    root = Path(get_default_drafts_root())
    draft_name = _next_free_draft_name(base_name, root)
    p = JyProject(draft_name, width=1080, height=1920, overwrite=True)

    # 0. 首尾圆窗动态背景轨（位于 MainVideo 最底层：LC-01 / JK-01，供开场与结尾圆形蒙版透出）
    #    治本防剪映主轨磁吸：任意空档（0.000s → 首段背景、以及首段 → 尾段之间）全部垫入静音纯色占位片，
    #    确保整条 Backdrop 轨零间隙连续占位，剪映绝不会把结尾背景向左磁吸到开场后面！
    all_bg_items: List[Dict] = []
    if bg_items:
        all_bg_items.extend(bg_items)
    elif intro_bg_item:
        all_bg_items.append(intro_bg_item)
    all_bg_items = sorted(
        [bi for bi in all_bg_items if bi and bi.get("path") and Path(bi["path"]).exists() and float(bi.get("dur", 0.0)) > 0.04],
        key=lambda x: float(x.get("start", 0.0)),
    )
    if all_bg_items:
        import subprocess, tempfile
        cursor_bg = 0.0
        for bi in all_bg_items:
            bg_st = max(cursor_bg, round(float(bi.get("start", 0.0)) * 30.0) / 30.0)
            bg_dur = max(0.05, round(float(bi.get("dur", 0.0)) * 30.0) / 30.0)
            gap = bg_st - cursor_bg
            if gap > 0.02:
                fill_dur = max(0.05, round(gap * 30.0) / 30.0)
                if cursor_bg + fill_dur > bg_st - 0.000002:
                    fill_dur = max(0.05, bg_st - cursor_bg - 0.000002)
                bg_filler = Path(tempfile.gettempdir()) / f"_jy_bg_filler_{int(round(fill_dur * 1000))}ms.mp4"
                if not bg_filler.exists():
                    subprocess.run([
                        "ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s=1080x1920:r=30:d={fill_dur:.6f}",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "15", "-an",
                        str(bg_filler)
                    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                staged_bf = p._stage_local_asset(str(bg_filler))
                p._add_video_safe(
                    staged_bf,
                    start_time=f"{cursor_bg:.6f}s",
                    duration=f"{fill_dur:.6f}s",
                    track_name="Backdrop",
                    volume=0.0,
                )
                cursor_bg = max(cursor_bg + fill_dur + 0.000002, bg_st)
            bg_st = max(cursor_bg, bg_st)
            staged_bg = p._stage_local_asset(str(bi["path"]))
            p._add_video_safe(
                staged_bg,
                start_time=f"{bg_st:.6f}s",
                duration=f"{bg_dur:.6f}s",
                track_name="Backdrop",
                volume=0.0,
            )
            cursor_bg = bg_st + bg_dur + 0.000002

    # 1. 主视频轨（若启用 kinetic_opener，用其底视频直接占住 0.000s → lead_s；否则若 lead > 0.02s 垫纯黑静音片防磁吸）
    lead_s = float(plan[0]["start"]) if plan else 0.0
    if kinetic_opener and kinetic_opener.get("base_mp4") and Path(kinetic_opener["base_mp4"]).exists():
        ko_dur = float(kinetic_opener.get("duration", lead_s))
        staged_ko_base = p._stage_local_asset(str(kinetic_opener["base_mp4"]))
        p._add_video_safe(
            staged_ko_base,
            start_time="0.000000s",
            duration=f"{ko_dur:.6f}s",
            track_name="MainVideo",
            volume=0.0,
        )
    elif lead_s > 0.02:
        import subprocess, tempfile
        filler = Path(tempfile.gettempdir()) / f"_jy_lead_filler_{int(round(lead_s*1000))}ms.mp4"
        if not filler.exists():
            subprocess.run([
                "ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s=1080x1920:r=30:d={lead_s:.6f}",
                "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={lead_s:.6f}",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000",
                "-shortest", str(filler)
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        seg_fill = p.add_media_safe(str(filler), start_time="0.000000s", duration=f"{lead_s:.6f}s", track_name="MainVideo")
        if seg_fill is not None and hasattr(seg_fill, "volume"):
            seg_fill.volume = 0.0
    cursor_s = lead_s
    zooms = sorted(camera_zooms or [], key=lambda z: float(z["start"]))
    main_segs = []
    for c in plan:
        st = max(cursor_s, float(c["start"]))
        dur = max(0.05, float(c["dur"]))
        seg = p.add_media_safe(
            str(c["path"]),
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name="MainVideo",
            source_start=f"{float(c['trim'][0]):.6f}s",
        )
        if master_audio_path and master_audio_path.exists() and seg is not None and hasattr(seg, "volume"):
            seg.volume = 0.0
        main_segs.append((st, st + dur, seg))
        cursor_s = st + dur + 0.000002

    if len(main_segs) == 1 and main_segs[0][2] is not None and zooms:
        c_st, c_ed, seg = main_segs[0]
        last_t_us = -1
        for z in zooms:
            zs = max(c_st, float(z["start"]))
            ze = min(c_ed, float(z["end"]))
            if ze <= zs + 0.05:
                continue
            t0_us = max(last_t_us + 33333, int(round((zs - c_st) * 1000000)))
            t1_us = max(t0_us + 33333, int(round((ze - c_st) * 1000000)))
            s0 = float(z.get("scaleStart", 1.0))
            s1 = float(z.get("scaleEnd", 1.08))
            seg.add_keyframe(draft.KeyframeProperty.uniform_scale, t0_us, s0)
            seg.add_keyframe(draft.KeyframeProperty.uniform_scale, t1_us, s1)
            last_t_us = t1_us

    # 2. B-roll 真实图片/视频轨（带缩放与位置参数，剪映内可直接「替换素材」继承参数）
    prev_broll_end = 0.0
    for b in broll_items or []:
        bf = Path(b["file"])
        if not bf.exists():
            continue
        st = max(round(float(b["start"]) * 30.0) / 30.0, prev_broll_end)
        ed = round(float(b["end"]) * 30.0) / 30.0
        if ed <= st + 0.05:
            continue
        dur = round((ed - st) * 30.0) / 30.0
        prev_broll_end = st + dur + 0.000005
        staged_b = p._stage_local_asset(str(bf))
        seg = p._add_video_safe(
            staged_b,
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name="BrollTrack",
        )
        if seg is not None:
            sc = float(b.get("scale", 1.0))
            tx = float(b.get("transformX", 0.0))
            ty = float(b.get("transformY", 0.0))
            seg.clip_settings = draft.ClipSettings(scale_x=sc, scale_y=sc, transform_x=tx, transform_y=ty)

    # 3. 中段独立透明/全屏 MOV 卡（保留 ProRes 4444 Alpha）
    track_ends: List[float] = []
    for item in card_items:
        mov_path = Path(item["mov"])
        if not mov_path.exists():
            continue
        st = round(float(item["start"]) * 30.0) / 30.0
        ed = round(float(item["end"]) * 30.0) / 30.0
        dur = max(0.1, round((ed - st) * 30.0) / 30.0)
        t_idx = None
        for idx, prev_end in enumerate(track_ends):
            if st >= prev_end + 0.02:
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

    # 4. 小窗人物轨（自动切片主视频并缩放定位到右上角，静音防重音，剪映内可自由微调；同轨微秒级严丝合缝防重叠/断帧）
    prev_pip_end = 0.0
    for pip in pip_items or []:
        st = round(float(pip["start"]) * 30.0) / 30.0
        if st < prev_pip_end + 0.000005:
            st = prev_pip_end + 0.000005
        elif 0.0 < st - prev_pip_end <= 0.06:
            st = prev_pip_end + 0.000005
        ed = round(float(pip["end"]) * 30.0) / 30.0
        if ed <= st + 0.05:
            continue
        dur = round((ed - st) * 30.0) / 30.0
        prev_pip_end = st + dur
        src_path, src_st = _find_source_for_abs(plan, st)
        if not src_path:
            continue
        seg = p.add_media_safe(
            src_path,
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name="PipSpeaker",
            source_start=f"{src_st:.6f}s",
        )
        if seg is not None:
            if hasattr(seg, "volume"):
                seg.volume = 0.0
            sc = float(pip.get("scale", 0.30))
            tx = float(pip.get("transformX", 0.62))
            ty = float(pip.get("transformY", 0.36))
            seg.clip_settings = draft.ClipSettings(scale_x=sc, scale_y=sc, transform_x=tx, transform_y=ty)

    # 4.5 整页转场轨（位于 PipSpeaker 之上、TopPackaging 之下：干净切换画面/卡片/小窗，顶栏与字幕稳固常驻）
    for tr in transition_items or []:
        tr_path = Path(tr["path"])
        if not tr_path.exists():
            continue
        st = round(max(0.0, float(tr["start"])) * 30.0) / 30.0
        dur = round(float(tr["dur"]) * 30.0) / 30.0
        if dur <= 0.03:
            continue
        staged_tr = p._stage_local_asset(str(tr_path))
        p._add_video_safe(
            staged_tr,
            start_time=f"{st:.6f}s",
            duration=f"{dur:.6f}s",
            track_name="Transitions",
        )

    # 5. 顶层包装 MOV（开场封面 + 动态花字字幕 + A3 片尾）
    if wrap_mov and wrap_mov.exists():
        staged_wrap = p._stage_local_asset(str(wrap_mov))
        p._add_video_safe(staged_wrap, start_time="0.000s", track_name="TopPackaging")

    # 5.5 字体开场透明文字层与帧锁定节拍音轨（仅 opener: kinetic_text 时投放）
    if kinetic_opener:
        ko_dur = float(kinetic_opener.get("duration", lead_s))
        ko_ov = kinetic_opener.get("overlay_mov")
        if ko_ov and Path(ko_ov).exists():
            staged_ko_ov = p._stage_local_asset(str(ko_ov))
            p._add_video_safe(
                staged_ko_ov,
                start_time="0.000000s",
                duration=f"{ko_dur:.6f}s",
                track_name="KineticOverlay",
            )
        ko_bgm = kinetic_opener.get("bgm_wav")
        if ko_bgm and Path(ko_bgm).exists():
            staged_ko_bgm = p._stage_local_asset(str(ko_bgm))
            seg_kb = p.add_audio_safe(
                staged_ko_bgm,
                start_time="0.000000s",
                duration=f"{ko_dur:.6f}s",
                track_name="KineticSFX",
            )
            if seg_kb is not None and hasattr(seg_kb, "volume"):
                seg_kb.volume = 1.0

    # 6. 顶栏常驻标题轨（兼容旧项目静态 PNG；有 top_fade_mov 时前置 1.05s 渐显段）
    if top_fade_mov and top_fade_mov.exists() and top_title_path and top_title_path.exists() and top_title_dur > 1.1:
        staged_fade = p._stage_local_asset(str(top_fade_mov))
        p._add_video_safe(staged_fade, start_time="0.000s", duration="1.050s", track_name="TopTitle")
        staged_top = p._stage_local_asset(str(top_title_path))
        p._add_video_safe(staged_top, start_time="1.050s", duration=f"{top_title_dur - 1.05:.6f}s", track_name="TopTitle")
    elif top_title_path and top_title_path.exists() and top_title_dur > 0.1:
        staged_top = p._stage_local_asset(str(top_title_path))
        p._add_video_safe(
            staged_top,
            start_time="0.000s",
            duration=f"{top_title_dur:.6f}s",
            track_name="TopTitle",
        )

    if master_audio_path and master_audio_path.exists():
        staged_ma = p._stage_local_asset(str(master_audio_path))
        p.add_audio_safe(
            staged_ma,
            start_time=f"{float(master_audio_start):.6f}s",
            track_name="MasterAudio",
        )

    # 6.5 开场 C3 叠层音效（Hit + Shutter，拷贝进草稿 materials/ 防沙盒权限报错）
    for idx_sfx, item_sfx in enumerate(open_sfx_paths or []):
        sfx_p, sfx_vol = (item_sfx[0], float(item_sfx[1])) if isinstance(item_sfx, (tuple, list)) else (item_sfx, 0.85)
        sfx_p = Path(sfx_p)
        if not sfx_p.exists():
            continue
        staged_sfx = p._stage_local_asset(str(sfx_p))
        seg_sfx = p.add_audio_safe(
            staged_sfx,
            start_time=f"{float(open_sfx_start):.6f}s",
            track_name=f"OpenSFX_{idx_sfx + 1}",
        )
        if seg_sfx is not None and hasattr(seg_sfx, "volume"):
            seg_sfx.volume = sfx_vol

    # 7. 通用 BGM（自动循环铺满正片并加末尾 1.2s 淡出，有字体开场时从 lead_s 起铺防与开场节拍打架）
    if bgm_path and bgm_path.exists():
        import subprocess, tempfile
        bgm_start_s = float(kinetic_opener.get("duration", lead_s)) if kinetic_opener else 0.0
        total_span = float(total_dur or 0.0)
        if total_span <= 0.1 and plan:
            total_span = max(float(c["start"]) + float(c["dur"]) for c in plan)
        total_span = max(total_span, float(top_title_dur or 0.0))
        target_dur = max(0.0, total_span - bgm_start_s)
        bgm_src = bgm_path
        if target_dur > 1.5:
            vol_f = float(bgm_volume)
            looped_bgm = Path(tempfile.gettempdir()) / f"_jy_bgm_{bgm_path.stem}_{int(round(target_dur*1000))}ms_v{int(round(vol_f*1000))}.wav"
            from audio_master import BGM_LOUDNORM_AF, BGM_FADE_OUT_DUR
            fade_st = max(0.0, target_dur - BGM_FADE_OUT_DUR)
            subprocess.run([
                "ffmpeg", "-y", "-stream_loop", "-1", "-i", str(bgm_path),
                "-t", f"{target_dur:.3f}",
                "-af", f"{BGM_LOUDNORM_AF},volume={vol_f:.4f},afade=t=out:st={fade_st:.3f}:d={BGM_FADE_OUT_DUR}",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(looped_bgm)
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            bgm_src = looped_bgm
        staged_bgm = p._stage_local_asset(str(bgm_src))
        seg = p.add_audio_safe(
            staged_bgm,
            start_time=f"{bgm_start_s:.6f}s",
            duration=f"{target_dur:.6f}s" if target_dur > 0.1 else None,
            track_name="BGM",
        )
        if seg is not None and hasattr(seg, "volume"):
            seg.volume = 1.0  # 响度与底乐衰减已固化进 WAV，剪映轨道滑块保持 0 dB

    p.save()
    draft_path = Path(p.draft_dir)
    print(f"✅ 已直出剪映草稿：{draft_name} → {draft_path}")
    return draft_path
