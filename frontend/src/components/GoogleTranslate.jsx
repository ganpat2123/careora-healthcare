
import { useEffect, useState } from "react";
import {
  LANGUAGE_STORAGE_KEY,
} from "../i18n/index.js";
import "./GoogleTranslate.css";

const SCRIPT_ID = "google-translate-script";
const ELEMENT_ID = "google_translate_element";

const getSavedLanguage = () => {
  const match = document.cookie.match(
    /(?:^|;\s*)googtrans=([^;]+)/
  );

  if (match) {
    return decodeURIComponent(match[1]).endsWith("/hi")
      ? "hi"
      : "en";
  }

  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "hi"
      ? "hi"
      : "en";
  } catch {
    return "en";
  }
};

function GoogleTranslate() {
  const [language, setLanguage] = useState(getSavedLanguage);

  useEffect(() => {
    // Keep Google's widget outside the React-managed DOM.
    let translateElement = document.getElementById(ELEMENT_ID);

    if (!translateElement) {
      translateElement = document.createElement("div");
      translateElement.id = ELEMENT_ID;
      translateElement.setAttribute("aria-hidden", "true");
      document.body.appendChild(translateElement);
    }

    const initializeGoogleTranslate = () => {
      if (
        !window.google?.translate?.TranslateElement ||
        translateElement.dataset.initialized === "true"
      ) {
        return;
      }

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false,
        },
        ELEMENT_ID
      );

      translateElement.dataset.initialized = "true";
    };

    window.googleTranslateElementInit = initializeGoogleTranslate;

    if (window.google?.translate?.TranslateElement) {
      initializeGoogleTranslate();
    } else if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");

      script.id = SCRIPT_ID;
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;

      script.onerror = () => {
        console.error("Google Translate script could not load.");
      };

      document.body.appendChild(script);
    }

    return () => {
      // Do not remove Google's shared script or widget here.
      // This avoids breaking React StrictMode initialization.
    };
  }, []);

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;

    setLanguage(nextLanguage);

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch (error) {
      console.error("Unable to save language:", error);
    }

    // Google Translate reads this cookie on page load.
    const translateCookie = `/en/${nextLanguage}`;

    document.cookie =
      `googtrans=${translateCookie};path=/;max-age=31536000;SameSite=Lax`;

    // Also set a host-scoped cookie.
    document.cookie =
      `googtrans=${translateCookie};path=/;domain=${window.location.hostname};max-age=31536000;SameSite=Lax`;

    // Reload so Google Translate initializes with the selected language.
    window.location.reload();
  };

  return (
    <div className="google-language-control" translate="no">
      <select
        value={language}
        onChange={handleLanguageChange}
        aria-label="Select website language"
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </div>
  );
}

export default GoogleTranslate;
