
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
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

function applyGoogleLanguage(language) {
  const combo = document.querySelector(
    `#${CONTAINER_ID} select.goog-te-combo`
  );

  if (!combo) return false;

  const value = language === "hi" ? "hi" : "";
  if (combo.value !== value) {
    combo.value = value;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
  }

  return true;
}

function TranslationEngine() {
  const location = useLocation();

  useEffect(() => {
    let container = document.getElementById(CONTAINER_ID);

    if (!container) {
      container = document.createElement("div");
      container.id = CONTAINER_ID;
      container.style.position = "fixed";
      container.style.left = "-10000px";
      container.style.top = "0";
      container.style.width = "1px";
      container.style.height = "1px";
      container.style.overflow = "hidden";
      document.body.appendChild(container);
    }

    let timers = [];

    const applyWithRetry = (language) => {
      timers.forEach(clearTimeout);
      timers = [];

      [300, 800, 1500, 2500].forEach((delay) => {
        timers.push(
          setTimeout(() => applyGoogleLanguage(language), delay)
        );
      });
    };

    window.googleTranslateElementInit = () => {
      if (
        container.dataset.initialized === "true" ||
        !window.google?.translate?.TranslateElement
      ) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false,
        },
        CONTAINER_ID
      );

      container.dataset.initialized = "true";
      applyWithRetry(getLanguage());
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

    const handleLanguageChange = (event) => {
      applyWithRetry(event.detail === "hi" ? "hi" : "en");
    };

    window.addEventListener(
      "bundelkhand:language-change",
      handleLanguageChange
    );

    return () => {
      window.removeEventListener(
        "bundelkhand:language-change",
        handleLanguageChange
      );
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const language = getLanguage();

    const timers = [400, 1000, 1800].map((delay) =>
      setTimeout(() => applyGoogleLanguage(language), delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [location.pathname, location.search]);

  return null;
}

function GoogleTranslate({ engineOnly = false }) {
  const [language, setLanguage] = useState(getLanguage);

  useEffect(() => {
    const syncLanguage = (event) => {
      setLanguage(event.detail === "hi" ? "hi" : "en");
    };

    window.addEventListener(
      "bundelkhand:language-change",
      syncLanguage
    );

    return () =>
      window.removeEventListener(
        "bundelkhand:language-change",
        syncLanguage
      );
  }, []);

  const handleChange = (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(STORAGE_KEY, selected);
    } catch {
      // Ignore storage errors
    }

    setLanguage(selected);

    window.dispatchEvent(
      new CustomEvent("bundelkhand:language-change", {
        detail: selected,
      })
    );
  };

  if (engineOnly) return <TranslationEngine />;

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
