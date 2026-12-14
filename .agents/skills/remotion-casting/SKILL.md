---
name: remotion-casting
description: 为企业服务口播视频（精品流 jingpin / jack快速）从 Remotion 资产库精准选配动效组件并生成 video_config.json 的 remotionLayers 编排。触发词：选组件、配动效、加动效、remotionLayers、给分镜配卡。
---

# Remotion 资产库选角与动效编排（对齐 Overlay Studio 体系）

把分镜脚本 / 口播文案自动编排为 `04_HTML动效/video_config.json` 中的 `remotionLayers`，由 `素材库/HTML动效模板/engine/build_video.py` 按工作流输出：
- **`jack快速`（`profile: "jack"`）**：自动渲染透明 ProRes 4444 `.mov` 并挂载 `sfx_map.json` 音效，一键合成最终 `.mp4`。
- **精品流（`profile: "jingpin"`）**：通过 `--export-jianying` 导出已内嵌 `sfx_map.json` 音效的独立 `.mov`（透明叠层或 `transparentBg: false` 全屏小头版）+ `--premultiply` 字幕 `.mov` 供剪映手动精剪，**严禁自动合片 `.mp4`**。

## 选角硬规程（禁止只按关键词瞎抓）
1. **先定意图再选卡**：先给每镜标注「叙事意图·情绪走向」（如：纯警示 / 问题→解决 / 算账震慑 / 二元对比 / 步骤推进 / 实图特写 / 收尾CTA），核对下表 **「不适用」** 列，严禁选入情绪走向相反的组件（如纯警示句禁用结尾带绿色打勾成功卡的 `A28`）。
2. **自由构图让位、多组件堆叠与硬切（禁止全片单调居中）**：
   - **`jack快速`**：保持最简透明叠卡，每卡留足 `0.8–1.0s` 阅读停顿；需要连续切换 2 张卡时，固定走**版式 A（跨镜交替）**（同一 `"scene"` + `"endClip"` 跨 2 镜接力，前卡 `2.5s+` → 后卡 `3.0s+`）。
   - **精品流 / 极简 3 布局与硬切**：
     - **组件排版硬规程**：统一使用 `动效组件与安全区.md` 定义的 3 套 `layout` 预设（引擎自动去透明边距对齐，**不做双卡上下堆叠、不得覆盖顶栏与字幕**）：高信息密度组件用 `full_top` 全宽铺满上半区（小窗位置由剪映自定）；覆盖全屏数字人时交替使用 `corner_bl`（左下·字幕上方）与 `corner_br`（右下·字幕上方，`transparentBg: true`）；
     - **纯 B-roll 时段原则**：使用 `03_外部B-roll素材/` 的图片/视频时，**只需 B-roll + 数字人 + 字幕，不叠加额外的 HTML 组件**；
     - **纯硬切 & 分镜开头切真人**：引擎默认裁掉末 11 帧淡出实现干脆硬切；切回全屏数字人时尽量对齐分镜严格开头，用组件或 B-roll 盖住即梦首尾帧跳变。
