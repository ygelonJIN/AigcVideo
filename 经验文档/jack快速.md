# jack快速工作流（零剪映全自动直出）

> **什么时候读**：用户明确要求走 **`jack快速`（`profile: "jack"`）**、批量日更产品/SaaS 演示类口播视频，或需要“生完即梦全自动、零人工审核与剪辑一键直出成片”时，必读本篇。
> **公共规范不重复写**：即梦生视频要求见 [即梦生视频规范.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc企业/经验文档/即梦生视频规范.md)；安全区、缩放锚点与组件渲染规范见 [动效组件与安全区.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc企业/经验文档/动效组件与安全区.md)。

## 核心特征（与精品流的专属差异）
1. **零剪映全自动直出（保持最简）**：除即梦生视频外，无中间人工审核与手动剪辑；`jack快速` **保持最简纯白紫透明叠卡 + 全自动直出**，不做精品流式全屏组件切小窗与复杂快切接力。`build_video.py` 自动裁气口、断句、叠加极速快推/快拉（`snap_zoom`，0.22–0.26s 猛冲或猛拉回，不做慢缓拉）与 `zoom` 景别跳切，并直接合成 `06_成片/*.mp4`。
2. **无片头片尾，常驻 V4 白紫顶栏**：首帧直接开口炸痛点，尾镜口播 CTA 并叠引导卡；顶部采用 V4 极简无框无描边刊头（`y: 120px`，小眉标 + `78px` 纯白主标配电光紫 `#7C5CFF` 高亮 + `34px` 副标）。
3. **纯正白紫视觉（零黄色）**：
   - 唯一 HTML 视觉源：`素材库/HTML动效模板/jack_fast/tokens.css`（卡片主紫 `#5B3DF5` / 裸字电光紫 `#7C5CFF` + 纯白 `#FFFFFF` + 朱红 `#FF5C4D`）。
   - Remotion 组件统一传 `"theme": "jack"` 与 `"transparentBg": true`（不做全屏 HTML 切人物小头）。
4. **产品截图原则（取消 `focusBox`）**：原图完整保留不裁切不打码、不盖自动 `focusBox` 框选与压暗遮罩；统一套 `tpl_jack_fast.html` 干净浏览器外框，或直接注入 `A104 / A105 / A106` 等真图组件展示。

## 一键直出命令
1. 按 [即梦生视频规范.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc企业/经验文档/即梦生视频规范.md) 第 4 节运行 `audio_first_sync.py align "产出/脚本XX_主题简称" --lead 0.0` 自动 DTW 归位并归一化为 `30fps CFR` + `-g 15`，放入 `02_AI分镜视频/`；
2. 编写 `04_HTML动效/video_config.json`（`"profile": "jack"`，按 [SKILL.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc企业/.agents/skills/remotion-casting/SKILL.md) 配好 `remotionLayers`；支持 `"endClip"` 跨镜或在分镜中途切入/切出，每卡留足 `0.8–1.0s` 阅读停顿）；
3. 一键直出成片至 `06_成片/`：
   ```bash
   python3 "素材库/HTML动效模板/engine/build_video.py" "产出/脚本XX_主题简称"
   ```
   （保留旧版成片可加 `--suffix _新版名`；未改时间轴仅微调叠层坐标可加 `--skip-render` 复用缓存。）

## 标准化产出目录与资产位置
- **产出目录**：`产出/脚本XX_主题简称/`（含 `脚本与分镜表.md`、`01_人物与参考图/`、`02_AI分镜视频/`、`03_外部B-roll素材/`、`04_HTML动效/`、`05_音频与字幕/`、`06_成片/`）。
- **Jack 模板与引擎**：
  - Token：`素材库/HTML动效模板/jack_fast/tokens.css`
  - 整片包装引擎：`素材库/HTML动效模板/jack_fast/tpl_jack_fast.html`
  - 公共引擎与音效：`素材库/HTML动效模板/engine/`
  - 可复用动效组件库：`素材库/Remotion资产库/`（唯一索引 `registry.json`、选角表 [SKILL.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc企业/.agents/skills/remotion-casting/SKILL.md)）

- **抖音静态封面规范**：Jack 白紫手账拼贴风封面提示词统一见 [动效组件与安全区.md](file:///Volumes/TUF%20ESD-T1A%20Media/aigc%E4%BC%81%E4%B8%9A/%E7%BB%8F%E9%AA%8C%E6%96%87%E6%A1%A3/%E5%8A%A8%E6%95%88%E7%BB%84%E4%BB%B6%E4%B8%8E%E5%AE%89%E5%85%A8%E5%8C%BA.md) 第 6 节。
