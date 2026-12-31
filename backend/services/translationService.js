
const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 25000;

const TRANSLATION_API =
  "https://careora-healthcare-1.onrender.com/translate";

function shouldSkipTranslation(value) {
  if (typeof value !== "string") return true;

  const text = value.trim();

  if (!text || text.length < 2) return true;

  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(text)) {
    return true;
  }

  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text)) return true;
  if (/^[0-9\s.,:/+-]+$/.test(text)) return true;
  if (/^[a-f0-9]{24}$/i.test(text)) return true;

  return false;
}

async function translateText(value, target = "hi", source = "en") {
  if (shouldSkipTranslation(value)) return value;

  const original = value.trim();

  if (!["en", "hi"].includes(source)) return value;
  if (!["en", "hi"].includes(target)) return value;
  if (source === target) return value;

  const cacheKey = `${source}:${target}:${original}`;

  if (CACHE.has(cacheKey)) {
    return CACHE.get(cacheKey);
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    const response = await fetch(TRANSLATION_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        q: original,
        source,
        target,
        format: "text",
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LibreTranslate HTTP ${response.status}`);
    }

    const data = await response.json();
    const translated = data.translatedText;

    if (
      typeof translated !== "string" ||
      !translated.trim() ||
      translated.trim() === original
    ) {
      throw new Error("Invalid translation response");
    }

    const result = translated.trim();

    if (CACHE.size >= MAX_CACHE_SIZE) {
      CACHE.delete(CACHE.keys().next().value);
    }

    CACHE.set(cacheKey, result);

    return result;
  } catch (error) {
    console.error("LibreTranslate error:", error.message);
    return value;
  } finally {
    clearTimeout(timeout);
  }
}

async function translateBatch(texts, target = "hi", source = "en") {
  if (!Array.isArray(texts)) return [];

  const results = [];

  for (const text of texts) {
    results.push(await translateText(text, target, source));
  }

  return results;
}

export {
  translateText,
  translateBatch,
};
