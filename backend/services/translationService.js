// API-key-free translation service
// Primary: Google Translate public endpoint
// Fallback: MyMemory
// Includes in-memory caching and safe text filtering.

const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 10000;

const shouldSkipTranslation = (value) => {
  if (typeof value !== "string") return true;

  const trimmed = value.trim();

  if (!trimmed || trimmed.length < 2) return true;

  // URLs, image paths and API paths
  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(trimmed)) {
    return true;
  }

  // Emails
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return true;
  }

  // Phone numbers and pure numbers
  if (/^[+\d\s().\-/:,%₹$]+$/.test(trimmed)) {
    return true;
  }

  // MongoDB ObjectIds
  if (/^[a-f0-9]{24}$/i.test(trimmed)) {
    return true;
  }

  // Route paths
  if (/^\/[a-z0-9\-_/]*$/i.test(trimmed)) {
    return true;
  }

  return false;
};

const getCacheKey = (text, source, target) =>
  `${source}:${target}:${text}`;

const setCache = (key, value) => {
  if (CACHE.size >= MAX_CACHE_SIZE) {
    const oldestKey = CACHE.keys().next().value;
    if (oldestKey) CACHE.delete(oldestKey);
  }

  CACHE.set(key, value);
};

// Fetch with timeout
async function fetchWithTimeout(url) {
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

// Primary translation provider
async function fetchGoogleTranslate(text, source, target) {
  try {
    const params = new URLSearchParams({
      client: "gtx",
      sl: source,
      tl: target,
      dt: "t",
      q: text.slice(0, 4500),
    });

    const url =
      `https://translate.googleapis.com/translate_a/single?${params}`;

    const response = await fetchWithTimeout(url);

    if (!response.ok) return null;

    const data = await response.json();

    const translated = Array.isArray(data?.[0])
      ? data[0]
        .map((item) => item?.[0] || "")
        .join("")
        .trim()
      : "";

    if (!translated || translated === text) return null;

    return translated;
  } catch (error) {
    console.error("Google translation failed:", error.message);
    return null;
  }
}

// Fallback translation provider
async function fetchMyMemory(text, source, target) {
  try {
    const params = new URLSearchParams({
      q: text.slice(0, 450),
      langpair: `${source}|${target}`,
    });

    const url =
      `https://api.mymemory.translated.net/get?${params}`;

    const response = await fetchWithTimeout(url);

    if (!response.ok) return null;

    const data = await response.json();

    const translated =
      data?.responseData?.translatedText?.trim();

    if (!translated || translated === text) return null;

    return translated;
  } catch (error) {
    console.error("MyMemory translation failed:", error.message);
    return null;
  }
}

// Translate one text
export async function translateText(
  text,
  target = "hi",
  source = "en"
) {
  if (
    typeof text !== "string" ||
    target === source ||
    shouldSkipTranslation(text)
  ) {
    return text;
  }

  const trimmed = text.trim();
  const key = getCacheKey(trimmed, source, target);

  if (CACHE.has(key)) {
    return CACHE.get(key);
  }

  // Try Google first
  let translated = await fetchGoogleTranslate(
    trimmed,
    source,
    target
  );

  // Try MyMemory if Google fails
  if (!translated) {
    translated = await fetchMyMemory(
      trimmed,
      source,
      target
    );
  }

  if (translated) {
    setCache(key, translated);
    return translated;
  }

  console.error("All translation providers failed:", trimmed);

  return text;
}

// Translate multiple texts
export async function translateBatch(
  texts = [],
  target = "hi",
  source = "en"
) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  if (target === source) {
    return texts;
  }

  const uniqueTexts = [
    ...new Set(
      texts
        .filter(
          (text) =>
            typeof text === "string" &&
            !shouldSkipTranslation(text)
        )
        .map((text) => text.trim())
    ),
  ].slice(0, 50);

  const results = new Map();

  await Promise.all(
    uniqueTexts.map(async (item) => {
      const translated = await translateText(
        item,
        target,
        source
      );

      results.set(item, translated);
    })
  );

  return texts.map((original) => {
    if (
      typeof original !== "string" ||
      shouldSkipTranslation(original)
    ) {
      return original;
    }

    return results.get(original.trim()) ?? original;
  });
}