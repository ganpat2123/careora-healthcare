import fs from "fs";
import path from "path";
import * as parser from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default || traverseModule;

const ROOT = path.resolve(process.cwd(), "src");
const TARGET_DIRS = [path.join(ROOT, "pages"), path.join(ROOT, "components")];
const TRANS_ATTRS = new Set(["placeholder", "title", "aria-label", "alt"]);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith(".jsx")) out.push(full);
  }
  return out;
}

const isUserText = (str) => {
  const s = String(str || "").trim();
  if (!s || s.length < 2) return false;
  if (!/[A-Za-z]/.test(s)) return false;
  if (/^(https?:\/\/|\/|[a-z0-9._%+-]+@)/i.test(s)) return false;
  return true;
};

const files = TARGET_DIRS.flatMap((d) => walk(d)).sort();
const foundStrings = new Set();
const perFile = [];

for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  let ast;
  try {
    ast = parser.parse(code, { sourceType: "module", plugins: ["jsx"] });
  } catch {
    continue;
  }

  let count = 0;
  traverse(ast, {
    JSXText(nodePath) {
      const txt = nodePath.node.value.replace(/\s+/g, " ").trim();
      if (isUserText(txt)) {
        foundStrings.add(txt);
        count += 1;
      }
    },
    JSXAttribute(nodePath) {
      const name = nodePath.node.name?.name;
      if (!TRANS_ATTRS.has(name)) return;
      const val = nodePath.node.value;
      if (val?.type === "StringLiteral" && isUserText(val.value)) {
        foundStrings.add(val.value.trim());
        count += 1;
      }
    },
  });

  if (count > 0) {
    perFile.push({ file: path.relative(ROOT, file), count });
  }
}

perFile.sort((a, b) => b.count - a.count);

console.log(`Scanned JSX files: ${files.length}`);
console.log(`Files with hardcoded strings: ${perFile.length}`);
console.log(`Unique hardcoded strings found: ${foundStrings.size}`);
console.log("Top 20 files:");
for (const item of perFile.slice(0, 20)) {
  console.log(`  ${String(item.count).padStart(4)}  ${item.file}`);
}