3. **必填可改字段**：只要下表「可改字段」列出了文案或数据字段，编排 `video_config.json` 时**必须全部替换成本期脚本对应文案/数据**，严禁只传 `theme` 与 `transparentBg` 导致画面出现组件默认占位字（`build_video.py` 会主动报警）。
4. **安全区与缩放取值**：动效缩放 `scale`、垂直锚点 `centerY`、两套皮肤（`jingpin` / `jack`）与防遮挡规则，统一见 `经验文档/动效组件与安全区.md`。
5. **卡片库变更自动同步**：每当 `素材库/Remotion资产库/registry.json` 入库或退库组件，执行：
  ```bash
  node "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库/scripts/sync_skill_cards.mjs"
  ```
  下方 `<!-- CARDS:AUTO-BEGIN -->
> 共 **99** 个正式入库组件（均支持 `theme`：`jingpin` / `jack` 与 `transparentBg`）。

| id | 用途 | 叙事意图·禁用红线 | 可改字段 |
| :--- | :--- | :--- | :--- |
| `A01-MagicIPhoneShowcase` | 真机 iPhone 3D 悬浮对话展示 | 对话还原·由疑转明（真机聊出关键痛点）；**禁用**：纯数据对比、不涉及双人沟通时不用 | `contactName`、`contactStatus`、`messages[{from,text}]`、`caption` |
| `A03-MagicMarqueeWall` | 3D 倾斜双行案例/好评滚屏墙 | 口碑铺量·信任背书（双行案例/评价滚动）；**禁用**：单点算账、单一政策条款讲解时不用 | `eyebrow`、`heading`、`row1[{title,tag,stat}]`、`row2[{title,tag,stat}]` |
| `A04-MagicLensMagnifier` | 光学放大镜局部聚焦界面 | 局部聚焦·放大查错（放大镜扫出隐藏问题）；**禁用**：无局部细节可指、纯宏观口号时不用 | `url`、`heading`、`rows[{buyer,containers,contact,highlight}]` |
| `A06-MagicScrollVelocityBanner` | 三层高速错向飞驰标语带 | 高频铺垫·痛点轰炸（三层标语错向飞驰）；**禁用**：需要安静阅读长句或具体数字表格时不用 | `lineTop`、`lineMid`、`lineBot` |
| `A07-MagicTweetCardProof` | 海外社媒/推特买家证言卡 | 海外背书·真实证言（社媒卡片呈现买家反馈）；**禁用**：纯国内财税/社保政策、无海外社媒语境时不用 | `author`、`handle`、`content`、`likes` |
| `A11-MagicHeroVideoDialog` | 景深视频播放弹窗 | 演示切片·系统实景（弹窗式播放产品/现场）；**禁用**：无产品演示或操作切片语境时不用 | `title`、`durationBadge` |
| `A13-MagicPointerClickGuide` | 【纯透明】仿真鼠标飞入点击引导 | 操作引导·动作聚焦（仿真鼠标飞入点击）；**禁用**：纯理念陈述、无界面点击动作时不用 | `btnText`、`doneText` |
| `A14-MagicPulsatingCTARing` | 【纯透明】强脉冲波纹呼吸 CTA 按钮 | 收尾召唤·行动触发（强脉冲按钮引导互动）；**禁用**：视频前中段正文讲痛点/步骤时禁用（只放结尾） | `ctaText`、`sub` |
| `A15-AAStackedDataDeck` | 三态叠放数据卡组 | 多维递进·层层揭晓（3张数据卡依次压入）；**禁用**：只有一个孤立数字、无法拆成3组指标时不用 | `eyebrow`、`headline`、`cards[{tag,title,metric,unit,desc,barPct}]` |
| `A18-AACoverflow3DStage` | 3D Coverflow 卡片剧场轮播 | 多案轮播·场景横扫（3D舞台逐个展示案例）；**禁用**：单案例深挖、讲单一法规条款时不用 | `eyebrow`、`cards[{step,title,subtitle,highlight}]` |
| `A20-AAModeSwitchCardMorph` | 双模式胶囊切换+3D翻转重组 | 模式切换·旧换新（双态开关翻转对比）；**禁用**：不涉及前后两种模式切换时不用 | `modeALabel`、`modeBLabel`、`modeAItems`、`modeBItems` |
| `A21-AASwissNestedLayers` | 瑞士三层同心嵌套架构剖视 | 层级拆解·由外及内（三层同心嵌套剖视）；**禁用**：讲单步操作或纯报警痛点时不用 | `kicker`、`title`、`layers[{code,name,desc}]` |
| `A23-AANewspaperHeadlineSlam` | 复古报纸头版旋转砸入+印章 | 重磅警示·权威拍板（头版旋转砸入+印章，无绿色成功反转）；**禁用**：讲轻松流程步骤或软件功能点击时不用 | `masthead`、`issue`、`headline`、`statValue`、`statCaption`、`stampText` |
| `A24-AAEvidenceCorkboard` | 审讯室软木板红线证据链 | 因果追凶·线索串联（软木板红线连出隐藏原因）；**禁用**：讲正向好消息或简单123步骤时不用 | `caseTitle`、`clues[{code,title,detail}]` |
| `A25-AAPhoneLockNotifications` | 3D倾斜真机锁屏连环通知 | 连续反馈·商机涌入（锁屏连环弹出通知）；**禁用**：讲静态政策文件或反面警告时不用 | `timeText`、`dateText`、`notifications[{app,title,body,time}]` |
| `A26-AAPhoneChatStampDrama` | 真机对话气泡+签单盖章微震 | 沟通定音·合规落槌（对话后盖章确认）；**禁用**：纯报错警示不签单时禁用 | `contactName`、`messages[{fromSelf,text}]`、`stampLabel` |
| `A27-AAPhoneLandscapeDash` | 真机3D横屏旋转实时仪表盘 | 全貌看板·实时监控（横屏真机展示经营仪表盘）；**禁用**：讲单一细节数字或纸质合规单据时不用 | `dashTitle`、`bars`、`metricBig`、`metricSub` |
| `A28-AASystemAlertCascade` | 连环报错弹窗→一键清零修复 | 问题→解决·先破后立（3连报错弹窗后清零打勾）；**禁用**：纯警示不反转的句子禁用（结尾带打勾成功卡） | `alerts[{code,title,msg}]`、`resolvedTitle`、`resolvedDesc` |
| `A29-AAPacketLayerExplode` | 3D等距四层服务封装爆裂展开 | 全包拆解·立体展开（3D等距4层服务包弹开）；**禁用**：讲单点痛点或警告罚款时不用 | `kicker`、`title`、`layers[{code,name,meta}]` |
| `A30-AAScholarNotebookCard` | 学霸横线笔记本+荧光笔/便利贴 | 干货划重点·避坑笔记（横线本+荧光笔+便利贴）；**禁用**：讲高冲击金融暴雷数字或软件实时界面时不用 | `chapterTag`、`title`、`notes`、`stickyNote` |
| `A33-RBBounceCards` | 扇形弹性弹开卡片组 | 多点并列·轻快展开（3张卡片扇形弹开）；**禁用**：讲严重违法后果或沉重滞纳金时不用 | `heading`、`cards[{tag,title}]` |
| `A35-AAReceiptCostBreakdown` | 热敏小票逐行打印隐形成本账单 | 算账震慑·隐形叠加（小票逐行打出明细→砸出总账）；**禁用**：纯正向增长收益或步骤教程时禁用 | `storeName`、`items[{label,cost}]`、`totalLabel`、`totalValue` |
| `A37-AADocumentaryStatBar` | 90秒数据纪录片横条竞速 | 横向竞速·差距拉大（纪录片级横条数据推进）；**禁用**：无横向对比数据、纯定性说理时不用 | `kicker`、`title`、`bars[{label,val,display,winner}]` |
| `A39-RBStaggeredMenu` | 【全屏幕布】斜切色块幕布全屏大纲 | 全屏转场·大纲切篇（斜切色块幕布铺满整屏）；**禁用**：需要露真人表情或叠在截图上时禁用（会遮全屏） | `items` |
| `A41-AAMultiScreenFlow` | 多屏幕斜切瀑布流数字化交付界面 | 数字化交付·界面矩阵（多屏斜切瀑布流展示）；**禁用**：聚焦单一一张截图细节时不用 | `title`、`screens[{tag,title,stat}]` |
| `A42-RBFerrofluidCore` | 【纯透明】磁流体黑科技脉动核心 | 纯透明概念·核心引擎（磁流体脉动象征驱动力）；**禁用**：需要精确数值、条款或具体截图时不用 | `coreNum`、`label` |
| `A43-AAParallaxWindowStack` | 3层3D视差产品窗口错位浮起 | 系统协同·视差叠起（3层窗口错位浮起）；**禁用**：讲单一痛点或纯线下单据时不用 | `eyebrow`、`windows[{app,title,metric,delta}]` |
| `A44-AAPromptToOutputCard` | 需求输入→生成定制交付蓝图 | 输入→产出·方案定制（输条件生成交付蓝图）；**禁用**：讲违规惩罚或负面警告时不用 | `promptText`、`outputs` |
| `A45-AAInvoicePaymentPaid` | 高定对公电子发票已入公户 | 对公结算·合规立信（电子专票已入公户）；**禁用**：讲偷漏税或私账风险反面例子时不用 | `invoiceNo`、`client`、`amount`、`statusLabel` |
| `A46-AAChecklistComparePro` | 专业版资质对比矩阵 | 二元对比·错对分明（左右矩阵对照红叉与通过）；**禁用**：讲单一线性步骤或单一数据时不用 | `title`、`rows[{dim,solo,corp}]` |
| `A47-AASecurityShieldCheck` | 四重企业合规安全盾 | 合规兜底·防线守护（四重安全盾依次点亮）；**禁用**：讲进攻获客爆发或纯报错警告时不用 | `title`、`checks` |
| `A49-RBCallChip` | 【纯透明】大客户来电悬浮芯片 | 纯透明轻提示·即时来电（悬浮来电/消息胶囊）；**禁用**：需要大面积卡片讲清复杂逻辑时不用 | `caller`、`status` |
| `A50-RBLatticeLoader` | 【纯透明】点阵晶格科技加载核心 | 纯透明科技·扫描核验（点阵晶格扫描动效）；**禁用**：需要文字大字标题承载信息时不用 | `label` |
| `A51-AABankWireTransferCard` | 对公银行大额转账回单+红章 | 大额回款·公户实证（银行转账回单+红章）；**禁用**：讲亏损、罚款或负向痛点时不用 | `bankName`、`payer`、`payee`、`amount`、`stampText` |
| `A52-AAIsometricStackCards` | 等距3D悬浮能力叠层 | 能力叠层·立体沉淀（等距3D多层能力浮起）；**禁用**：讲单一数字或单一页面操作时不用 | `title`、`layers` |
| `A53-AAPerspectiveCardFan` | 3D透视扇形产品界面展开 | 产品展开·多端呈现（3D透视扇形产品卡）；**禁用**：讲严肃合规警告或算账时不用 | `title`、`cards[{tag,name}]` |
| `A54-AAKnowledgeGraphCluster` | 三核企业知识图谱聚类 | 三核联动·关系图谱（商业/企业/合规三核聚类）；**禁用**：讲线性123步骤或纯数据图表时不用 | `title`、`hubs` |
| `A56-AAEditorialPullQuoteGrid` | 华尔街日报级非对称排版 | 金句定调·杂志排版（非对称网格大字金句）；**禁用**：需要展示具体数字、截图或步骤清单时不用 | `bigNumber`、`headline`、`source` |
| `A57-AAPatentCertShowcase` | 核心壁垒认证证书 | 资质壁垒·权威认证（高定证书展示）；**禁用**：讲负面踩坑或未过审痛点时不用 | `certTitle`、`pillars` |
| `A60-GSEditorialAuditStamp` | 审计报告单+手绘勾画+红章重砸 | 核查盖章·结果落槌（报告单勾选+印章重砸）；**禁用**：纯报错崩溃不涉及核查结论时不用 | `title`、`items`、`stampWord` |
| `A61-GSMagnifyChartPeak` | 折线绘制+取景框锁定峰值数据卡 | 峰值锁定·趋势突破（折线绘制+放大镜定格峰值）；**禁用**：讲下降趋势或亏损账单时不用 | `title`、`peakVal` |
| `A62-AAMindMapBranchGrow` | 思维导图贝塞尔分枝生长 | 业务延展·结构生长（贝塞尔分枝逐级长出）；**禁用**：讲单一痛点或合规警告时不用 | `root`、`branches` |
| `A65-GSFloatSparklineRibbon` | 【纯透明】纯透明悬浮折线峰值标注（无底板） | 纯透明曲线·轻量点睛（无底板悬浮折线峰值）；**禁用**：需要多行文字解释背景时不用 | `peakLabel` |
| `A69-GLCardDealFan` | 荷官发牌三卡扇形甩出 | 牌面摊开·方案亮底（荷官发牌3卡扇形甩出）；**禁用**：讲单一警告或沉重合规惩罚时不用 | `title`、`cards[{code,name,desc}]` |
| `A70-GLAccordionFoldReveal` | 手风琴三折弹性展开 | 三折揭秘·逐层展开（手风琴3折弹开重点）；**禁用**：需要高密度表格或真实截图时不用 | `title`、`panels[{label,val,sub}]` |
| `A72-GLComicPanelsGrid` | 杂志分镜三格连续揭晓 | 三格叙事·场景递进（杂志3格连续揭晓）；**禁用**：讲单一数字或单一证件时不用 | `panels[{tag,title}]` |
| `A74-GLDeviceMacBookPro` | MacBook Pro开盖演示台（支持imageUrl） | 后台实景·桌面开盖（MacBook展示产品截图/KPI）；**禁用**：纯手机端聊天场景或纸质单据时不用 | `url`、`title`、`metric`、`imageUrl` |
| `A75-GLDeviceProDisplayXDR` | Pro Display XDR高定大屏看板（支持imageUrl） | 大屏驾驶舱·经营总览（Pro Display展示高清图/KPI）；**禁用**：讲个人痛点情绪或手机微操作时不用 | `headline`、`kpis[{k,v}]`、`imageUrl` |
| `A76-GLDeviceIPhone14Pro` | iPhone 14 Pro灵动岛真机展示（支持imageUrl） | 手机实景·验号直聊（iPhone 14 Pro展示截图/状态）；**禁用**：纯电脑后台大表场景时不用 | `appTitle`、`status`、`detail`、`imageUrl` |
| `A77-GLDeviceEcosystemTrio` | 桌面+平板+手机三端全家桶同框 | 三端全闭环·数字基建（桌面+平板+手机同框）；**禁用**：只讲单一软件界面细节时不用 | `title`、`centerMetric` |
| `A80-GLOglHelixChain` | 商业合规双螺旋上升链 | 双轮驱动·互为支撑（双螺旋左右配对上升）；**禁用**：讲单边痛点或报错惩罚时不用 | `title`、`pairs[{left,right}]` |
| `A81-GLOglFlowmapRibbon` | 丝绸流光里程碑飘带 | 跃迁路径·阶段里程碑（流光飘带串起3个节点）；**禁用**：讲静态对比或亏损算账时不用 | `title`、`nodes` |
| `A84-GLPolaroidSnapshot` | 拍立得白边相纸闪光定格 | 现场定格·战绩抓拍（拍立得相纸闪光弹出）；**禁用**：讲抽象财务公式或法规条文时不用 | `stat`、`caption`、`handNote` |
| `A85-GLLaptopPhonePair` | 笔电与手机跨端协同双机展示 | PC+手机双端协同（笔电与手机同框同步）；**禁用**：讲单一端细节或负面痛点时不用 | `title`、`desktopStat`、`mobileStat` |
| `A86-GLNotificationStackPhone` | iPhone锁屏自动化通知消息堆叠 | 自动化推送·消息堆叠（手机锁屏连续弹单）；**禁用**：讲负面报错或警告罚款时不用 | `title`、`notif1`、`notif2`、`notif3` |
| `A88-GLOglShadowPillarStage` | 3D立体投影三大支柱柱状舞台 | 三大支柱·稳固结构（3根投影柱台稳稳立住）；**禁用**：讲时间先后步骤或局部细节时不用 | `title`、`pillars[{label,val}]` |
| `A90-GLOglSceneGraphTree` | 主体股权与业务树状架构图 | 股权/组织树状架构（多节点树形关系展开）；**禁用**：讲单句痛点或数据柱图时不用 | `title`、`rootNode`、`children` |
| `A93-DUTimelineDelivery` | 从个体手艺到公司运转中轴交错时间轴 | 长周期规划·时间轴（中轴交错展开4阶段节点）；**禁用**：只讲当下单一痛点不讲周期时不用 | `eyebrow`、`title`、`nodes[{day,title,sub}]` |
| `A94-DUBreadcrumbsPath` | 企业合规档案层级面包屑路径 | 步骤递进·层层筛锁（面包屑4步路径逐一亮起）；**禁用**：讲两方对立或纯算账时不用 | `eyebrow`、`title`、`crumbs`、`statusNote` |
| `A95-DUNavbarCommandHeader` | 全包服务中枢命令导航栏自动检索 | 精准检索·系统筛选（顶部搜索栏自动输入出结果）；**禁用**：讲情绪金句或政策处罚时不用 | `eyebrow`、`title`、`brand`、`query`、`resultsLabel`、`results[{title,dept}]` |
| `A98-DUListDeliverables` | 首月核心实体交付物清单列表 | 交付清单·逐项验收（实体交付物列表依次打出）；**禁用**：讲单一痛点警告或动态趋势曲线时不用 | `eyebrow`、`title`、`items[{idx,title,owner,status}]` |
| `A99-DUChatConsultFlow` | 手艺人老板与全包顾问双边对话流 | 问答拆解·一针见血（顾问与老板双边对话流）；**禁用**：纯单向政策宣讲、无问答场景时不用 | `eyebrow`、`title`、`messages[{side,role,text}]` |
| `A100-TMChatHeadsChain` | 五步企业化节点弹性链式联动 | 节点接力·全链路动（5个圆节点弹性链式亮起）；**禁用**：讲二元对立或单一数字时不用 | `eyebrow`、`title`、`nodes` |
| `A101-TMElasticBarComparison` | 个人作坊与企业化全包弹性柱状对比 | 高低对比·弹性拉差（作坊 vs 全包双柱弹性对比）；**禁用**：超过2组以上多维数据时改用A108 | `eyebrow`、`title` |
| `A102-PXLottieGearInterlock` | 【纯透明】商业化/企业化/合规化三齿轮精密咬合引擎 | 纯透明协同·齿轮咬合（三齿轮咬合象征体系联动）；**禁用**：需要具体数字或大段文字清单时不用 | `title`、`gearLabels` |
| `A103-OVGrowthBars` | 前后两柱涨幅对比+贴纸+右侧要点列 | 前后涨幅+要点列（两柱拉差+贴纸+右侧结论）；**禁用**：讲负向罚款或纯警告时不用 | `title`、`aLabel`、`aVal`、`bLabel`、`bVal`、`unit`、`sticker`、`points` |
| `A104-VGImageLoupeZoom` | 真图圆形放大镜追踪（带自定义标题与放大倍率） | 实图扫查·局部放大（圆形放大镜扫过真图细节）；**禁用**：没有真实截图 `imageUrl` 时不用 | `imageUrl`、`label`、`badge`、`zoomScale` |
| `A105-VGImageCropZoomIn` | 真图矩形局部拉近特写（带标签与焦点坐标） | 实图特写·直推焦点（矩形真图猛拉近局部特写）；**禁用**：没有真实截图 `imageUrl` 时不用 | `imageUrl`、`tag`、`targetScale`、`panX`、`panY` |
| `A106-VGImageStatBadge` | 真图配右上角弹跳数据角标 | 实图配数·数据点睛（宽幅真图+右上角弹出大数字）；**禁用**：没有真实截图 `imageUrl` 时不用 | `imageUrl`、`statNum`、`statSub` |
| `A107-VGNivoFunnelConvert` | 客户转化四层漏斗模型（全字段可配） | 转化漏斗·层层筛选（4层宽度递减漏斗展开）；**禁用**：无漏斗递减转化概念时不用 | `title`、`badge`、`stages[{label,widthRatio}]` |
| `A108-VGNivoGroupedBar` | 季度人效分组对比柱图（双图例+数据数组可配） | 多期双柱·横向对照（4组双柱对比两套口径）；**禁用**：只有单组1对1对比时改用A101/A103 | `title`、`badge`、`legendA`、`legendB`、`data[{label,a,b}]` |
| `A109-VGNivoDivergingBar` | 正负收益双向蝴蝶对比柱图（全指标可配） | 正负双向·损益拉扯（左右蝴蝶柱对比痛点与收益）；**禁用**：无正反对比或两方对照时不用 | `title`、`badge`、`negLabel`、`posLabel`、`rows[{label,neg,pos}]` |
| `A110-VGPyramidLayers` | 【纯透明】企业三层金字塔结构（合规底盘/SOP/品牌可配） | 纯透明分层·地基到顶（三层金字塔自下而上立起）；**禁用**：需要大段文字表格时不用 | `baseLayer`、`midLayer`、`topLayer` |
| `A111-VGBrollFullscreenDim` | 全屏B-roll压暗容器（供上层透明图表覆盖） | 全屏压暗底板（供上层透明图表/文字叠加）；**禁用**：无上层叠字/图表、仅需纯看实拍画面时不用 | `videoUrl`、`imageUrl`、`dimOpacity`、`zoomEnd`、`cornerTag` |
| `A112-VGBrollRoundedCard` | 圆角悬浮B-roll媒体卡（支持videoUrl/imageUrl） | 圆角媒体卡（优雅嵌入单段实拍视频或大图）；**禁用**：需对比两套画面时改用A113 | `videoUrl`、`imageUrl`、`badge`、`caption`、`height` |
| `A113-VGBrollSplitCompare` | 双画面B-roll分屏对比（改造前vs改造后） | 双屏实景对比（改造前vs改造后/错误vs正确）；**禁用**：仅有单组素材或纯数字图表时不用 | `leftVideoUrl`、`leftImageUrl`、`rightVideoUrl`、`rightImageUrl`、`leftLabel`、`rightLabel`、`layout` |
| `A114-VGBrollMultiCutGrid` | 多镜头B-roll节拍轮播切换框 | 多镜头节拍快切（连续展示多个场景或产品切片）；**禁用**：需要长时间看清单一静态画面细节时不用 | `title`、`mediaUrls`、`labels`、`framesPerCut` |
| `A115-VGBrollFilmstripScroll` | 横向胶片式B-roll连续切片展示带 | 胶片滚动切片带（连续呈现流程案例或历史瞬间）；**禁用**：只有1-2张图、无连续感时不用 | `title`、`items[{imageUrl,label}]` |
| `A116-VGBrollFocusWindow` | 带取景框与参数的实拍视频特写窗 | 取景框实拍特写（带参数角标突出关键画面）；**禁用**：纯抽象概念或无实拍素材时不用 | `videoUrl`、`imageUrl`、`recLabel`、`metricTag`、`caption` |
| `A117-VGCeilingDualCurve` | 单干vs系统双曲线+天花板警示卡 | 双曲线天花板对比（单干遇瓶颈 vs 系统持续放大）；**禁用**：不涉及长期增长与瓶颈对比时不用 | `title`、`ceilingLabel`、`soloLabel`、`sysLabel`、`alertText` |
| `A118-VGNonlinearCostCurve3D` | 3D透视非线性飙升成本双曲线+放大卡 | 非线性成本飙升（3D双曲线放大隐性代价暴涨）；**禁用**：讲正向收益增长或平缓趋势时不用 | `title`、`calloutNum`、`calloutDesc` |
| `A120-VGRankRaceBars` | 多主体横向条形排名赛跑对比 | 多主体横向排行（条形赛跑拉开梯队差距）；**禁用**：只有2组对比时改用A101/A103 | `title`、`bars[{label,value,display}]` |
| `A121-VGValueSplitBar100` | 百元/百分比价值拆解动态横条 | 100%结构横条拆解（直观切分成本/价值占比）；**禁用**：非占比类、无总额拆分概念时不用 | `title`、`segments[{label,pct}]` |
| `A122-VGAreaTrendPulse` | 发光面积渐变趋势折线+峰值脉冲锚点 | 趋势折线+峰值脉冲（强调上升曲线与拐点突破）；**禁用**：讲下降亏损或静态占比时不用 | `title`、`peakLabel` |
| `A124-VGPriceSlashTransform` | 旧数字划掉缩放变为新数字 | 旧数划掉换新数（降本/涨价/提效的直接数值反转）；**禁用**：不涉及前后数值替换时不用 | `title`、`oldValue`、`newValue`、`note` |
| `A126-VGEntityRelationWeb` | 中心主体向外辐射连线关系网图谱 | 中心辐射关系网（展现核心主体对外链接多方资源）；**禁用**：讲线性123时间步骤时不用 | `centerLabel`、`nodes` |
| `A128-VGPipelineStepBar` | 5节点全自动流水线进度条 | 5节点流水线进度条（展示标准化自动推进流程）；**禁用**：节点少于3个或非串联流程时不用 | `title`、`steps` |
| `A130-ProChinaRouteMap` | 中国跨区业务流向飞线图（总部辐射多城） | 跨区辐射·全国联动（总部向多城发射飞线与节点统计）；**禁用**：纯单城本地业务、不涉及跨省市流向或异地主体时不用 | `title`、`badge`、`hubCity`、`hubTag`、`routes[{to,label,value}]`、`summaryMetrics[{label,value}]` |
| `A131-ProChinaRegionalHeat` | 中国七大区热力地图+重点城市Top4排行榜 | 区域分布·热度排行（全国七大区热力+Top4城市进度榜）；**禁用**：不涉及区域/省市对比或只有单一城市数据时不用 | `title`、`badge`、`regions[{name,intensity,metric}]`、`topCities[{city,tag,value,pct}]` |
| `A132-ProDonutBreakdown` | 高质感环形占比图+右侧4项联动明细卡 | 结构拆解·占比一眼看清（环形图居中总指标+右侧4项明细）；**禁用**：数据项少于3项或需要展示时间趋势变化时不用 | `title`、`badge`、`centerValue`、`centerLabel`、`segments[{label,pct,amount,desc}]`、`footnote` |
| `A133-ProStackedCostBar` | 多期100%堆叠成本与净利结构柱图 | 结构演变·降本增效（多期100%堆叠柱图展示损耗压缩与净利放大）；**禁用**：只有单一时间点静态占比时改用A132 | `title`、`badge`、`seriesLabels`、`quarters[{name,profit,ops,waste,totalLabel}]`、`callout` |
| `A134-ProTremorKpiGrid` | Tremor质感2×2高密度KPI仪表盘（含折线与进度） | 经营总览·多维指标（2×2高密度KPI卡片+环比+迷你折线）；**禁用**：只讲1个孤立数字或纯政策条款解读时不用 | `title`、`badge`、`period`、`cards` |
| `A135-ProOrderFunnelDashboard` | 高密度SaaS经营后台实时订单与回款监控板 | 后台实景·成交闭环（SaaS中台顶栏+周回款柱图+实时对公流水）；**禁用**：讲负面罚款警告或纯理论概念时不用 | `title`、`badge`、`consoleName`、`kpis[{label,value,sub}]`、`bars[{day,val}]`、`feed[{client,plan,amount,status}]` |
| `A136-ProTaxSocialCompareUI` | 电子税务局个税与社保基数自动比对预警界面 | 系统比对·风控预警（电子税务局双口径逐行标红查差额）；**禁用**：不涉及税务/社保/双口径系统核查时不用 | `title`、`badge`、`systemTitle`、`companyCode`、`rows[{item,taxVal,socialVal,diff,risk}]`、`alertBanner` |
| `A137-ProEquityPenetrationGraph` | 企查查式双层股权穿透与风险隔离防火墙拓扑图 | 股权穿透·风险隔离（创始人→控股/持股平台→防火墙业务公司）；**禁用**：不涉及公司股权架构、防火墙或关联主体时不用 | `title`、`badge`、`founderName`、`founderSub`、`midLeft`、`midRight`、`bottomNodes[{name,share,tag,highlight}]` |
| `A138-ProTaxCostCalculator` | 老板算账器单干高税vs企业合规实时差额对比 | 实时算账·差额冲击（单干高税vs企业合规左右逐项扣除算到手）；**禁用**：没有明确两组金额扣除对比时不用 | `title`、`badge`、`baseIncome`、`leftTitle`、`leftLines[{label,val}]`、`leftNet`、`rightTitle`、`rightLines[{label,val}]`、`rightNet`、`deltaText` |
| `A139-ProOfficialInvoiceCard` | 高仿真数电增值税专用发票亮证核验卡 | 实证亮证·合规背书（高仿真数电专票+6%税率高亮+发票专用章）；**禁用**：讲抽象理念、不涉及开票/抵扣/对公收款时不用 | `title`、`badge`、`invoiceType`、`invoiceNo`、`issueDate`、`buyerName`、`sellerName`、`serviceName`、`amountExTax`、`taxRate`、`taxAmount`、`totalAmount`、`stampText` |
| `A140-ProWeChatDealThread` | 真实微信工作群客户谈判多轮对话推进卡 | 对话成交·信任反转（客户质疑→甩资质包→当场签单对公打款）；**禁用**：纯宏观数据、不涉及客户沟通与签单对话时不用 | `title`、`badge`、`chatHeader`、`messages[{side,sender,text,cardTitle,cardSub}]` |
| `A141-ProMilestoneGantt` | 30天企业化全包落地分阶段甘特排期图 | 落地排期·并行推进（W1-W4甘特泳道展示30天全包交付节奏）；**禁用**：只有1-2个静态步骤、无时间跨度排期时不用 | `title`、`badge`、`weeks`、`tasks[{name,owner,startPct,widthPct,deliverable}]`、`summary` |

<!-- CARDS:AUTO-END -->

> 缩放 `scale`、`centerY`、安全区与 `dimRanges` 自动防遮挡取值，统一以 `经验文档/动效组件与安全区.md` 第 2 节为准。
