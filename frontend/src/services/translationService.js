
import { useEffect, useState } from "react";
import api from "./api.js";

const CLIENT_CACHE = new Map();

const MAX_CACHE_SIZE = 5000;
const MAX_BATCH_SIZE = 40;

const SKIP_KEYS = new Set([
  "_id",
  "id",
  "__v",
  "slug",
  "email",
  "phone",
  "mobile",
  "doctorName",
  "fullName",
  "firstName",
  "lastName",
  "patientName",
  "image",
  "imageUrl",
  "doctorImage",
  "photo",
  "profileImage",
  "avatar",
  "logo",
  "url",
  "href",
  "link",
  "path",
  "icon",
  "key",
  "code",
  "date",
  "time",
  "createdAt",
  "updatedAt",
  "password",
  "token",
  "role",
]);

const getCacheKey = (text, target, source) =>
  `${source}:${target}:${text.trim()}`;

function shouldSkipValue(value) {
  if (typeof value !== "string") return true;

  const text = value.trim();

  if (!text || text.length < 2) return true;

  if (
    /^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(
      text
    )
  ) {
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
}

function setCache(key, value) {
  if (CLIENT_CACHE.size >= MAX_CACHE_SIZE) {
    const oldestKey = CLIENT_CACHE.keys().next().value;

    if (oldestKey) {
      CLIENT_CACHE.delete(oldestKey);
    }
  }

  CLIENT_CACHE.set(key, value);
}

/**
 * Translate texts using backend API.
 * Only successful translations are cached.
 */
export async function translateTexts(
  texts = [],
  target = "hi",
  source = "en"
) {
  if (
    !Array.isArray(texts) ||
    texts.length === 0 ||
    target === source
  ) {
    return texts;
  }

  const uniqueMissing = [];
  const seen = new Set();

  for (const value of texts) {
    if (shouldSkipValue(value)) continue;

    const text = value.trim();

    const cacheKey = getCacheKey(
      text,
      target,
      source
    );

    if (
      !CLIENT_CACHE.has(cacheKey) &&
      !seen.has(text)
    ) {
      uniqueMissing.push(text);
      seen.add(text);
    }
  }

  // Send requests in smaller sequential batches.
  for (
    let start = 0;
    start < uniqueMissing.length;
    start += MAX_BATCH_SIZE
  ) {
    const batch = uniqueMissing.slice(
      start,
      start + MAX_BATCH_SIZE
    );

    try {
      const response = await api.post("/translate", {
        texts: batch,
        target,
        source,
      });

      const translations =
        response?.data?.translations ||
        response?.data?.data?.translations;

      if (!Array.isArray(translations)) {
        console.error(
          "Invalid translation API response:",
          response?.data
        );

        continue;
      }

      batch.forEach((original, index) => {
        const translated = translations[index];

        // Never cache untranslated English text.
        if (
          typeof translated === "string" &&
          translated.trim() &&
          translated.trim().toLowerCase() !==
          original.trim().toLowerCase()
        ) {
          const cacheKey = getCacheKey(
            original,
            target,
            source
          );

          setCache(cacheKey, translated.trim());
        }
      });
    } catch (error) {
      console.error(
        "Translation API failed:",
        error?.response?.data || error.message
      );
    }

    // Fallback: direct JSON fetch for any text that the backend did not translate
    const stillMissing = batch.filter(
      (original) => !CLIENT_CACHE.has(getCacheKey(original, target, source))
    );

    if (stillMissing.length > 0) {
      const CONCURRENCY = 6;
      for (let i = 0; i < stillMissing.length; i += CONCURRENCY) {
        const chunk = stillMissing.slice(i, i + CONCURRENCY);
        await Promise.all(
          chunk.map(async (original) => {
            try {
              const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
                source
              )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(original)}`;
              const res = await fetch(url);
              if (!res.ok) return;
              const data = await res.json();
              if (Array.isArray(data?.[0])) {
                const joined = data[0]
                  .map((part) => (Array.isArray(part) ? part[0] || "" : ""))
                  .join("")
                  .trim();
                if (joined && joined.toLowerCase() !== original.trim().toLowerCase()) {
                  setCache(getCacheKey(original, target, source), joined);
                }
              }
            } catch {
              // Keep original English on network failure
            }
          })
        );
      }
    }
  }

  return texts.map((value) => {
    if (shouldSkipValue(value)) {
      return value;
    }

    const cacheKey = getCacheKey(
      value,
      target,
      source
    );

    return CLIENT_CACHE.get(cacheKey) ?? value;
  });
}

/**
 * Recursively translate MongoDB/API content.
 * Supports manually stored Hindi fields:
 * titleHi, descriptionHi, headingHi, etc.
 */
export async function translateContent(
  input,
  target = "hi",
  source = "en"
) {
  if (input == null || target === source) {
    return input;
  }

  const texts = [];

  function collect(value, parentKey = "") {
    if (typeof value === "string") {
      if (
        SKIP_KEYS.has(parentKey) ||
        shouldSkipValue(value)
      ) {
        return {
          type: "value",
          value,
        };
      }

      const index = texts.length;

      texts.push(value);

      return {
        type: "text",
        index,
        original: value,
      };
    }

    if (Array.isArray(value)) {
      return {
        type: "array",
        items: value.map((item) =>
          collect(item, parentKey)
        ),
      };
    }

    if (value && typeof value === "object") {
      const entries = [];

      for (const [key, item] of Object.entries(value)) {
        // Preserve IDs, media, URLs and sensitive fields.
        if (
          SKIP_KEYS.has(key) ||
          key.endsWith("Hi") ||
          key.endsWith("Url") ||
          key.endsWith("Image")
        ) {
          entries.push([
            key,
            {
              type: "value",
              value: item,
            },
          ]);

          continue;
        }

        const hindiKey = `${key}Hi`;

        // Prefer manually provided Hindi content.
        if (
          target === "hi" &&
          typeof value[hindiKey] === "string" &&
          value[hindiKey].trim()
        ) {
          entries.push([
            key,
            {
              type: "value",
              value: value[hindiKey],
            },
          ]);

          continue;
        }

        entries.push([
          key,
          collect(item, key),
        ]);
      }

      return {
        type: "object",
        entries,
      };
    }

    return {
      type: "value",
      value,
    };
  }

  const tree = collect(input);

  const translatedTexts = await translateTexts(
    texts,
    target,
    source
  );

  function rebuild(node) {
    if (!node) return node;

    if (node.type === "value") {
      return node.value;
    }

    if (node.type === "text") {
      return (
        translatedTexts[node.index] ??
        node.original
      );
    }

    if (node.type === "array") {
      return node.items.map(rebuild);
    }

    if (node.type === "object") {
      return Object.fromEntries(
        node.entries.map(([key, value]) => [
          key,
          rebuild(value),
        ])
      );
    }

    return node;
  }

  return rebuild(tree);
}

/**
 * Hook for translating static UI labels.
 *
 * Example:
 * const t = useTranslatedTexts(
 *   ["Book Appointment", "Our Doctors"],
 *   language
 * );
 */
export function useTranslatedTexts(
  labels = [],
  target = "en",
  source = "en"
) {
  const [map, setMap] = useState({});

  const labelsKey = JSON.stringify(labels);

  useEffect(() => {
    let active = true;

    let currentLabels = [];

    try {
      currentLabels = JSON.parse(labelsKey || "[]");
    } catch {
      currentLabels = [];
    }

    const base = Object.fromEntries(
      currentLabels.map((label) => [
        label,
        label,
      ])
    );

    setMap(base);

    if (
      target === source ||
      !currentLabels.length
    ) {
      return () => {
        active = false;
      };
    }

    translateTexts(
      currentLabels,
      target,
      source
    )
      .then((translated) => {
        if (!active) return;

        const next = {};

        currentLabels.forEach((label, index) => {
          next[label] =
            translated[index] ?? label;
        });

        setMap(next);
      })
      .catch((error) => {
        console.error(
          "UI translation failed:",
          error
        );
      });

    return () => {
      active = false;
    };
  }, [labelsKey, target, source]);

  return map;
}
