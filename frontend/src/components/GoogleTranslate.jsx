import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LANGUAGE_STORAGE_KEY,
  applyDocumentLanguage,
} from "../i18n/index.js";
import api from "../services/api.js";
import "./GoogleTranslate.css";

const translationCache = new Map();

const MAX_CACHE_SIZE = 5000;
const BATCH_SIZE = 40;
const SCAN_DELAY = 200;

const TRANSLATABLE_ATTRIBUTES = [
  "placeholder",
  "title",
  "aria-label",
  "alt",
];

// Text nodes inside these elements should not be translated.
const TEXT_SKIP_SELECTOR = [
  "script",
  "style",
  "noscript",
  "code",
  "pre",
  "svg",
  "textarea",
  "input",
  "select",
  "option",
  "[contenteditable='true']",
  ".notranslate",
  "[translate='no']",
  "[data-no-translate]",
  ".google-language-control",
].join(",");

// Attributes on form controls are allowed.
// Only skip elements that should never be translated.
const ATTRIBUTE_SKIP_SELECTOR = [
  "script",
  "style",
  "noscript",
  "code",
  "pre",
  "svg",
  "[contenteditable='true']",
  ".notranslate",
  "[translate='no']",
  "[data-no-translate]",
  ".google-language-control",
].join(",");

const getSavedLanguage = () => {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "hi"
      ? "hi"
      : "en";
  } catch {
    return "en";
  }
};

