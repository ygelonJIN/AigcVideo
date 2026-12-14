#!/usr/bin/env node
/**
 * 将 registry.json（已入库组件）+ 各组件源码的 zod Schema + scripts/casting_meta.json
 * 自动同步为 `.agents/skills/remotion-casting/SKILL.md` 中的六列选卡表：
 *   | id | 用途 | 叙事意图·情绪走向 | 适用口播例 | 不适用 | 可改字段 |
 *
 * 用法：
 *   node "/Volumes/TUF ESD-T1A Media/aigc企业/素材库/Remotion资产库/scripts/sync_skill_cards.mjs"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSET_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(ASSET_ROOT, "../..");
const REGISTRY_PATH = path.join(ASSET_ROOT, "registry.json");
const META_PATH = path.join(__dirname, "casting_meta.json");
const SRC_DIR = path.join(ASSET_ROOT, "src");
const SKILL_PATH = path.join(WORKSPACE_ROOT, ".agents/skills/remotion-casting/SKILL.md");

const BEGIN = "<!-- CARDS:AUTO-BEGIN -->";
const END = "<!-- CARDS:AUTO-END -->";

const GROUP_ORDER = [
  { key: "单据与合规实证", note: "讲财务账单、发票回单、审计盖章、专利资质、证据链时优先用（高信任道具感）" },
  { key: "真机与社媒对话", note: "讲客户成交、对话沟通、手机通知、后台/产品真图演示（含 imageUrl）时用" },
  { key: "数据图表与指标", note: "出现具体数字、涨幅、占比、趋势曲线、业绩对比时用，别拿纯文字堆数字" },
  { key: "对比与痛点破局", note: "讲「外包分散 vs 全包」「作坊 vs 企业」、报错崩溃反转、前 3 秒强钩子时用" },
  { key: "流程与交付路径", note: "讲从 0 到 1 步骤、时间轴、首月交付清单、里程碑推进时用" },
  { key: "体系架构与协同", note: "讲商业化/企业化/合规化三大模块联动、股权/文件树/多层封装时用" },
  { key: "多卡案例与产品矩阵", note: "展示多案例、多平台、多界面、工具栈、口碑墙铺量感时用" },
  { key: "纯文字、聚焦与CTA", note: "用于局部放大聚焦、点击引导、卡点爆发高光、金句定调与结尾行动召唤" },
];

function classifyGroup(item) {
  const s = `${item.id} ${item.name}`.toLowerCase();
  if (/receipt|invoice|wire|financial|patent|audit|stamp|newspaper|corkboard|notebook|polaroid|roughbox|taxsocialcompare/.test(s)) {
    return "单据与合规实证";
  }
  if (/iphone|phone|macbook|display|ecosystem|laptop|tweet|chat|callchip|notification|video/.test(s)) {
    return "真机与社媒对话";
  }
  if (/sparkline|statbar|slosh|liquid|counter|bar|chart|peak|particlewave|hologram|bloom|groupedbar|donut|stacked|kpi|dashboard|chinaroutemap|regionalheat/.test(s)) {
    return "数据图表与指标";
  }
  if (/compare|clash|vs|modeswitch|alert|staggeredmenu|scrollvelocity|textpressure|pullquote|taxcostcalculator/.test(s)) {
    return "对比与痛点破局";
  }
  if (/timeline|breadcrumb|deliverable|prompttooutput|helix|flowmap|clothesline|chatheads|mindmap|gantt/.test(s)) {
    return "流程与交付路径";
  }
  if (/filetree|nested|packet|shield|isometric|knowledge|scenegraph|fogdepth|megamenu|pillar|gear|equitypenetration/.test(s)) {
    return "体系架构与协同";
  }
  if (/marquee|dock|cloud|deck|coverflow|aurora|bounce|multiscreen|parallax|fan|deal|accordion|domino|comic|origami/.test(s)) {
    return "多卡案例与产品矩阵";
  }
  return "纯文字、聚焦与CTA";
}

/** 扫描所有 tsx，使用大括号深度解析 SchemaName → 顶层可改字段列表 */
function extractSchemas() {
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx$/.test(e.name)) files.push(p);
    }
  })(SRC_DIR);

  const schemaFields = new Map();
  const headRe = /export const (\w+Schema)\s*=\s*z\.object\(\{/g;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    let m;
    while ((m = headRe.exec(src))) {
      const schemaName = m[1];
      let i = m.index + m[0].length;
      let depth = 1;
      const bodyStart = i;
      while (i < src.length && depth > 0) {
        const ch = src[i];
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        i++;
      }
      const body = src.slice(bodyStart, i - 1);
      // 仅扫描 depth === 0 的顶层 key，并提取 z.array(z.object({...})) 的子字段
      const keys = [];
      let d2 = 0;
      let p2 = 0;
      let token = "";
      let inStr = null;
      for (let j = 0; j < body.length; j++) {
        const c = body[j];
        if (inStr) {
          if (c === "\\") { j++; continue; }
          if (c === inStr) inStr = null;
          continue;
        }
        if (c === '"' || c === "'" || c === "`") { inStr = c; continue; }
        if (c === "{") { d2++; token = ""; continue; }
        if (c === "}") { d2--; token = ""; continue; }
        if (c === "(") { p2++; token = ""; continue; }
        if (c === ")") { p2--; token = ""; continue; }
        if (d2 === 0 && p2 === 0) {
          if (/[a-zA-Z0-9_]/.test(c)) token += c;
          else if (c === ":" && token) {
            if (token !== "theme" && token !== "transparentBg") {
              const rest = body.slice(j + 1, j + 260);
              const subM = rest.match(/^\s*z\s*\.array\(\s*z\s*\.object\(\{([^}]+)\}\)/);
              if (subM) {
                const subKeys = [...subM[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map((x) => x[1]);
                keys.push(subKeys.length ? `${token}[{${subKeys.join(",")}}]` : token);
              } else {
                keys.push(token);
              }
            }
            token = "";
          } else if (!/\s/.test(c)) {
            token = "";
          }
        }
      }
      schemaFields.set(schemaName, keys);
    }
  }
  return schemaFields;
}

/** 扫描 Root.tsx 和 folders/*.tsx，把 Composition / SfxComposition id → SchemaName 映射出来 */
function extractCompToSchema() {
  const files = [path.join(SRC_DIR, "Root.tsx")];
  const foldersDir = path.join(SRC_DIR, "folders");
  for (const e of fs.readdirSync(foldersDir)) {
    if (e.endsWith(".tsx")) files.push(path.join(foldersDir, e));
  }
  const map = new Map();
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    const re = /<(?:Sfx)?Composition[\s\S]*?id="([^"]+)"[\s\S]*?schema=\{(\w+)\}/g;
    let m;
    while ((m = re.exec(src))) {
      map.set(m[1], m[2]);
    }
  }
  return map;
}

