
import { useEffect, useState } from "react";
import api from "./api.js";

const CLIENT_CACHE = new Map();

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
    /^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(text)
  ) return true;

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return true;

  if (/^[+\d\s().\-/:,%₹$]+$/.test(text)) return true;

  if (/^[a-f0-9]{24}$/i.test(text)) return true;

  if (/^\/[a-z0-9\-_/]*$/i.test(text)) return true;

  return false;
}

/**
 * Translate text in batches and cache successful translations.
 */
export async function translateTexts(
  texts = [],
  target = "hi",
  source = "en"
) {
  if (!Array.isArray(texts) || !texts.length || target === source) {
    return texts;
  }

  const uniqueMissing = [];

  for (const value of texts) {
    if (shouldSkipValue(value)) continue;

    const text = value.trim();
    const cacheKey = getCacheKey(text, target, source);

    if (
      !CLIENT_CACHE.has(cacheKey) &&
      !uniqueMissing.includes(text)
    ) {
      uniqueMissing.push(text);
    }
  }

  // Send smaller batches to avoid translation API limits.
  for (let start = 0; start < uniqueMissing.length; start += 40) {
    const batch = uniqueMissing.slice(start, start + 40);

    try {
      const response = await api.post("/translate", {
        texts: batch,
        target,
        source,
      });

      const translations =
        response?.data?.translations ||
        response?.data?.data?.translations;

      if (Array.isArray(translations)) {
        batch.forEach((original, index) => {
          const translated = translations[index];

          if (
            typeof translated === "string" &&
            translated.trim() &&
            translated.trim() !== original
          ) {
            CLIENT_CACHE.set(
              getCacheKey(original, target, source),
              translated.trim()
            );
          }
        });
      }
    } catch (error) {
      console.error(
        "Translation API failed:",
        error?.response?.data || error.message
      );
    }
  }

  return texts.map((value) => {
    if (shouldSkipValue(value)) return value;

    return (
      CLIENT_CACHE.get(
        getCacheKey(value, target, source)
      ) ?? value
    );
  });
}

/**
 * Recursively translate MongoDB/API content.
 * Uses existing Hindi fields such as titleHi when available.
 */
export async function translateContent(
  input,
  target = "hi",
  source = "en"
) {
  if (input == null || target === source) return input;

  const texts = [];
  const references = [];

  function collect(value, parentKey = "") {
    if (typeof value === "string") {
      if (SKIP_KEYS.has(parentKey) || shouldSkipValue(value)) {
        return { type: "value", value };
      }

      const index = texts.length;
      texts.push(value);

      return { type: "text", index, original: value };
    }

    if (Array.isArray(value)) {
      return {
        type: "array",
        items: value.map((item) => collect(item, parentKey)),
      };
    }

    if (value && typeof value === "object") {
      const entries = [];

      for (const [key, item] of Object.entries(value)) {
        // Preserve IDs, image paths, URLs and Hindi source fields.
        if (
          SKIP_KEYS.has(key) ||
          key.endsWith("Hi") ||
          key.endsWith("Url") ||
          key.endsWith("Image")
        ) {
          entries.push([key, { type: "value", value: item }]);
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
            { type: "value", value: value[hindiKey] },
          ]);
          continue;
        }

        entries.push([key, collect(item, key)]);
      }

      return { type: "object", entries };
    }

    return { type: "value", value };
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
      return translatedTexts[node.index] ?? node.original;
    }

    if (node.type === "array") {
      return node.items.map(rebuild);
    }

    if (node.type === "object") {
      return Object.fromEntries(
        node.entries.map(([key, value]) => [key, rebuild(value)])
      );
    }

    return node;
  }

  return rebuild(tree);
}

/**
 * Returns translated labels as a map:
 * { "Book Appointment": "अपॉइंटमेंट बुक करें" }
 */
export function useTranslatedTexts(
  labels = [],
  target = "en",
  source = "en"
) {
  const [map, setMap] = useState({});

  // Detect label changes without depending on a newly-created array.
  const labelsKey = JSON.stringify(labels);

  useEffect(() => {
    let active = true;

    const currentLabels = JSON.parse(labelsKey || "[]");

    const base = Object.fromEntries(
      currentLabels.map((label) => [label, label])
    );

    if (target === source || !currentLabels.length) {
      setMap(base);
      return () => {
        active = false;
      };
    }

    setMap(base);

    translateTexts(currentLabels, target, source)
      .then((translated) => {
        if (!active) return;

        const next = {};

        currentLabels.forEach((label, index) => {
          next[label] = translated[index] ?? label;
        });

        setMap(next);
      })
      .catch((error) => {
        console.error("UI translation failed:", error);
      });

    return () => {
      active = false;
    };
  }, [labelsKey, target, source]);

  return map;
}
