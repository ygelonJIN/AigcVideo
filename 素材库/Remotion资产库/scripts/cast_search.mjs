#!/usr/bin/env node
/**
 * FredTalk 风格语义选角检索脚本（替代全表盲选）
 *
 * 用法：
 *   node scripts/cast_search.mjs --query "隐形成本 算账 对比" --limit 5
 *   node scripts/cast_search.mjs --cat 02-Compare-Cost-Cue --cue-only --exclude A35,A46 --limit 5
 *   node scripts/cast_search.mjs --id A33
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSET_ROOT = path.resolve(__dirname, "..");
const REGISTRY_PATH = path.join(ASSET_ROOT, "registry.json");
const META_PATH = path.join(__dirname, "casting_meta.json");

const SYNONYMS = {
  算账: ["成本", "小票", "账单", "税", "差额", "价格", "费用", "亏损"],
  对比: ["矩阵", "前后", "双模式", "单干", "企业", "差异", "pk", "比较"],
  步骤: ["流程", "时间轴", "流水线", "交付", "路径", "阶段", "节点", "甘特"],
  数据: ["图表", "折线", "柱状", "排名", "占比", "仪表", "漏斗", "kpi", "增长"],
  对话: ["微信", "聊天", "气泡", "咨询", "沟通", "客户", "谈判"],
  风险: ["警示", "报错", "弹窗", "合规", "安全", "审计", "红章", "罚款", "漏洞"],
  图片: ["视频", "broll", "实拍", "录屏", "截图", "放大", "容器", "真机"],
  收尾: ["cta", "行动", "按钮", "转场", "幕布", "关注", "评论"],
};

function parseArgs(argv) {
  const args = { query: "", cat: "", id: "", limit: 5, cueOnly: false, exclude: [], dur: 0 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--query" && argv[i + 1]) args.query = argv[++i];
    else if (a === "--cat" && argv[i + 1]) args.cat = argv[++i];
    else if (a === "--id" && argv[i + 1]) args.id = argv[++i];
    else if (a === "--limit" && argv[i + 1]) args.limit = Math.max(1, parseInt(argv[++i], 10) || 5);
    else if (a === "--dur" && argv[i + 1]) args.dur = Math.max(0, parseFloat(argv[++i]) || 0);
    else if (a === "--cue-only") args.cueOnly = true;
    else if (a === "--exclude" && argv[i + 1]) {
      args.exclude = argv[++i].split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    }
  }
  return args;
}

function expandTerms(query) {
  const raw = query.toLowerCase().split(/[\s,，、/+]+/).filter(Boolean);
  const terms = new Set(raw);
  for (const t of raw) {
    for (const [k, vals] of Object.entries(SYNONYMS)) {
      if (t.includes(k) || vals.some((v) => t.includes(v))) {
        terms.add(k);
        vals.forEach((v) => terms.add(v));
      }
    }
  }
  return [...terms];
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const meta = fs.existsSync(META_PATH) ? JSON.parse(fs.readFileSync(META_PATH, "utf8")) : {};

  let items = reg.approved.map((it) => {
    const m = meta[it.id] || {};
    return {
      code: it.code,
      id: it.id,
      name: it.name,
      category: it.category || "06-B-Broll-And-Single",
      supportsCueFrames: Boolean(it.supportsCueFrames),
      layerType: it.layerType,
      minDurationSec: Number(it.minDurationSec || 4.0),
      slotCount: Number(it.slotCount || 3),
      intent: it.intent || m.intent || "",
      avoid: it.avoid || m.avoid || m.anti || "",
      example: it.example || m.example || "",
    };
  });

  if (args.id) {
    const needle = args.id.toUpperCase();
    items = items.filter((x) => x.code.toUpperCase() === needle || x.id.toUpperCase().includes(needle));
    console.log(JSON.stringify({ count: items.length, entries: items }, null, 2));
    return;
  }

  if (args.cat) {
    items = items.filter((x) => x.category.toLowerCase().includes(args.cat.toLowerCase()));
  }
  if (args.cueOnly) {
    items = items.filter((x) => x.supportsCueFrames);
  }
  if (args.exclude.length) {
    items = items.filter((x) => !args.exclude.includes(x.code.toUpperCase()) && !args.exclude.includes(x.id.toUpperCase()));
  }
  if (args.dur > 0) {
    items = items.filter((x) => x.minDurationSec <= args.dur + 0.05);
  }

  const terms = expandTerms(args.query);
  const scored = items.map((x) => {
    const hay = `${x.code} ${x.id} ${x.name} ${x.category} ${x.intent} ${x.example}`.toLowerCase();
    let score = 0;
    const hits = [];
    for (const t of terms) {
      if (hay.includes(t)) {
        score += x.name.toLowerCase().includes(t) ? 3 : 1;
        hits.push(t);
      }
    }
    if (x.supportsCueFrames) score += 0.5;
    return { ...x, score, hits: [...new Set(hits)] };
  });

  scored.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
  const out = scored.slice(0, args.limit);
  console.log(JSON.stringify({ query: args.query, totalMatched: scored.filter((x) => x.score > 0).length, returned: out.length, entries: out }, null, 2));
}

main();