function main() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const approved = registry.approved || [];
  const meta = fs.existsSync(META_PATH)
    ? JSON.parse(fs.readFileSync(META_PATH, "utf8"))
    : {};
  const schemaFields = extractSchemas();
  const compToSchema = extractCompToSchema();
  const skillText = fs.readFileSync(SKILL_PATH, "utf8");

  const grouped = new Map(GROUP_ORDER.map((g) => [g.key, []]));
  for (const item of approved) {
    const g = classifyGroup(item);
    grouped.get(g).push(item);
  }

  let extractedCount = 0;
  const lines = [
    BEGIN,
    `> 共 **${approved.length}** 个正式入库组件（通用参数均支持 \`theme\`：\`jingpin\` / \`jack\` 与 \`transparentBg\`，下表「可改字段」为各组件专属可配文案与数据字段）。`,
    "",
  ];
  for (const g of GROUP_ORDER) {
    const list = grouped.get(g.key);
    if (!list.length) continue;
    lines.push(`### ${g.key}（${list.length} 个 · ${g.note}）`);
    lines.push("| id | 用途 | 叙事意图·情绪走向 | 适用口播例 | 不适用 | 可改字段 |");
    lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
    for (const item of list) {
      const schemaName = compToSchema.get(item.id);
      const keys = (schemaName && schemaFields.get(schemaName)) || [];
      if (keys.length) extractedCount++;
      const paramsStr = keys.length ? keys.map((k) => `\`${k}\``).join("、") : "*(仅 `theme` / `transparentBg`)*";
      const m = meta[item.id] || {};
      const intent = m.intent || "待补全";
      const example = m.example || "待补全";
      const anti = m.anti || "待补全";
      const tag = item.layerType === "pure_overlay" ? "【纯透明】" : item.layerType === "wipe_transition" ? "【全屏幕布】" : "";
      lines.push(`| \`${item.id}\` | ${tag}${item.name} | ${intent} | ${example} | ${anti} | ${paramsStr} |`);
    }
    lines.push("");
  }
  lines.push(END);

  const startIdx = skillText.indexOf(BEGIN);
  const endIdx = skillText.indexOf(END);
  if (startIdx < 0 || endIdx < 0) {
    throw new Error("SKILL.md 中未找到 CARDS:AUTO-BEGIN / CARDS:AUTO-END 标记");
  }
  const updated = skillText.slice(0, startIdx) + lines.join("\n") + skillText.slice(endIdx + END.length);
  fs.writeFileSync(SKILL_PATH, updated, "utf8");
  console.log(`Synced ${approved.length} approved components (${extractedCount} with custom params) into ${SKILL_PATH}`);
}

main();
