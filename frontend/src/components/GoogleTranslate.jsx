import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LANGUAGE_STORAGE_KEY } from "../i18n/index.js";
import "./GoogleTranslate.css";

const CONTAINER_ID = "google_translate_element";
const SCRIPT_ID = "google-translate-script";

function setGoogleTranslateCookie(language) {
  const hostname = window.location.hostname;

  if (language === "en") {
    document.cookie =
      "googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    document.cookie =
      `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${hostname}`;
    document.cookie =
      `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${hostname}`;
    return;
  }

  document.cookie = "googtrans=/en/hi;path=/";
  document.cookie = `googtrans=/en/hi;path=/;domain=${hostname}`;
}

function getOrCreateDetachedContainer() {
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

  const element = getOrCreateDetachedContainer();
  if (element.dataset.initialized === "true") return;

  element.dataset.initialized = "true";

  new window.google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: "en,hi",
      autoDisplay: false,
      multilanguagePage: true,
    },
    CONTAINER_ID
  );
}

function GoogleTranslate() {
  const { i18n, t } = useTranslation();
  const language =
    i18n.resolvedLanguage === "hi" || i18n.language === "hi" ? "hi" : "en";

  useEffect(() => {
    getOrCreateDetachedContainer();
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
    const selectedLanguage = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLanguage);
    } catch {
      // ignore storage errors
    }

    i18n.changeLanguage(selectedLanguage);
    setGoogleTranslateCookie(selectedLanguage);
    window.location.reload();
  };

  return (
    <div className="google-language-control notranslate" translate="no">
      <select
        aria-label={t("Select website language")}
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
