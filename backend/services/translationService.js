
const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 15000;
const MAX_TEXT_LENGTH = 4500;

const shouldSkipTranslation = (value) => {
  if (typeof value !== "string") return true;

  const text = value.trim();

  if (!text || text.length < 2) return true;

  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(text)) {
    return true;
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    return true;
  }

  if (/^[+\d\s().\-/:,%₹$]+$/.test(text)) {
    return true;
  }

  if (/^[a-f0-9]{24}$/i.test(text)) {
    return true;
  }

  if (/^\/[a-z0-9\-_/]*$/i.test(text)) {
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

async function fetchWithTimeout(url) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "CareoraHealthcare/1.0",
        Accept: "application/json",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

// Google Translate provider
async function fetchGoogleTranslate(text, source, target) {
  try {
    const params = new URLSearchParams({
      client: "gtx",
      sl: source,
      tl: target,
      dt: "t",
      q: text.slice(0, MAX_TEXT_LENGTH),
    });

    const response = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?${params}`
    );

    if (!response.ok) {
      console.error("Google HTTP error:", response.status);
      return null;
    }

    const data = await response.json();

    const translated = Array.isArray(data?.[0])
      ? data[0]
        .map((item) => item?.[0] || "")
        .join("")
        .trim()
      : "";

    if (!translated || translated === text) {
      return null;
    }

    return translated;
  } catch (error) {
    console.error("Google translation failed:", error.message);
    return null;
  }
}

// MyMemory provider
async function fetchMyMemory(text, source, target) {
  try {
    const params = new URLSearchParams({
      q: text.slice(0, 450),
      langpair: `${source}|${target}`,
    });

    const response = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?${params}`
    );

    if (!response.ok) {
      console.error("MyMemory HTTP error:", response.status);
      return null;
    }

    const data = await response.json();

    if (data?.responseStatus !== 200) {
      console.error(
        "MyMemory API error:",
        data?.responseStatus,
        data?.responseDetails
      );
      return null;
    }

    const translated =
      data?.responseData?.translatedText?.trim();

    if (!translated || translated === text) {
      console.error("MyMemory returned original text:", text);
      return null;
    }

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

  // Fallback to MyMemory
  if (!translated) {
    console.log("Trying MyMemory fallback:", trimmed);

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
