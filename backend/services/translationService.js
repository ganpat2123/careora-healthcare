// API-key-free backend translation service with in-memory caching.
// Primary: Google Translate public JSON endpoint (gtx, server-side only, zero React DOM mutation).
// Fallback: MyMemory public translation API.
// Never translates URLs, image paths, emails, phone numbers, IDs, or code.

const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 8000;

function shouldSkipTranslation(value) {
  if (typeof value !== "string") return true;
  const text = value.trim();
  if (!text || text.length < 2) return true;
  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(text)) return true;
  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text)) return true;
  if (/^[+\d\s().\-/:,%₹$]+$/.test(text)) return true;
  if (/^[a-f0-9]{24}$/i.test(text)) return true;
  if (/^\/[a-z0-9\-_/]*$/i.test(text)) return true;
  return false;
}

function setCache(key, value) {
  if (CACHE.size >= MAX_CACHE_SIZE) {
    const oldest = CACHE.keys().next().value;
    if (oldest) CACHE.delete(oldest);
  }
  CACHE.set(key, value);
}

async function fetchGoogleGtx(text, source, target) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      source
    )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;

    const data = await response.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0]
        .map((part) => (Array.isArray(part) ? part[0] || "" : ""))
        .join("")
        .trim();
      if (joined) return joined;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchMyMemory(text, source, target) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text.slice(0, 450)
    )}&langpair=${encodeURIComponent(source)}|${encodeURIComponent(target)}`;

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;

    const data = await response.json();
    const translated = data?.responseData?.translatedText?.trim();
    if (translated) return translated;
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function translateText(value, target = "hi", source = "en") {
  if (shouldSkipTranslation(value)) return value;
  if (!["en", "hi"].includes(source) || !["en", "hi"].includes(target)) return value;
  if (source === target) return value;

  const original = value.trim();
  const cacheKey = `${source}:${target}:${original}`;
  if (CACHE.has(cacheKey)) {
    return CACHE.get(cacheKey);
  }

  let translated = await fetchGoogleGtx(original, source, target);
  if (!translated) {
    translated = await fetchMyMemory(original, source, target);
  }

  if (translated) {
    setCache(cacheKey, translated);
    return translated;
  }

  return value;
}

export async function translateBatch(texts, target = "hi", source = "en") {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  if (target === source) return texts;

  const uniqueTexts = [
    ...new Set(
      texts
        .filter((t) => typeof t === "string" && !shouldSkipTranslation(t))
        .map((t) => t.trim())
    ),
  ];

  const translatedMap = new Map();
  const CONCURRENCY = 6;

  for (let i = 0; i < uniqueTexts.length; i += CONCURRENCY) {
    const chunk = uniqueTexts.slice(i, i + CONCURRENCY);
    await Promise.all(
      chunk.map(async (item) => {
        const result = await translateText(item, target, source);
        translatedMap.set(item, result);
      })
    );
  }

  return texts.map((orig) => {
    if (typeof orig !== "string" || shouldSkipTranslation(orig)) return orig;
    return translatedMap.get(orig.trim()) ?? orig;
  });
}
