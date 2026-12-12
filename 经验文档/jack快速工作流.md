# jack快速工作流

> **什么时候读**：用户明确要求走 **`jack快速`**（`profile: "jack"`）、批量日更产品/SaaS 演示类口播视频，或需要“生完即梦全自动、零人工审核与剪辑一键直出成片”时，必读本篇。
> **公共规范不重复写**：单镜 `18–25 字/镜`（甜区 `20–24 字`）、真实 UGC 生视频 7 条设计规范、音色参考上传与统一引擎命令，统一见 `经验文档/企业视频制作流程.md`。

## 与精品流的专属差异
- **全自动无审核 + 引擎自动极速运镜**：除即梦生视频外，用户不参与中间审核与剪辑；即梦阶段保持固定稳拍不写运镜，合片时由 `video_config.json`（`"profile": "jack"`）按需叠加 `snap_zoom`（0.22–0.26s 极速大推/大拉，不做慢缓拉）与 `zoom`（大幅景别跳切），动感分明并一路直出成片。
- **无片头片尾，保留常驻两行顶栏**：首帧直接开口炸痛点，尾镜口播 CTA 并叠引导卡；顶部采用纯裸两行大字顶栏（饱满电光紫 `#7C5CFF` + 纯白，零色块底板，安全区 `y: 165–390px`）。
- **独立视觉风格（纯正白紫 · 零黄色）**：
  - 唯一视觉源：`素材库/HTML动效模板/jack_fast/tokens.css`（卡片主紫 `#5B3DF5` / 裸字电光紫 `#7C5CFF` + 纯白 `#FFFFFF` + 通透朱红 `#FF5C4D`）；
  - 字幕动画与精品流共用 `engine/subtitle_engine.js`（顶对齐防挤跳），默认走经典裸字放大换色，红字与色块底均克制点缀。
- **产品截图原则（取消 `focusBox`）**：原图完整保留不裁切不打码、不盖自动 `focusBox` 框选与压暗遮罩；统一套干净浏览器外框，重点结论放在下方独立结论条，卡片底线硬锁 `y ≤ 1080px`；不做全屏 HTML 切人物小头。
- **组件策略**：**不再每期现写 HTML 动效**，100% 从 `素材库/Remotion资产库/`（`registry.json`）直接挑现成组件，在 `video_config.json` 中通过 `remotionLayers` 传入 `"theme": "jack_purple"` 与 `"transparentBg": true`（卡片类设 `scale` + `centerY: 755` 锚定在 `y: 430–1080px` 安全区）；真实产品原图沿用 `tpl_jack_fast.html` 干净浏览器框展示（零 `focusBox`）。

## 一键直出命令
即梦分镜按 `mtime` 排序核对口播后重命名为 `01_镜1.mp4` ～ `NN_镜N.mp4` 放入 `02_AI分镜视频/`，在 `04_HTML动效/video_config.json` 中写相对镜号时间，执行：
```bash
python3 "素材库/HTML动效模板/engine/build_video.py" "产出/脚本XX_主题简称"
```
（保留旧版成片加 `--suffix _新版名`。）

## 资产位置
- **Jack 全局 Design Token**：`素材库/HTML动效模板/jack_fast/tokens.css`
- **整片透明包装引擎（字幕/顶栏/真图框）**：`素材库/HTML动效模板/jack_fast/tpl_jack_fast.html`
- **可复用动效资产库（64 个组件）**：`素材库/Remotion资产库/`（`registry.json` 与 `资产库进度台账.md`）
- **可视化全景展板**：`素材库/HTML动效模板/docs/showcase_jack_white_purple.html`
- **公共引擎与音效包**：`素材库/HTML动效模板/engine/`（含 `build_video.py`、`auto_timing.py`、`subtitle_engine.js`、`sfx/`）
