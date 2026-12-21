---
name: remotion-casting
description: 为企业服务口播视频（剪映流 jingpin / 本地流 fast）采用 FredTalk 门禁机制从 Remotion 资产库语义检索选配动效组件，并生成带 cueFrames 口播节点的 video_config.json 编排。触发词：选组件、配动效、加动效、remotionLayers、给分镜配卡。
---

# Remotion 资产库选角与动效编排（FredTalk 门禁架构）

将口播逐字稿/音频时间轴编排为 `04_HTML动效/video_config.json` 中的 `remotionLayers`，由 `素材库/HTML动效模板/engine/build_video.py` 输出：
- **`本地流（profile: "fast"）`**：仅支持 `theme: "jack"`，强制无片头片尾，自动渲染透明 ProRes 4444 `.mov` 并挂载 `sfx_map.json` 音效，一键合成最终 `.mp4`。
- **`剪映流（profile: "jingpin"）`**：支持 `theme: "laochen"` 与 `theme: "jack"`，通过 `--export-jianying` 直出剪映草稿工程（单卡独立带音效 `.mov` + B-roll 轨 + 小窗轨 + 顶层包装轨），**严禁自动合片 `.mp4`**。

---

## 一、 强制选型门禁（严禁拍脑袋盲选 / 严禁退回纯大字页）

给每一段口播配卡时，**必须按以下 4 步执行，跳过任何一步禁止交付 `video_config.json`**：

1. **先写“对象变化”与三要素，不先找编号（防退化成纯文字卡）**
   - 在《脚本与分镜表.md》中为每一段动效镜头写明三列，**禁止两头都只是文字切换**：
     - **谁 → 做什么 → 给谁**（例：`快递员 → 送包裹 → 顾客`，或 `3 项隐形成本 → 逐条叠加 → 总账差额`）
     - **触发词**（直接对齐 `cueWords`，如 `下单`、`寄件`、`送`）
     - **前状态 → 后状态**（如：`包裹停在商家 → 沿箭头飞到顾客手里`；若是纯观点/金句短锤才允许文字卡）
   - 有语义承接的相邻两句，优先让同一个组件借 `endClip` + 多节点 `cueWords` 持续发展，而不是每句硬切一张新卡。
2. **调用语义检索脚本拿 Top-5 候选（不再硬扫全库清单）**
   ```bash
   node "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库/scripts/cast_search.mjs" \
     --query "<口播大白话或动作关键词>" \
     --cue-only \
     --exclude "<本片已用过的编号如 A93,A132>" \
     --limit 5
   ```
   - 分类清单：`01-Explain-Cue`（讲解拆解）、`02-Compare-Cost-Cue`（对比算账）、`03-Data-Charts-Cue`（数据图表）、`04-Devices-UI-Cue`（设备界面）、`05-Transition-Cue`（转场流程）、`06-B-Broll-And-Single`（单对象/B-roll容器/固定件，需放图或单卡时去掉 `--cue-only`）、`07-Stage-TopBottom-Cue`（居中组件上下透明挂件：`A148`/`A152` 放上方、`A153`/`A154` 放下方，可同屏叠在居中卡上）。
3. **强制前 3 名 PK（写清用与不用的理由）**
   - 对脚本返回的 **前 3 名候选组件**，必须逐个核对 `intent` 与 `avoid`（禁用红线），写明“为什么用 / 为什么不用”。
   - 严禁选入情绪走向相反的组件（如纯警示句禁用结尾绿色打勾或正向升涨组件）；同一条视频里同一讲解类组件默认只用一次。
4. **绑定 `cueWords` / `cueFrames` 口播节点与真实文案**
   - 只要选中 `supportsCueFrames: true` 的组件（以 `registry.json` 为准），**优先先跑 `engine/word_timing.py` 生成 `05_音频与字幕/words.json`，并在 `props` 中传 `"cueWords": ["动词1", "动词2", ...]`（同词多次出现可写 `"词#2"`）**，由 `build_video.py` 自动换算成相对帧号 `cueFrames`；无 `words.json` 时再按每句话相对起止秒数（`秒 × 30`）手填 `cueFrames`。实现“嘴里讲到哪个词，画面才弹出哪一条”，严禁让多条内容 1 秒全吐完后定格干等。
   - 组件 Schema 中的所有文案/数据字段必须全部替换为本期真实脚本内容，严禁残留默认占位字。

---

## 二、 布局安全区、B-roll 与音效纪律

