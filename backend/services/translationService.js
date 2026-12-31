
const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 15000;
const MAX_TEXT_LENGTH = 4500;
const MYMEMORY_CHUNK_SIZE = 450;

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

  const timer = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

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

// MyMemory - Primary provider
async function fetchMyMemory(text, source, target) {
  try {
    const params = new URLSearchParams({
      q: text.slice(0, MYMEMORY_CHUNK_SIZE),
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
      return null;
    }

    return translated;
  } catch (error) {
    console.error("MyMemory failed:", error.message);
    return null;
  }
}

// Google Translate - Fallback provider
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
    console.error("Google fallback failed:", error.message);
    return null;
  }
}

// Split long content into manageable chunks.
function splitText(text, maxLength = MYMEMORY_CHUNK_SIZE) {
  const chunks = [];
  let remaining = text;

  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf(" ", maxLength);

    if (splitAt < maxLength * 0.5) {
      splitAt = maxLength;
    }

    chunks.push(remaining.slice(0, splitAt).trim());

    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);

  return chunks;
}

async function translateLongText(text, source, target) {
  const chunks = splitText(text);
  const translatedChunks = [];

  for (const chunk of chunks) {
    let translated = await fetchMyMemory(
      chunk,
      source,
      target
    );

    if (!translated) {
      translated = await fetchGoogleTranslate(
        chunk,
        source,
        target
      );
    }

    if (!translated) {
      return null;
    }

    translatedChunks.push(translated);
  }

  return translatedChunks.join(" ");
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

  if (trimmed.length > MAX_TEXT_LENGTH) {
    return text;
  }

  const key = getCacheKey(trimmed, source, target);

  if (CACHE.has(key)) {
    return CACHE.get(key);
  }

  // MyMemory first, Google only when needed.
  let translated;

  if (trimmed.length > MYMEMORY_CHUNK_SIZE) {
    translated = await translateLongText(
      trimmed,
      source,
      target
    );
  } else {
    translated = await fetchMyMemory(
      trimmed,
      source,
      target
    );

    if (!translated) {
      console.log("Trying Google fallback:", trimmed);

      translated = await fetchGoogleTranslate(
        trimmed,
        source,
        target
      );
    }
  }

  if (translated && translated !== trimmed) {
    setCache(key, translated);
    return translated;
  }

  console.error("Translation unavailable:", trimmed);

  return text;
}

// Translate multiple texts sequentially to reduce provider rate limits.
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
  ];

  const results = new Map();

  for (const item of uniqueTexts) {
    const translated = await translateText(
      item,
      target,
      source
    );

    results.set(item, translated);
  }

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
