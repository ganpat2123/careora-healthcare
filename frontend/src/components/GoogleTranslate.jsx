
import { useEffect, useState } from "react";
import i18n, {
  LANGUAGE_STORAGE_KEY,
  applyDocumentLanguage,
} from "../i18n/index.js";
import "./GoogleTranslate.css";

function GoogleTranslate() {
  const getCurrentLanguage = () => {
    const current = i18n.resolvedLanguage || i18n.language;
    return current?.startsWith("hi") ? "hi" : "en";
  };

  const [language, setLanguage] = useState(getCurrentLanguage);

  useEffect(() => {
    const syncLanguage = (nextLanguage) => {
      setLanguage(nextLanguage?.startsWith("hi") ? "hi" : "en");
    };

    i18n.on("languageChanged", syncLanguage);

    return () => {
      i18n.off("languageChanged", syncLanguage);
    };
  }, []);

  const handleLanguageChange = async (event) => {
    const nextLanguage = event.target.value;

    try {
      await i18n.changeLanguage(nextLanguage);

      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
      applyDocumentLanguage(nextLanguage);
      setLanguage(nextLanguage);

      // Remove old Google Translate cookies.
      document.cookie =
        "googtrans=;path=/;max-age=0;SameSite=Lax";

      document.cookie =
        `googtrans=;path=/;domain=${window.location.hostname};max-age=0;SameSite=Lax`;
    } catch (error) {
      console.error("Unable to change language:", error);
      setLanguage(getCurrentLanguage());
    }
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