const shouldSkip = (value) => {
  if (typeof value !== "string") return true;

  const text = value.trim();

  if (!text || text.length < 2) return true;

  if (/^[\d\s+\-().,:/%₹$]+$/.test(text)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return true;
  if (/^(https?:\/\/|data:|blob:)/i.test(text)) return true;
  if (/^[a-f0-9]{24}$/i.test(text)) return true;
  if (/^\/[a-z0-9\-_/]*$/i.test(text)) return true;

  return false;
};

const getCacheKey = (text, language) =>
  `${language}:${text.trim()}`;

function saveCache(key, value) {
  if (translationCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = translationCache.keys().next().value;

    if (oldestKey) {
      translationCache.delete(oldestKey);
    }
  }

  translationCache.set(key, value);
}

function GoogleTranslate({ engineOnly = false }) {
  const { i18n } = useTranslation();

  const [language, setLanguage] = useState(getSavedLanguage);
  const languageRef = useRef(language);

  useEffect(() => {
    let observer;
    let scanTimer;
    let running = false;
    let generation = 0;

    const textRecords = new Map();
    const attributeRecords = new Map();
    const pendingItems = new Map();

    const elementIds = new WeakMap();
    let nextElementId = 1;

    const getElementId = (element) => {
      if (!elementIds.has(element)) {
        elementIds.set(element, nextElementId++);
      }

      return elementIds.get(element);
    };

    const getOriginalText = (node) => {
      const current = node.nodeValue || "";
      const record = textRecords.get(node);

      if (record && current === record.translated) {
        return record.original;
      }

      if (record && current !== record.translated) {
        textRecords.set(node, {
          original: current,
          translated: "",
        });
      } else if (!record) {
        textRecords.set(node, {
          original: current,
          translated: "",
        });
      }

      return current;
    };

    const getOriginalAttribute = (element, attribute) => {
      const current = element.getAttribute(attribute);

      if (current === null) return "";

      let records = attributeRecords.get(element);

      if (!records) {
        records = new Map();
        attributeRecords.set(element, records);
      }

      const record = records.get(attribute);

      if (record && current === record.translated) {
        return record.original;
      }

      if (record && current !== record.translated) {
        records.set(attribute, {
          original: current,
          translated: "",
        });
      } else if (!record) {
        records.set(attribute, {
          original: current,
          translated: "",
        });
      }

      return current;
    };

    const isAllowedNode = (node) => {
      const parent = node.parentElement;

      if (!parent || !parent.isConnected) return false;

      if (parent.closest(TEXT_SKIP_SELECTOR)) {
        return false;
      }

      return true;
    };

    const addTextNode = (node) => {
      if (!isAllowedNode(node)) return;

      const original = getOriginalText(node);

      if (shouldSkip(original)) return;

      const record = textRecords.get(node);

      if (
        record?.translated &&
        node.nodeValue === record.translated
      ) {
        return;
      }

      pendingItems.set(node, {
        type: "text",
        node,
        original,
      });
    };

    const addAttributes = (element) => {
      if (!element.isConnected) return;

      if (element.closest(ATTRIBUTE_SKIP_SELECTOR)) {
        return;
      }

      TRANSLATABLE_ATTRIBUTES.forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;

        const original = getOriginalAttribute(element, attribute);

        if (shouldSkip(original)) return;

        const record = attributeRecords
          .get(element)
          ?.get(attribute);

        if (
          record?.translated &&
          element.getAttribute(attribute) === record.translated
        ) {
          return;
        }

        const key = `${getElementId(element)}:${attribute}`;

        pendingItems.set(key, {
          type: "attribute",
          element,
          attribute,
          original,
        });
      });
    };

    const processPending = async () => {
      if (running || languageRef.current !== "hi") return;

      running = true;

      const currentGeneration = generation;

      try {
        while (
          pendingItems.size > 0 &&
          languageRef.current === "hi" &&
          currentGeneration === generation
        ) {
          const entries = Array.from(pendingItems.entries()).slice(
            0,
            BATCH_SIZE
          );

          const items = entries.map(([, item]) => item);

          entries.forEach(([key]) => {
            pendingItems.delete(key);
          });

          const missing = [
            ...new Set(
              items
                .map((item) => item.original)
                .filter(
                  (original) =>
                    !shouldSkip(original) &&
                    !translationCache.has(
                      getCacheKey(original, "hi")
                    )
                )
            ),
          ];

          if (missing.length > 0) {
            try {
              const response = await api.post("/translate", {
                texts: missing,
                target: "hi",
                source: "en",
              });

              const translations =
                response?.data?.translations ||
                response?.data?.data?.translations;

              if (Array.isArray(translations)) {
                missing.forEach((original, index) => {
                  const translated = translations[index];

                  if (
                    typeof translated === "string" &&
                    translated.trim() &&
                    translated.trim() !== original.trim()
                  ) {
                    saveCache(
                      getCacheKey(original, "hi"),
                      translated.trim()
                    );
                  }
                });
              }
            } catch (error) {
              console.error(
                "Website translation failed:",
                error?.response?.data || error.message
              );

              // Do not retry endlessly. A later DOM update or scan
              // will retry the untranslated content.
            }
          }

          if (currentGeneration !== generation) {
            break;
          }

          items.forEach((item) => {
            const translated = translationCache.get(
              getCacheKey(item.original, "hi")
            );

            if (!translated) return;

            if (item.type === "text") {
              const { node, original } = item;

              if (!node.isConnected) return;
              if (node.nodeValue !== original) return;

              textRecords.set(node, {
                original,
                translated,
              });

              node.nodeValue = translated;
            }

            if (item.type === "attribute") {
              const { element, attribute, original } = item;

              if (!element.isConnected) return;

              if (element.getAttribute(attribute) !== original) {
                return;
              }

              let records = attributeRecords.get(element);

              if (!records) {
                records = new Map();
                attributeRecords.set(element, records);
              }

              records.set(attribute, {
                original,
                translated,
              });

              element.setAttribute(attribute, translated);
            }
          });
        }
      } finally {
        running = false;

        if (
          pendingItems.size > 0 &&
          languageRef.current === "hi" &&
          currentGeneration === generation
        ) {
          scheduleScan();
        }
      }
    };

    const scanPage = () => {
      if (languageRef.current !== "hi") return;

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );

      let node;

      while ((node = walker.nextNode())) {
        addTextNode(node);
      }

      document.body.querySelectorAll("*").forEach((element) => {
        addAttributes(element);
      });

      processPending();
    };

    const scheduleScan = () => {
      clearTimeout(scanTimer);

      scanTimer = setTimeout(() => {
        scanPage();
      }, SCAN_DELAY);
    };

    const restoreEnglish = () => {
      pendingItems.clear();

      textRecords.forEach((record, node) => {
        if (
          node.isConnected &&
          record.translated &&
          node.nodeValue === record.translated
        ) {
          node.nodeValue = record.original;
        }
      });

      attributeRecords.forEach((records, element) => {
        if (!element.isConnected) return;

        records.forEach((record, attribute) => {
          if (
            record.translated &&
            element.getAttribute(attribute) === record.translated
          ) {
            element.setAttribute(attribute, record.original);
          }
        });
      });
    };

    const applyLanguage = (selected) => {
      const safeLanguage = selected === "hi" ? "hi" : "en";

      generation++;
      languageRef.current = safeLanguage;

      setLanguage(safeLanguage);
      applyDocumentLanguage(safeLanguage);

      if (safeLanguage === "hi") {
        scheduleScan();
      } else {
        restoreEnglish();
      }
    };

    const handleLanguageEvent = (event) => {
      applyLanguage(event.detail);
    };

    const handleStorage = (event) => {
      if (event.key === LANGUAGE_STORAGE_KEY) {
        applyLanguage(event.newValue);
      }
    };

    observer = new MutationObserver((mutations) => {
      if (languageRef.current !== "hi") return;

      let shouldScan = false;

      mutations.forEach((mutation) => {
        if (mutation.type === "childList") {
          shouldScan = true;

          mutation.addedNodes.forEach((addedNode) => {
            if (addedNode.nodeType === Node.TEXT_NODE) {
              addTextNode(addedNode);
            }

            if (addedNode.nodeType === Node.ELEMENT_NODE) {
              const walker = document.createTreeWalker(
                addedNode,
                NodeFilter.SHOW_TEXT
              );

              let child;

              while ((child = walker.nextNode())) {
                addTextNode(child);
              }

              addAttributes(addedNode);

              addedNode.querySelectorAll("*").forEach((element) => {
                addAttributes(element);
              });
            }
          });
        }

        if (mutation.type === "characterData") {
          shouldScan = true;
          addTextNode(mutation.target);
        }

        if (mutation.type === "attributes") {
          shouldScan = true;
          addAttributes(mutation.target);
        }
      });

      if (shouldScan) {
        scheduleScan();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRIBUTES,
    });

    window.addEventListener(
      "bundelkhand:language-change",
      handleLanguageEvent
    );

    window.addEventListener("storage", handleStorage);

    applyLanguage(getSavedLanguage());

    return () => {
      generation++;

      observer?.disconnect();

      clearTimeout(scanTimer);

      // Restore original English text before this header unmounts.
      // This prevents already-translated DOM text from being treated
      // as original text when the next page mounts.
      restoreEnglish();

      window.removeEventListener(
        "bundelkhand:language-change",
        handleLanguageEvent
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleChange = async (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    languageRef.current = selected;
    setLanguage(selected);

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selected);
    } catch {
      // Browser storage may be unavailable.
    }

    applyDocumentLanguage(selected);

    try {
      await i18n.changeLanguage(selected);
    } catch (error) {
      console.error("Language update failed:", error);
    }

    window.dispatchEvent(
      new CustomEvent("bundelkhand:language-change", {
        detail: selected,
      })
    );
  };

  if (engineOnly) return null;

  return (
    <div
      className="google-language-control notranslate"
      translate="no"
    >
      <select
        aria-label="Select website language"
        value={language}
        onChange={handleChange}
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </div>
  );
}

export default GoogleTranslate;