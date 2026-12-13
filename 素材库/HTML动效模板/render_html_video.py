#!/usr/bin/env python3
"""
将自包含 HTML 动效或数据驱动模板精准逐帧渲染为高清 MP4 / 透明 MOV。

要求 HTML 页面暴露 window.renderAt(seconds) 函数：
- 浏览器直接打开预览时，页面内部用 requestAnimationFrame 驱动动画；
- 本脚本注入 window.__RENDER_MODE__ = true（及可选的 window.__TEMPLATE_CONFIG__），
  接管时间轴逐帧渲染，0 掉帧、秒数精确到帧。

示例：
  python3 render_html_video.py tpl_subtitles.html out_alpha.mov --config sub.json --duration 36.0 --fps 30 --transparent
  python3 render_html_video.py tpl_media_card.html card.mp4 --config card.json --duration 4.0 --fps 30
  python3 render_html_video.py input.html output.mp4 --duration 6.0 --fps 30
"""

import argparse
import json
import subprocess
from pathlib import Path
from typing import Any, Optional
from playwright.sync_api import sync_playwright


def _resolve_local_media_paths(obj: Any, base_dir: Path) -> Any:
    """将配置中的本地图片路径（image / imagePath）解析为 file:// URI，便于无头浏览器加载。"""
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if k in ("image", "imagePath", "logo") and isinstance(v, str) and v.strip():
                if not v.startswith(("http://", "https://", "file://", "data:")):
                    p = Path(v)
                    if not p.is_absolute():
                        p = (base_dir / p).resolve()
                    if p.exists():
                        v = p.as_uri()
                out[k] = v
            else:
                out[k] = _resolve_local_media_paths(v, base_dir)
        return out
    if isinstance(obj, list):
        return [_resolve_local_media_paths(item, base_dir) for item in obj]
    return obj


def render_html_to_video(
    html_path: Path,
    output_path: Path,
    duration: float,
    fps: int = 30,
    width: int = 1080,
    height: int = 1920,
    transparent: bool = False,
    bg_override: Optional[str] = None,
    config_path: Optional[Path] = None,
    audio_path: Optional[Path] = None,
    premultiply: bool = False,
) -> None:
    if not html_path.exists():
        raise FileNotFoundError(f"找不到 HTML 文件: {html_path}")

    config_data: Optional[dict] = None
    if config_path is not None:
        if not config_path.exists():
            raise FileNotFoundError(f"找不到配置文件: {config_path}")
        raw_cfg = json.loads(config_path.read_text(encoding="utf-8"))
        config_data = _resolve_local_media_paths(raw_cfg, config_path.parent)

    if audio_path is not None and not audio_path.exists():
        raise FileNotFoundError(f"找不到音频文件: {audio_path}")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    total_frames = max(1, int(round(duration * fps)))

    audio_inputs = ["-i", str(audio_path)] if audio_path is not None else []
    if transparent:
        audio_codec = [
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        ] if audio_path is not None else []
        vf_args = ["-vf", "premultiply=inplace=1"] if premultiply else []
        ffmpeg_cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
            *audio_inputs,
            *vf_args,
            "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-vendor", "apl0",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            *audio_codec,
            "-movflags", "+faststart",
            str(output_path),
        ]
    else:
        audio_codec = ["-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "192k"] if audio_path is not None else []
        ffmpeg_cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
            *audio_inputs,
            "-c:v", "libx264", "-preset", "medium", "-crf", "16",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            *audio_codec,
            str(output_path),
        ]

    file_url = html_path.resolve().as_uri()
    proc = subprocess.Popen(
        ffmpeg_cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )

    try:
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(channel="chrome")
            except Exception:
                browser = p.chromium.launch()
            context = browser.new_context(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
            )
            page = context.new_page()
            init_js = "window.__RENDER_MODE__ = true;"
            if config_data is not None:
                init_js += f"\nwindow.__TEMPLATE_CONFIG__ = {json.dumps(config_data, ensure_ascii=False)};"
            page.add_init_script(init_js)
            page.goto(file_url, wait_until="networkidle")

            if bg_override:
                page.evaluate(
                    "(color) => { document.documentElement.style.background = color; document.body.style.background = color; }",
                    bg_override,
                )
            elif transparent:
                page.evaluate(
                    "() => { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; }"
                )

            has_render_at = page.evaluate("typeof window.renderAt === 'function'")
            if not has_render_at:
                raise RuntimeError(f"{html_path.name} 未暴露 window.renderAt(t) 函数，无法精准逐帧渲染。")

            for i in range(total_frames):
                t = i / fps
                page.evaluate("t => window.renderAt(t)", t)
                png_bytes = page.screenshot(type="png", omit_background=transparent)
                assert proc.stdin is not None
                proc.stdin.write(png_bytes)

            browser.close()

        assert proc.stdin is not None
        proc.stdin.close()
        stderr_out = proc.stderr.read().decode("utf-8", errors="ignore") if proc.stderr else ""
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"ffmpeg 编码失败 (code={ret}):\n{stderr_out[-600:]}")

        size_kb = output_path.stat().st_size / 1024
        print(f"OK: {output_path.name} ({width}x{height}, {duration:.2f}s, {fps}fps, {size_kb:.1f} KB)")
    except Exception:
        proc.kill()
        raise


def main() -> None:
    parser = argparse.ArgumentParser(description="将 HTML 动效或数据驱动模板逐帧渲染为高清 MP4 或透明 MOV")
    parser.add_argument("html", type=Path, help="输入 HTML 文件路径")
    parser.add_argument("output", type=Path, help="输出视频路径（.mp4 或 .mov）")
    parser.add_argument("--duration", type=float, required=True, help="视频时长（秒）")
    parser.add_argument("--fps", type=int, default=30, help="帧率（默认 30）")
    parser.add_argument("--width", type=int, default=1080, help="画布宽度（默认 1080）")
    parser.add_argument("--height", type=int, default=1920, help="画布高度（默认 1920）")
    parser.add_argument("--transparent", action="store_true", help="输出透明通道 ProRes 4444 .mov")
    parser.add_argument("--premultiply", action="store_true", help="透明 MOV 启用预乘 Alpha（导进剪映防羽化白边）")
    parser.add_argument("--bg", type=str, default=None, help="强制覆盖背景色（例如 '#00FF00' 绿幕）")
    parser.add_argument("--config", type=Path, default=None, help="注入模板的 JSON 配置文件路径")
    parser.add_argument("--audio", type=Path, default=None, help="可选：封装进输出的音频文件路径（.wav/.mp3）")
    args = parser.parse_args()

    render_html_to_video(
        html_path=args.html,
        output_path=args.output,
        duration=args.duration,
        fps=args.fps,
        width=args.width,
        height=args.height,
        transparent=args.transparent,
        bg_override=args.bg,
        config_path=args.config,
        audio_path=args.audio,
        premultiply=args.premultiply,
    )


if __name__ == "__main__":
    main()
