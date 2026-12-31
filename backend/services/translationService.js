
const CACHE = new Map();

const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 20000;
const MAX_TEXT_LENGTH = 4500;
const MYMEMORY_CHUNK_SIZE = 400;

const shouldSkipTranslation = (value) => {
  if (typeof value !== "string") return true;

  const text = value.trim();

  if (!text || text.length < 2) return true;

  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(text)) {
    return true;
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return true;

  if (/^[+\d\s().\-/:,%₹$]+$/.test(text)) return true;

  if (/^[a-f0-9]{24}$/i.test(text)) return true;

  if (/^\/[a-z0-9\-_/]*$/i.test(text)) return true;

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

function cleanTranslation(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchMyMemory(text, source, target) {
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    const params = new URLSearchParams({
      q: text,
      langpair: `${source}|${target}`,
    });

    const response = await fetch(
      `https://api.mymemory.translated.net/get?${params.toString()}`,
      {
        method: "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "User-Agent": "CareoraHealthcare/1.0",
        },
      }
    );

    if (!response.ok) {
      console.error("MyMemory HTTP error:", response.status);
      return null;
    }

    const data = await response.json();

    console.log("MyMemory response:", {
      status: data?.responseStatus,
      quotaFinished: data?.quotaFinished,
      details: data?.responseDetails,
    });

    if (Number(data?.responseStatus) !== 200) {
      return null;
    }

    const translated = cleanTranslation(
      data?.responseData?.translatedText
    );

    if (!translated || translated === text.trim()) {
      return null;
    }

    return translated;
  } catch (error) {
    console.error("MyMemory request failed:", error.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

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
    const translated = await fetchMyMemory(
      chunk,
      source,
      target
    );

    if (!translated) {
      console.error("Chunk translation failed:", chunk);
      return null;
    }

    translatedChunks.push(translated);
  }

  return translatedChunks.join(" ");
}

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
  }

  if (translated && translated !== trimmed) {
    setCache(key, translated);
    return translated;
  }

  console.error("Translation unavailable:", trimmed);

  return text;
}

export async function translateBatch(
  texts = [],
  target = "hi",
  source = "en"
) {
  if (!Array.isArray(texts) || target === source) {
    return texts;
  }

  const results = new Map();

  for (const original of texts) {
    if (
      typeof original !== "string" ||
      shouldSkipTranslation(original)
    ) {
      continue;
    }

    const trimmed = original.trim();

    if (results.has(trimmed)) continue;

    const translated = await translateText(
      trimmed,
      target,
      source
    );

    results.set(trimmed, translated);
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
