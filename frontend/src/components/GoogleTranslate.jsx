import { useEffect, useState } from "react";
import "./GoogleTranslate.css";

const STORAGE_KEY = "bundelkhand-language";
const CONTAINER_ID = "bundelkhand-google-translate";
const SCRIPT_ID = "bundelkhand-google-translate-script";

const getLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
};

function setGoogTransCookie(lang) {
  const value = lang === "hi" ? "/en/hi" : "/en/en";
  const host = window.location.hostname;
  document.cookie = `googtrans=${value}; path=/; SameSite=Lax`;
  if (host && host !== "localhost" && host !== "127.0.0.1") {
    document.cookie = `googtrans=${value}; path=/; domain=.${host}; SameSite=Lax`;
    document.cookie = `googtrans=${value}; path=/; domain=${host}; SameSite=Lax`;
  }
}

function triggerCombo(lang) {
  const combo = document.querySelector(`#${CONTAINER_ID} select.goog-te-combo`);
  if (!combo) return false;
  const targetValue = lang === "hi" ? "hi" : "en";
  combo.value = targetValue;
  combo.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

function TranslationEngine() {
  useEffect(() => {
    const lang = getLanguage();
    setGoogTransCookie(lang);

    let container = document.getElementById(CONTAINER_ID);
    if (!container) {
      container = document.createElement("div");
      container.id = CONTAINER_ID;
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.opacity = "0";
      container.style.pointerEvents = "none";
      document.body.appendChild(container);
    }

    const applyLanguage = (targetLang) => {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        const ok = triggerCombo(targetLang);
        if (ok || attempts >= 20) {
          clearInterval(timer);
        }
      }, 300);
    };

    window.googleTranslateElementInit = () => {
      if (
        container.dataset.initialized === "true" ||
        !window.google?.translate?.TranslateElement
      ) {
        return;
      }

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false,
        },
        CONTAINER_ID
      );
      container.dataset.initialized = "true";

      if (getLanguage() === "hi") {
        applyLanguage("hi");
      }
    };

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
  }, []);

  return null;
}

function GoogleTranslate({ engineOnly = false }) {
  const [language, setLanguage] = useState(getLanguage);

  if (engineOnly) return <TranslationEngine />;

  const handleChange = (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";
    if (selected === language) return;

    try {
      localStorage.setItem(STORAGE_KEY, selected);
    } catch {
      // Ignore storage errors
    }

    setLanguage(selected);
    setGoogTransCookie(selected);
    triggerCombo(selected);

    // Reload cleanly so Google Translate translates the full page without React DOM conflicts
    setTimeout(() => {
      window.location.reload();
    }, 150);
  };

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
