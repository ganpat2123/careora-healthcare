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
]);

const shouldSkipValue = (value) => {
  if (typeof value !== "string") return true;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length < 2) return true;
  if (/^(https?:\/\/|\/uploads\/|\/images\/|\/api\/|data:)/i.test(trimmed)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  if (/^[+\d\s().\-/:,%₹$]+$/.test(trimmed)) return true;
  if (/^[a-f0-9]{24}$/i.test(trimmed)) return true;
  if (/^\/[a-z0-9\-_/]*$/i.test(trimmed)) return true;
  return false;
};

export async function translateTexts(texts = [], target = "hi", source = "en") {
  if (!Array.isArray(texts) || texts.length === 0 || target === source) {
    return texts;
  }

  const missing = [];
  const missingIndexMap = new Map();

  texts.forEach((text) => {
    if (shouldSkipValue(text)) return;
    const trimmed = text.trim();
    const key = `${source}:${target}:${trimmed}`;
    if (!CLIENT_CACHE.has(key) && !missingIndexMap.has(trimmed)) {
      missingIndexMap.set(trimmed, missing.length);
      missing.push(trimmed);
    }
  });

  if (missing.length > 0) {
    try {
      const response = await api.post("/translate", {
        texts: missing,
        target,
        source,
      });

      const translatedList = response?.data?.translations;
      if (Array.isArray(translatedList)) {
        missing.forEach((orig, idx) => {
          const val = translatedList[idx];
          if (typeof val === "string" && val.trim()) {
            CLIENT_CACHE.set(`${source}:${target}:${orig}`, val);
          }
        });
      }
    } catch {
      // Gracefully fall back to original English text when backend translation is unavailable
    }
  }

  return texts.map((text) => {
    if (shouldSkipValue(text)) return text;
    return CLIENT_CACHE.get(`${source}:${target}:${text.trim()}`) ?? text;
  });
}

/**
 * Recursively translates string fields inside objects/arrays from MongoDB/API.
 * Prefers existing `*Hi` fields when translating to Hindi.
 * Never mutates the original input.
 */
export async function translateContent(input, target = "hi", source = "en") {
  if (!input || target === source) return input;

  if (typeof input === "string") {
    const [translated] = await translateTexts([input], target, source);
    return translated;
  }

  if (Array.isArray(input)) {
    return Promise.all(input.map((item) => translateContent(item, target, source)));
  }

  if (typeof input !== "object") return input;

  const textsToTranslate = [];
  const collectors = [];

  const collect = (node, targetObj) => {
    Object.keys(node).forEach((key) => {
      if (SKIP_KEYS.has(key) || key.endsWith("Hi") || key.endsWith("Url") || key.endsWith("Image")) {
        targetObj[key] = node[key];
        return;
      }

      const val = node[key];
      const hiKey = `${key}Hi`;
      if (target === "hi" && typeof node[hiKey] === "string" && node[hiKey].trim()) {
        targetObj[key] = node[hiKey];
        return;
      }

      if (typeof val === "string") {
        targetObj[key] = val;
        if (!shouldSkipValue(val)) {
          const idx = textsToTranslate.length;
          textsToTranslate.push(val);
          collectors.push({ obj: targetObj, key, idx });
        }
      } else if (Array.isArray(val)) {
        const clonedArr = [];
        targetObj[key] = clonedArr;
        val.forEach((item, i) => {
          if (typeof item === "string") {
            clonedArr[i] = item;
            if (!shouldSkipValue(item)) {
              const idx = textsToTranslate.length;
              textsToTranslate.push(item);
              collectors.push({ obj: clonedArr, key: i, idx });
            }
          } else if (item && typeof item === "object") {
            const clonedItem = {};
            clonedArr[i] = clonedItem;
            collect(item, clonedItem);
          } else {
            clonedArr[i] = item;
          }
        });
      } else if (val && typeof val === "object") {
        const clonedChild = {};
        targetObj[key] = clonedChild;
        collect(val, clonedChild);
      } else {
        targetObj[key] = val;
      }
    });
  };

  const result = {};
  collect(input, result);

  if (textsToTranslate.length > 0) {
    const translated = await translateTexts(textsToTranslate, target, source);
    collectors.forEach(({ obj, key, idx }) => {
      obj[key] = translated[idx];
    });
  }

  return result;
}

/**
 * React hook that returns a map `{ [originalLabel]: translatedLabel }` for UI label arrays.
 */
export function useTranslatedTexts(labels = [], target = "en", source = "en") {
  const [map, setMap] = useState(() => {
    const initial = {};
    labels.forEach((label) => {
      initial[label] = label;
    });
    return initial;
  });

  useEffect(() => {
    let active = true;

    const base = {};
    labels.forEach((label) => {
      base[label] = label;
    });

    if (target === source || labels.length === 0) {
      setMap(base);
      return () => {
        active = false;
      };
    }

    translateTexts(labels, target, source).then((translated) => {
      if (!active) return;
      const next = {};
      labels.forEach((label, idx) => {
        next[label] = translated[idx] ?? label;
      });
      setMap(next);
    });

    return () => {
      active = false;
    };
  }, [target, source]);

  return map;
}
