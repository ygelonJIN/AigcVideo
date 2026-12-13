import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMP_DIR = path.join(ROOT, "src", "components");

const COLOR_RE = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([0-9 ,.]+\)/g;
const NEUTRAL_RE = /^(?:#(?:fff|ffffff|000|000000|f8fafc)|rgba?\(\s*(?:0\s*,\s*0\s*,\s*0|255\s*,\s*255\s*,\s*255)\b)/i;

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else if (ent.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

const violations = [];
for (const file of walk(COMP_DIR)) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    const matches = line.match(COLOR_RE) || [];
    const bad = matches.filter((m) => !NEUTRAL_RE.test(m));
    if (bad.length > 0) {
      violations.push(`${path.relative(ROOT, file)}:${idx + 1} -> ${bad.join(", ")}`);
    }
  });
}

if (violations.length > 0) {
  console.error(`❌ 发现 ${violations.length} 处写死色值（必须改用 src/themes/tokens.ts 语义 Token）：`);
  for (const v of violations) console.error("  " + v);
  process.exit(1);
}

console.log("✅ lint:colors 通过：0 处写死色值");
