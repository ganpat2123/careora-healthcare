
const CACHE = new Map();
const MAX_CACHE_SIZE = 5000;
const REQUEST_TIMEOUT_MS = 7000;
const MAX_TEXT_LENGTH = 4500;
const CHUNK_SIZE = 400;

// Free public translation providers.
// If one provider fails, the next one is tried.
const LINGVA_SERVERS = [
  "https://lingva.ml",
  "https://translate.igna.wtf",
];

const LIBRE_SERVERS = [
  "https://translate.terraprint.co",
  "https://trans.zillyhuhn.com",
];

function cleanText(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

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

async function fetchJSON(url, options = {}) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function translateWithLingva(text, source, target) {
  for (const server of LINGVA_SERVERS) {
    try {
      const url =
        `${server}/api/v1/${source}/${target}/${encodeURIComponent(text)}`;

      const data = await fetchJSON(url);

      const translated = cleanText(data.translation);

      if (translated && translated !== text) {
        console.log("Translation provider: Lingva", server);
        return translated;
      }
    } catch (error) {
      console.log(
        "Lingva unavailable:",
        server,
        error.message
      );
    }
  }

  return null;
}

async function translateWithLibre(text, source, target) {
  for (const server of LIBRE_SERVERS) {
    try {
      const data = await fetchJSON(`${server}/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: text,
          source,
          target,
          format: "text",
        }),
      });

      const translated = cleanText(data.translatedText);

      if (translated && translated !== text) {
        console.log("Translation provider: LibreTranslate", server);
        return translated;
      }
    } catch (error) {
      console.log(
        "LibreTranslate unavailable:",
        server,
        error.message
      );
    }
  }

  return null;
}

function splitIntoChunks(text, maxLength = CHUNK_SIZE) {
  const words = text.split(/\s+/);
  const chunks = [];
  let current = "";

  for (const word of words) {
    if ((current + " " + word).trim().length > maxLength && current) {
      chunks.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }

  if (current) chunks.push(current);

  return chunks;
}

async function translateChunk(text, source, target) {
  const lingvaResult = await translateWithLingva(
    text,
    source,
    target
  );

  if (lingvaResult) return lingvaResult;

  const libreResult = await translateWithLibre(
    text,
    source,
    target
  );

  if (libreResult) return libreResult;

  console.error("All translation providers failed:", text);

  return text;
}

async function translateText(
  value,
  target = "hi",
  source = "en"
) {
  if (shouldSkipTranslation(value)) return value;

  const original = value.trim();

  if (original.length > MAX_TEXT_LENGTH) return value;

  if (!["en", "hi"].includes(source)) return value;
  if (!["en", "hi"].includes(target)) return value;
  if (source === target) return value;

  const cacheKey = `${source}:${target}:${original}`;

  if (CACHE.has(cacheKey)) {
    return CACHE.get(cacheKey);
  }

  try {
    const chunks = splitIntoChunks(original);
    const translatedChunks = [];

    for (const chunk of chunks) {
      const translated = await translateChunk(
        chunk,
        source,
        target
      );

      translatedChunks.push(translated);
    }

    const result = translatedChunks.join(" ");

    if (result && result !== original) {
      if (CACHE.size >= MAX_CACHE_SIZE) {
        const firstKey = CACHE.keys().next().value;
        CACHE.delete(firstKey);
      }

      CACHE.set(cacheKey, result);
      return result;
    }

    return value;
  } catch (error) {
    console.error("Translation error:", error.message);
    return value;
  }
}

async function translateBatch(
  texts,
  target = "hi",
  source = "en"
) {
  if (!Array.isArray(texts)) return [];

  const results = [];

  for (const text of texts) {
    const translated = await translateText(
      text,
      target,
      source
    );

    results.push(translated);
  }

  return results;
}

module.exports = {
  translateText,
  translateBatch,
};
