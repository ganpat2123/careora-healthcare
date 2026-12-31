import fs from "fs";
import path from "path";

const ROOT = path.resolve(process.cwd(), "src", "i18n");
const extractedPath = path.join(ROOT, "extracted-keys.json");
const outHiPath = path.join(ROOT, "generated-hi.json");

const keys = JSON.parse(fs.readFileSync(extractedPath, "utf8"));
const existingHi = fs.existsSync(outHiPath)
  ? JSON.parse(fs.readFileSync(outHiPath, "utf8"))
  : {};

const hiDict = { ...existingHi };
const hasDevanagari = (s) => /[\u0900-\u097F]/.test(String(s || ""));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function translateGoogle(text) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0].map((p) => (Array.isArray(p) ? p[0] || "" : "")).join("").trim();
      if (joined && hasDevanagari(joined)) return joined;
    }
    return null;
  } catch {
    return null;
  }
}

async function translateMyMemory(text) {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 400))}&langpair=en|hi`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const val = data?.responseData?.translatedText?.trim();
    if (val && hasDevanagari(val)) return val;
    return null;
  } catch {
    return null;
  }
}

const pending = keys.filter((k) => !hasDevanagari(hiDict[k]));
console.log(`Total keys: ${keys.length} | Needing Hindi: ${pending.length}`);

let done = 0;
let ok = 0;

for (let i = 0; i < pending.length; i += 2) {
  const chunk = pending.slice(i, i + 2);
  await Promise.all(
    chunk.map(async (key) => {
      let hi = await translateGoogle(key);
      if (!hi) hi = await translateMyMemory(key);
      if (hi) {
        hiDict[key] = hi;
        ok += 1;
      }
      done += 1;
    })
  );
  if (done % 50 === 0 || done === pending.length) {
    fs.writeFileSync(outHiPath, JSON.stringify(hiDict, null, 2), "utf8");
    console.log(`Progress: ${done}/${pending.length} (translated: ${ok})`);
  }
  await sleep(120);
}

fs.writeFileSync(outHiPath, JSON.stringify(hiDict, null, 2), "utf8");
const totalDevanagari = keys.filter((k) => hasDevanagari(hiDict[k])).length;
console.log(`DONE. Genuine Hindi (Devanagari) values: ${totalDevanagari}/${keys.length}`);