1. **构图与安全区**：统一遵循 `经验文档/动效组件与安全区.md`（剪映流布局预设 `full_stage` / `split_left` / `split_right` / `corner_bl` / `corner_br`，`<CameraRig>` 支持 2D 与 2.5D `props.camera` 运镜（含 `tilt_reveal` / `tilt_hold` / `tilt_settle` / `orbit_*` / `pull_back` / `dolly_in` 及 `cue` 绑定关键帧），`hollowMode: true` 的 `badge` 严禁写“剪映替换”字样；`jack` 保持最简透明叠卡）。
2. **B-roll 双模式接入与采购提示**：
   - 输出《脚本与分镜表.md》的「待准备 B-roll 素材表」时，每条必须写清：**去哪里找（推荐渠道如后台录屏/客户实拍/Pexels/爱给网）、找什么核心动作、安全区去壳要求（不要自带浏览器/手机黑框）、画幅比例（全屏 B-roll 优先 9:16 竖屏，小 B-roll 统一用横屏 `A112` 并控制频率）、最小时长、无硬字幕与原声去留**。
   - **按素材到位情况二选一选卡**：
     - **已先给真实图片/视频**：AI 读素材后可填 `imageUrl`/`videoUrl`；**16:9 后台界面/表格等高信息密度全貌截图默认选 `A112`（完整圆角容器）或 `A106`（完整图+右上角角标），严禁盲目放大裁掉侧边栏或用圆镜遮挡关键内容**。仅当需要聚焦局部细节且读图核实过坐标时，才启用 `A104` / `A105`：
       - **先停稳再放大（`cueFrames` 必设）**：`A105` 必须设 `"cueFrames": [30]`～`[45]`（先让全貌停稳 `1.0–1.5s` 再平滑拉近，严禁第 0 秒直接放大）；`A104` 设 `"cueFrames": [24, 75]`（先停 `0.8s` 再扫过目标）。
       - **坐标严禁估算（按公式精确换算）**：读图测出目标中心在原图中的归一化比例 `(rx, ry)`（`0.0–1.0`）：`A104`（框 `936×560`）填 `startX/endX = round(rx * 936)`、`startY/endY = round(ry * 560)`；`A105`（中心缩放 `936×580`）填 `panX = round((0.5 - rx) * 936)`、`panY = round((0.5 - ry) * 580)`。
     - **先走纯绿占位进剪映再换（图片未到位）**：严禁盲选 `A104` / `A105`，改选 **`A106`、`A111`、`A112`**（圆角横屏卡，配 `hollowMode: true` 与 `brollTracks` 纯绿占位，可按需同屏叠加 `07-Stage-TopBottom-Cue` 的 `A148`/`A152` 上挂件和 `A153`/`A154` 下挂件，小窗时段 `align` 避让小窗一侧）。
     - **转折重锤与法规证据**：重点转折/金句可穿插 **`A149-VGImpactHeadline`**（1.5–2.5s 全屏大字冲击，可透明叠压暗实拍）、法规/条款原文拆解优先 **`A151-VGDocHighlightZoom`**。
   - **防命令行参数超限（`Argument list too long`）**：放进 `remotionLayers` 的高分辨率 PNG 原图须先转成 `1280px` 宽 `q=90` 的 `_card.jpg` 副本再填入 `imageUrl`。
   - **带小窗时段严禁裸图叠全屏真人 + 穿插真人呼吸位**：切出 `PipSpeaker` 小窗的时段，截图必须装进 `transparentBg: false` 全屏实底组件（不可用裸 `brollTracks` 挡住底层半截真人）；长串组件演示时，每 `3–4` 镜必须穿插一次 `1.5s+` 无图片的真人全屏画面。
3. **整期质感底线（借鉴 FredTalk 实战复盘）**：
   - **高亮停留**：局部强调/高光至少停稳 1.5s，跟随本句口播结束再退。
   - **全片音效限量**：高辨识度跳跃音效（叮、提示、滚动、收线）每期各限量 1–2 次，其余降级用轻刷/弹出/点击。
   - **禁全屏溶解淡出**：段尾不搞整页半透明发灰溶解，直接硬切或停稳。

---

## 三、 资产库维护命令

- 检索组件：
  ```bash
  node "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库/scripts/cast_search.mjs" --query "关键词" --limit 5
  ```
- 查看单组件详情：
  ```bash
  node "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库/scripts/cast_search.mjs" --id A93
  ```
- 校验代码与色值门禁（改组件后必跑）：
  ```bash
  cd "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库" && npm run typecheck && npm run lint:colors
  ```
