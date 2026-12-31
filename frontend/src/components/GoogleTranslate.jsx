
import { useEffect, useState } from "react";
import i18n, {
  LANGUAGE_STORAGE_KEY,
  applyDocumentLanguage,
} from "../i18n/index.js";
import "./GoogleTranslate.css";

const getLanguage = () => {
  const current = i18n.resolvedLanguage || i18n.language;
  return current === "hi" ? "hi" : "en";
};

function GoogleTranslate() {
  const [language, setLanguage] = useState(getLanguage);

  useEffect(() => {
    const handleLanguageChanged = (lang) => {
      const selected = lang === "hi" ? "hi" : "en";
      setLanguage(selected);
      applyDocumentLanguage(selected);
    };

    i18n.on("languageChanged", handleLanguageChanged);

    // Apply the current language when the component mounts.
    handleLanguageChanged(getLanguage());

    return () => {
      i18n.off("languageChanged", handleLanguageChanged);
    };
  }, []);

  const handleChange = async (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selected);
    } catch {
      // Continue even if localStorage is unavailable.
    }

    await i18n.changeLanguage(selected);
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
