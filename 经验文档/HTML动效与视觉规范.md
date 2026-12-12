# 视觉动效与安全区规范

> **什么时候读**：选配 Remotion 资产库组件、调整两套全局 Design Token（精品流 `style_H` / `jack快速`）、扩充公共字幕动画库、规划零遮挡安全区，或导出透明 `.mov`/`.mp4` 时，必读本篇。

## 画布尺寸与零遮挡安全区铁律（两条工作流完全统一）

### 1. 9:16 竖屏（`1080 × 1920 px`，`30fps`）
| 区域 | 纵坐标硬锁 | 左右留边 | 说明 |
| :--- | :--- | :--- | :--- |
| **平台顶部避让** | `0 – 165 px` | — | 状态栏与搜索栏 |
| **全局常驻两行顶栏** | **`165 – 390 px`** | `≥ 72 px` | 两条流统一采用单帧透明 `.png` 常驻顶栏（各自皮肤） |
| **卡片 / 截图 / 数据组件区** | **`430 – 1080 px`** | `≥ 72 px` | **所有卡片与截图外框底线硬锁 `y ≤ 1080px`**，严禁下探进字幕区 |
| **强制呼吸空白** | `1080 – 1170 px` | — | 硬留 `90 px` 空白，彻底杜绝卡片与字幕重叠 |
| **动态花字字幕黄金区** | **`1170 – 1530 px`** | `≥ 72 px` | 公共 `SubtitleEngine` 渲染，避开平台底部 360px 文案栏与右侧 130px 图标栏 |
| **右上角人物圆框（仅精品流按需）** | `top: 410px, right: 54px` | `248×248px` | 仅精品流全屏 HTML 按需预留位置供人工手动放人物小头；Jack 快速不做 |

### 2. 16:9 横屏预留（`1920 × 1080 px`）
- 右上角人物圆框按需预留 `right: 48px, top: 48px`（`360×240px`），正文居左或居中偏下排布。

## 两套独立全局 Design Token 与组件复用原则

### 1. 风格定调铁律
- **先出单屏静态风格画廊横向挑定，再固化进 `tokens.css`**，绝不先写一整套动效 HTML 再返工。
- **两套独立全局 Design Token**：
  - **精品流**：`素材库/HTML动效模板/style_H/tokens.css`
  - **`jack快速`**：`素材库/HTML动效模板/jack_fast/tokens.css`
- **视觉通用硬红线（两套风格均须遵守）**：
  - 严禁厚重圆角黑盒子字幕底板、卡片左粗竖条（`border-left`）与顶粗横条（`border-top`）、半透明玻璃卡、卡片渐变底色、夸张大圆角（`>16px`）、廉价彩虹渐变标签、小圆点 `·` 拼接短语、多余装饰细分割线、打勾 `✓` 列表卡；
  - 画面压暗、暗角、缩放特写、黑底圆脸、右上角圆框 PiP 一律交给统一引擎 `engine/build_video.py` 的 FFmpeg 滤镜处理，HTML 不强铺黑幕底。

### 2. 组件「资产库直选复用，不再每期现写」铁律
- **彻底从现有资产库挑现成组件**：日常视频组件 **100% 从 `素材库/Remotion资产库/`（索引 `registry.json`，当前共 64 个已审定组件）直接挑选并修改文案/数据/主题参数复用**，不再每期现写一次性的 HTML 动效卡片；
- **多皮肤与全透明直出（两头通吃铁律）**：Remotion 资产库内置三套皮肤 Token（`editorial_gold` / `jack_purple` / `apple_dark`），且 **除全屏扫屏转场（`A39`）外，全库 63 个组件及后续新增组件一律默认 `transparentBg: true`**——卡片/手机/图表本体不透明、外围 `1080×1920` 画布默认全透明，**既能直接叠在真人/B-roll 上，也能直接放到全屏 HTML 背景页上**（卡片外悬空大字统一用 `#FFFFFF`/`#F8FAFC` 配投影，严禁随 `t.ink` 变黑）。通过 `engine/build_video.py` 的 `remotionLayers` 自动渲染 ProRes 4444 透明 `.mov` 并缩放锚定进 `y: 430–1080px` 安全区（`centerY: 755`）；
- **固定基础包装件保留**：仅精品流开场封面（`style_H/intro_cover.html`）、A3 片尾（`style_H/outro_discuss.html`）、通用常驻顶栏（`tpl_top_title.html`）、公共字幕引擎（`engine/subtitle_engine.js`），以及 `jack快速` 干净浏览器真图框（`jack_fast/tpl_jack_fast.html` 中的 `I1/I2/I3`）继续保留复用。

## 公共动态字幕动画库（`engine/subtitle_engine.js` · 持续扩充）

精品流与 `jack快速` 共用同一套字幕动画与排版节奏（**顶对齐固定锚点，出现第二行绝不把第一行往上挤**），颜色、字体、描边、阴影与默认关键词样式由各自 `tokens.css` 的 `--sub-*` 变量独立控制。
- **已有节奏模式（`SubtitleEngine.registerMode`）**：`flash_relay`、`stack_clear`、`staggered`、`kinetic_pop`、`tag_burst`、`clean_anchor`、`counter_punch`（上下巨型数字冲击）、`type_reveal`（逐字快切）、`word_cascade`（逐词咬字弹入）、`char_wave`（逐字波浪轻跃）。
- **已有整行入场动画（`SubtitleEngine.registerAnim`）**：`pop`、`slam`、`wipe`、`flip`、`blur_in`、`rise`、`stamp_drop`（印章干脆重落）、`tracking_snap`（字距收拢聚焦）、`bounce_drop`（顶降轻弹落位）。
- **已有关键词动画（`SubtitleEngine.registerKwAnim`）**：`marker`（荧光划线）、`kw_slam`（延迟二次重击）、`box_highlight`（实色高光块，全片最多 1–2 次）、`wave_underline_svg`（SVG 手绘弧线笔触）、`kinetic_shadow_layer`（多层立体错位叠影）。
- **交互预览页**：`素材库/HTML动效模板/docs/showcase_subtitles.html`（实时循环播放，可切换两套皮肤）。

## 渲染命令与实测避坑
- **HTML 固定件与字幕渲染**：使用 `素材库/HTML动效模板/render_html_video.py`（Playwright + FFmpeg 逐帧渲染，0 掉帧）：
```bash
# 全透明 ProRes 4444 .mov（纯无声，统一引擎自动叠加）
python3 素材库/HTML动效模板/render_html_video.py <模板.html> <输出.mov> --config <配置.json> --duration 4.0 --fps 30 --transparent
```
- **Remotion 资产库单组件预览与合片**：`http://localhost:3300`（`素材库/Remotion资产库/`），合片时在 `04_HTML动效/video_config*.json` 中配置 `remotionLayers`（支持 `clip`/`start`/`end`/`scale`/`centerY`/`z`），由 `engine/build_video.py` 自动打包、渲染 ProRes 4444 透明 `.mov` 并缓存进 `_remotion_cache/`。
- **常驻暗纱零闪烁**：顶部 `680–700px` / 底部 `800px` 四段平滑渐变暗纱全片常驻，严禁按帧开关 `opacity`；
- **英文短片字体栈**：英文无衬线字体（`'Avenir Next', 'Helvetica Neue', Arial`）排在中文字体前，防止英文被细圆体接管；
- **稳定阅读期**：核心元素入场到位后留出 `0.8–1.0s` 稳定阅读期，不做无意义无限循环动画。
