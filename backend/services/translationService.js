// API-key-free translation service with in-memory caching and safe fallback.
// Never translates URLs, image paths, emails, phone numbers, IDs, or code.

const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 6000;

const shouldSkipTranslation = (value) => {
  if (typeof value !== "string") return true;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length < 2) return true;
  // Skip URLs and relative upload/image paths
  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(trimmed)) return true;
  // Skip email addresses
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  // Skip phone numbers and pure numbers/symbols
  if (/^[+\d\s().\-/:,%₹$]+$/.test(trimmed)) return true;
  // Skip MongoDB ObjectIds
  if (/^[a-f0-9]{24}$/i.test(trimmed)) return true;
  // Skip route paths
  if (/^\/[a-z0-9\-_/]*$/i.test(trimmed)) return true;
  return false;
};

const getCacheKey = (text, source, target) => `${source}:${target}:${text}`;

const setCache = (key, value) => {
  if (CACHE.size >= MAX_CACHE_SIZE) {
    const oldestKey = CACHE.keys().next().value;
    if (oldestKey) CACHE.delete(oldestKey);
  }
  CACHE.set(key, value);
};

async function fetchMyMemory(text, source, target) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text.slice(0, 450)
    )}&langpair=${source}|${target}`;

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;

    const data = await response.json();
    const translated = data?.responseData?.translatedText;
    if (typeof translated === "string" && translated.trim()) {
      return translated.trim();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function translateText(text, target = "hi", source = "en") {
  if (target === source || shouldSkipTranslation(text)) {
    return text;
  }

  const trimmed = text.trim();
  const key = getCacheKey(trimmed, source, target);
  if (CACHE.has(key)) {
    return CACHE.get(key);
  }

  const translated = await fetchMyMemory(trimmed, source, target);
  if (translated) {
    setCache(key, translated);
    return translated;
  }

  // Graceful fallback to original text if service is unavailable
  return text;
}

export async function translateBatch(texts = [], target = "hi", source = "en") {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  if (target === source) return texts;

  const uniqueTexts = [
    ...new Set(
      texts.filter((t) => typeof t === "string" && !shouldSkipTranslation(t)).map((t) => t.trim())
    ),
  ].slice(0, 50);

  const results = new Map();
  await Promise.all(
    uniqueTexts.map(async (item) => {
      const translated = await translateText(item, target, source);
      results.set(item, translated);
    })
  );

  return texts.map((orig) => {
    if (typeof orig !== "string" || shouldSkipTranslation(orig)) return orig;
    return results.get(orig.trim()) ?? orig;
  });
}
