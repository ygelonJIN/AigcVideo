# HeyGen API 钱包计费与接口选型指南

> **什么时候读**：使用 HeyGen API（`HEYGEN_API_KEY`）生成数字人口播、合成语音、换场景底图、视频翻译或评估单条视频成本前，必读本篇。

---

## 一、API 钱包计费机制（与网页订阅的区别）

1. **独立钱包，不互通**：API 走预充美元钱包（`billing_type: "wallet"`），**按实际输出视频/音频秒数实时扣费**；网页端 Creator / Pro / Business 订阅的月度 Credits 不能用于 API。
2. **余额查询**：调用 `GET https://api.heygen.com/v3/users/me`（请求头 `X-Api-Key: $HEYGEN_API_KEY`）查看 `wallet.remaining_balance`。**macOS 终端提示**：`curl` 默认不读系统代理，若直连超时先用 `scutil --proxy` 查看端口，再加 `-x http://127.0.0.1:7897`（以实际端口为准）。
3. **余额不足（`402 insufficient_credit`）**：前往 [https://platform.heygen.com/billing](https://platform.heygen.com/billing) 充值后重试。
4. **费用预估接口说明**：官方文档提供 `POST /v3/pricing/estimate`（支持 `models/avatars`、`models/videos`、`models/images`、`audio/tts`、`video-translations`、`lipsyncs` 等 12 个路由，不含 `POST /v3/videos` 与 `video-agents`）；当前自助美元钱包调用该预估接口会返回 `422 not_estimable (unsupported_wallet)`，需以实际生成扣费或下表费率估算为准。

---

## 二、全模型与功能参考价格表

| 能力 / 接口 | 模型 / 引擎 | 计费方式 | 参考单价（USD） | 说明与省钱建议 |
| :--- | :--- | :--- | :--- | :--- |
| **数字人口播（`POST /v3/videos`）** | **`heygen-avatar-6`**（1080p） | 按输出秒数 | **`$0.10 / 秒`**（**`$6.00 / 分钟`**，脚本18 `117.08s` 实测 `$11.70`） | 最新高精度引擎；加 `"service_tier": "fast"` 提速 2.5× 但按 **2× 费率**计费 |
| **数字人口播（`POST /v3/videos`）** | **`heygen-avatar-6-turbo`**（1080p） | 按输出秒数 | **`$0.05 / 秒`**（**`$3.00 / 分钟`**，脚本21 `117.56s` 实测 **`$5.85`**） | **当前主力性价比首选**：语义手势与口型同属 6 代架构，费用仅为 Standard 一半 |
| **数字人口播（`POST /v3/videos`）** | **`avatar_iv`**（默认引擎） | 按输出秒数 | Photo Avatar 约 **`$2.31 / 分钟`**<br>Digital Twin 约 **`$4.83 / 分钟`** | 不传 `engine` 字段即默认走 `avatar_iv`；接口同时兼容 `avatar_v` |
| **数字人口播（`POST /v3/videos`）** | **`avatar_iii`**（旧版） | 按输出秒数 | 约 **`$0.0167 / 秒`**（约 **`$1.00 / 分钟`**） | 仅做基础口播、对肢体动作要求不高时可用 |
| **裸图/视频直接驱动（`POST /v3/models/avatars`）** | `heygen-avatar-6` / `turbo` | 按音频秒数 | 约 **`$3.00 – $6.00+ / 分钟`** | 无需建 Avatar 槽位，直接传底图 + 音频；`fast` 模式同样 2× |
| **纯画面文/图生视频（`POST /v3/models/videos`）** | `heygen-video-1` | 按时长 + 分辨率 | 按 5–30s 分辨率阶梯计费 | 无说话人物的空镜/场景视频 |
| **人像换景生图（`POST /v3/models/images`）** | `heygen-image-1` | 按张数（`num_images`） | 按单张固定费率 | 需传 `identity_images`（1–5 张人脸参考图）+ `prompt` |
| **文本转语音 TTS（`POST /v3/models/audio/tts`）** | `heygen-voice-1` | 按字数/音频秒数 | 极低（约 **`$0.04 / 分钟`** 量级） | 支持公有音色与私有 `instant` / `professional` 克隆音色 |
| **视频翻译 / 唇形同步** | `video-translations` / `lipsyncs` | 按源视频秒数 × 语言数 | 快速模式约 **`$0.0333 / 秒`**<br>高精度模式约 **`$0.0667 / 秒`** | 翻译多语种按语言数量倍乘 |
| **Video Agent 全自动成片（`POST /v3/video-agents`）** | 自动编排 | 按成片秒数 | 约 **`$0.033+ / 秒`** 起 | 含脚本拆分、素材匹配与剪辑 |

---

## 三、成本控制实战守则

1. **短口播优先**：口播稿尽量控制在 **60–75 秒**（约 250–300 字），用 `heygen-avatar-6` 单条约 `$6–$7.5`，用默认 `avatar_iv` 单条约 `$2.3–$3.5`。
2. **非必要不传 `service_tier: "fast"`**：默认 `"default"` 耗时 1–5 分钟，开 `"fast"` 费用直接翻倍（2×）。
3. **试跑先测短句**：测试新外观/新音色效果时，先用 1 句话（5–8 秒，约 `$0.5–$0.8`）试跑确认嘴型与神态，再跑完整脚本。
4. **错误码速查**：遇到非 2xx 或 `status: "failed"`，查 [https://developers.heygen.com/docs/error-codes](https://developers.heygen.com/docs/error-codes)（常见：`401 unauthorized`、`402 insufficient_credit`、`422 realistic_human_reference_not_allowed`）。
5. **老陈（`陈` · `group_id: 214a25d7948b467b8b0d59b3f5400366`）同名外观速查**：账户下有 3 个均叫 `Professional in grey blazer` 的 `2160×3840` 外观（默认音色 `7dc60202a6bd440b9f7ab7f7ebb54a9b`），调用时务必传准确 ID：
   - `2f1ebbb6bb64493096bc1f0ff7fe17cd`：深蓝墙+磨砂玻璃隔断办公室、灰粗纺人字纹西装（与本地 `深蓝墙办公室_灰人字纹西装.png` 同款，脚本 21 实拍）；
   - `0b56a601578044d5907d455e883073d7`：深蓝素墙书架、浅灰亚麻西装 + 白 T 恤；
   - `8f409a824fa3412aa26a8f5954c3b4c0`：深蓝护墙板暖壁灯书房、灰粗纺人字纹西装。
