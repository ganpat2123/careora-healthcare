import fs from "fs";
import path from "path";
import * as parser from "@babel/parser";
import traverseModule from "@babel/traverse";
import generateModule from "@babel/generator";
import * as t from "@babel/types";

const traverse = traverseModule.default || traverseModule;
const generate = generateModule.default || generateModule;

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

const existingKeysPath = path.join(ROOT, "i18n", "extracted-keys.json");
const convertedKeys = new Set(
  fs.existsSync(existingKeysPath)
    ? JSON.parse(fs.readFileSync(existingKeysPath, "utf8"))
    : []
);

const files = TARGET_DIRS.flatMap((d) => walk(d)).sort();
let filesChanged = 0;
let nodesConverted = 0;
let skippedFiles = 0;

for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  let ast;
  try {
    ast = parser.parse(code, { sourceType: "module", plugins: ["jsx"] });
  } catch {
    skippedFiles += 1;
    continue;
  }

  let hasImport = false;
  let defaultComponentFn = null;
  const exportDefaultNames = new Set();

  traverse(ast, {
    ImportDeclaration(p) {
      if (p.node.source.value === "react-i18next") {
        if (p.node.specifiers.some((s) => s.local?.name === "useTranslation")) {
          hasImport = true;
        }
      }
    },
    ExportDefaultDeclaration(p) {
      const decl = p.node.declaration;
      if (t.isFunctionDeclaration(decl) && decl.body?.type === "BlockStatement") {
        defaultComponentFn = p;
      } else if (t.isIdentifier(decl)) {
        exportDefaultNames.add(decl.name);
      }
    },
  });

  if (!defaultComponentFn && exportDefaultNames.size > 0) {
    traverse(ast, {
      FunctionDeclaration(p) {
        if (
          p.parent.type === "Program" &&
          p.node.id &&
          exportDefaultNames.has(p.node.id.name) &&
          p.node.body?.type === "BlockStatement"
        ) {
          defaultComponentFn = p;
        }
      },
    });
  }

  // Only transform files that already have `const { t } = useTranslation()`
  // OR where we can safely inject it at the top of the default exported component.
  const hasTBinding = /const\s*\{[^}]*\bt\b[^}]*\}\s*=\s*useTranslation\s*\(/.test(code);
  if (!hasTBinding && !defaultComponentFn) {
    skippedFiles += 1;
    continue;
  }

  let fileChanged = false;
  const targetNode = hasTBinding ? null : defaultComponentFn;

  const transformNode = (rootPath) => {
    rootPath.traverse({
      JSXText(nodePath) {
        const txt = nodePath.node.value.replace(/\s+/g, " ").trim();
        if (!isUserText(txt)) return;
        const callExpr = t.callExpression(t.identifier("t"), [t.stringLiteral(txt)]);
        nodePath.replaceWith(t.jsxExpressionContainer(callExpr));
        convertedKeys.add(txt);
        nodesConverted += 1;
        fileChanged = true;
      },
      JSXAttribute(nodePath) {
        const name = nodePath.node.name?.name;
        if (!TRANS_ATTRS.has(name)) return;
        const val = nodePath.node.value;
        if (val?.type !== "StringLiteral" || !isUserText(val.value)) return;
        const txt = val.value.trim();
        const callExpr = t.callExpression(t.identifier("t"), [t.stringLiteral(txt)]);
        nodePath.node.value = t.jsxExpressionContainer(callExpr);
        convertedKeys.add(txt);
        nodesConverted += 1;
        fileChanged = true;
      },
    });
  };

  if (targetNode) {
    // Only inject into target component body to prevent ReferenceError in sibling helpers
    transformNode(targetNode);
    if (fileChanged) {
      // Check if `useTranslation` is already called inside the component body
      const bodyContainer =
        targetNode.node.type === "ExportDefaultDeclaration"
          ? targetNode.node.declaration.body
          : targetNode.node.body;
      const bodySrc = code.slice(bodyContainer.start, bodyContainer.end);
      if (!/useTranslation\s*\(/.test(bodySrc)) {
        const hookStmt = t.variableDeclaration("const", [
          t.variableDeclarator(
            t.objectPattern([
              t.objectProperty(t.identifier("t"), t.identifier("t"), false, true),
            ]),
            t.callExpression(t.identifier("useTranslation"), [])
          ),
        ]);
        bodyContainer.body.unshift(hookStmt);
      }
      if (!hasImport) {
        ast.program.body.unshift(
          t.importDeclaration(
            [t.importSpecifier(t.identifier("useTranslation"), t.identifier("useTranslation"))],
            t.stringLiteral("react-i18next")
          )
        );
      }
    }
  } else {
    // Already has t binding — transform whole file safely
    traverse(ast, {
      JSXText(nodePath) {
        const txt = nodePath.node.value.replace(/\s+/g, " ").trim();
        if (!isUserText(txt)) return;
        const callExpr = t.callExpression(t.identifier("t"), [t.stringLiteral(txt)]);
        nodePath.replaceWith(t.jsxExpressionContainer(callExpr));
        convertedKeys.add(txt);
        nodesConverted += 1;
        fileChanged = true;
      },
      JSXAttribute(nodePath) {
        const name = nodePath.node.name?.name;
        if (!TRANS_ATTRS.has(name)) return;
        const val = nodePath.node.value;
        if (val?.type !== "StringLiteral" || !isUserText(val.value)) return;
        const txt = val.value.trim();
        const callExpr = t.callExpression(t.identifier("t"), [t.stringLiteral(txt)]);
        nodePath.node.value = t.jsxExpressionContainer(callExpr);
        convertedKeys.add(txt);
        nodesConverted += 1;
        fileChanged = true;
      },
    });
  }

  if (fileChanged) {
    const output = generate(ast, { retainLines: true, comments: true }, code).code;
    parser.parse(output, { sourceType: "module", plugins: ["jsx"] });
    fs.writeFileSync(file, output, "utf8");
    filesChanged += 1;
    console.log(`Migrated: ${path.relative(ROOT, file)}`);
  }
}

const outKeys = [...convertedKeys].sort();
fs.writeFileSync(existingKeysPath, JSON.stringify(outKeys, null, 2), "utf8");

console.log("--- SUMMARY ---");
console.log(`Files changed in this run: ${filesChanged}`);
console.log(`JSX nodes converted in this run: ${nodesConverted}`);
console.log(`Total unique extracted keys: ${outKeys.length}`);
console.log(`Files skipped: ${skippedFiles}`);
