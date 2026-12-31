
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LANGUAGE_STORAGE_KEY,
  applyDocumentLanguage,
} from "../i18n/index.js";
import api from "../services/api.js";
import "./GoogleTranslate.css";

const translationCache = new Map();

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
  const text = String(value || "").trim();

  if (!text || text.length < 2) return true;
  if (/^[\d\s+\-().,:/%₹$]+$/.test(text)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return true;
  if (/^https?:\/\//i.test(text)) return true;
  if (/^[a-f0-9]{24}$/i.test(text)) return true;

  return false;
};

function GoogleTranslate({ engineOnly = false }) {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState(getSavedLanguage);
  const languageRef = useRef(language);

  useEffect(() => {
    let observer;
    let scanTimer;
    let batchTimer;
    let running = false;

    const originalTexts = new WeakMap();
    const pendingNodes = new Set();

    const getOriginalText = (node) => {
      const current = node.nodeValue || "";
      const record = originalTexts.get(node);

      if (record && current === record.translated) {
        return record.original;
      }

      if (record && current !== record.translated) {
        originalTexts.set(node, {
          original: current,
          translated: "",
        });
      } else if (!record) {
        originalTexts.set(node, {
          original: current,
          translated: "",
        });
      }

      return current;
    };

    const isAllowedNode = (node) => {
      const parent = node.parentElement;

      if (!parent || !parent.isConnected) return false;

      if (
        parent.closest(
          [
            "script",
            "style",
            "noscript",
            "code",
            "pre",
            "svg",
            "textarea",
            "input",
            "[contenteditable='true']",
            ".notranslate",
            "[translate='no']",
            "[data-no-translate]",
          ].join(",")
        )
      ) {
        return false;
      }

      return true;
    };

    const scanPage = () => {
      if (languageRef.current !== "hi") return;

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );

      let node;

      while ((node = walker.nextNode())) {
        if (!isAllowedNode(node)) continue;

        const original = getOriginalText(node);

        if (shouldSkip(original)) continue;

        const record = originalTexts.get(node);

        if (record?.translated && node.nodeValue === record.translated) {
          continue;
        }

        pendingNodes.add(node);
      }

      scheduleBatch();
    };

    const scheduleScan = () => {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(scanPage, 150);
    };

    const translateBatch = async () => {
      if (running || languageRef.current !== "hi") return;

      running = true;

      try {
        while (pendingNodes.size && languageRef.current === "hi") {
          const nodes = Array.from(pendingNodes).slice(0, 40);

          nodes.forEach((node) => pendingNodes.delete(node));

          const originals = nodes.map(getOriginalText);

          const uniqueTexts = [
            ...new Set(originals.filter((text) => !shouldSkip(text))),
          ];

          const missing = uniqueTexts.filter(
            (text) => !translationCache.has(text)
          );

          if (missing.length) {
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
                    translated.trim()
                  ) {
                    translationCache.set(
                      original,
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
            }
          }

          nodes.forEach((node, index) => {
            if (!node.isConnected) return;
            if (languageRef.current !== "hi") return;

            const original = originals[index];
            const translated = translationCache.get(original);

            if (!translated) return;

            // Do not overwrite text changed by React in the meantime.
            if (node.nodeValue !== original) return;

            originalTexts.set(node, {
              original,
              translated,
            });

            // Change only the text node, never its parent or children.
            node.nodeValue = translated;
          });
        }
      } finally {
        running = false;

        if (pendingNodes.size && languageRef.current === "hi") {
          scheduleBatch();
        }
      }
    };

    const scheduleBatch = () => {
      clearTimeout(batchTimer);
      batchTimer = setTimeout(translateBatch, 100);
    };

    const restoreEnglish = () => {
      pendingNodes.clear();

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );

      let node;

      while ((node = walker.nextNode())) {
        const record = originalTexts.get(node);

        if (record && node.nodeValue === record.translated) {
          node.nodeValue = record.original;
        }
      }
    };

    const applyLanguage = (selected) => {
      const safeLanguage = selected === "hi" ? "hi" : "en";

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

    observer = new MutationObserver(() => {
      if (languageRef.current === "hi") {
        scheduleScan();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    window.addEventListener(
      "bundelkhand:language-change",
      handleLanguageEvent
    );

    window.addEventListener("storage", handleStorage);

    applyLanguage(getSavedLanguage());

    return () => {
      observer?.disconnect();
      clearTimeout(scanTimer);
      clearTimeout(batchTimer);

      window.removeEventListener(
        "bundelkhand:language-change",
        handleLanguageEvent
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleChange = async (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    setLanguage(selected);
    languageRef.current = selected;

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selected);
    } catch {
      // Browser storage may be unavailable.
    }

    applyDocumentLanguage(selected);

    try {
      await i18n.changeLanguage(selected);
    } catch (error) {
      console.error("Language preference update failed:", error);
    }

    window.dispatchEvent(
      new CustomEvent("bundelkhand:language-change", {
        detail: selected,
      })
    );
  };

  if (engineOnly) return null;

  return (
    <div className="google-language-control notranslate" translate="no">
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
