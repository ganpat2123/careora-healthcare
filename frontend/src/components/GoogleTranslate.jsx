
import { useEffect, useState } from "react";
import "./GoogleTranslate.css";

const STORAGE_KEY = "bundelkhand-language";
const CONTAINER_ID = "google_translate_element";
const SCRIPT_ID = "google-translate-script";

function clearGoogleTranslateCookie() {
  const hostname = window.location.hostname;

  document.cookie =
    "googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";

  document.cookie =
    `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${hostname}`;

  document.cookie =
    `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${hostname}`;
}

function setGoogleTranslateCookie(language) {
  const value = language === "hi" ? "/en/hi" : "/en/en";
  const hostname = window.location.hostname;

  document.cookie = `googtrans=${value};path=/`;
  document.cookie = `googtrans=${value};path=/;domain=${hostname}`;
}

function getOrCreateTranslateContainer() {
  let element = document.getElementById(CONTAINER_ID);

  if (!element) {
    element = document.createElement("div");
    element.id = CONTAINER_ID;
    element.className = "google-translate-hidden notranslate";
    element.setAttribute("aria-hidden", "true");
    element.setAttribute("translate", "no");
    document.body.appendChild(element);
  }

  return element;
}

function initGoogleTranslate() {
  if (!window.google?.translate?.TranslateElement) return;

  const element = getOrCreateTranslateContainer();

  if (element.dataset.initialized === "true") return;

  element.dataset.initialized = "true";

  new window.google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: "en,hi",
      autoDisplay: false,
      multilanguagePage: true,
      layout:
        window.google.translate.TranslateElement.InlineLayout.SIMPLE,
    },
    CONTAINER_ID
  );
}

function GoogleTranslate() {
  const [language, setLanguage] = useState(
    () => localStorage.getItem(STORAGE_KEY) || "en"
  );

  useEffect(() => {
    getOrCreateTranslateContainer();
    window.googleTranslateElementInit = initGoogleTranslate;

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      initGoogleTranslate();
    }
  }, []);

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;

    localStorage.setItem(STORAGE_KEY, selectedLanguage);
    setLanguage(selectedLanguage);

    if (selectedLanguage === "en") {
      clearGoogleTranslateCookie();
    } else {
      setGoogleTranslateCookie("hi");
    }

    window.location.reload();
  };

  return (
    <div className="google-language-control notranslate" translate="no">
      <select
        aria-label="Select website language"
        value={language}
        onChange={handleLanguageChange}
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </div>
  );
}

export default GoogleTranslate;
