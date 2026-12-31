
import { useState } from "react";
import i18n, {
  LANGUAGE_STORAGE_KEY,
  applyDocumentLanguage,
} from "../i18n/index.js";
import "./GoogleTranslate.css";

function GoogleTranslate() {
  const getCurrentLanguage = () => {
    const language = i18n.resolvedLanguage || i18n.language;
    return language?.startsWith("hi") ? "hi" : "en";
  };

  const [language, setLanguage] = useState(getCurrentLanguage);

  const handleLanguageChange = async (event) => {
    const nextLanguage = event.target.value;

    setLanguage(nextLanguage);

    try {
      await i18n.changeLanguage(nextLanguage);
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
      applyDocumentLanguage(nextLanguage);
    } catch (error) {
      console.error("Unable to change website language:", error);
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
