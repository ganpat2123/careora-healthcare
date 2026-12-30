import { useTranslation } from "react-i18next";
import { LANGUAGE_STORAGE_KEY } from "../i18n/index.js";
import "./GoogleTranslate.css";

function GoogleTranslate() {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage === "hi" || i18n.language === "hi" ? "hi" : "en";

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLanguage);
    } catch {
      // ignore storage errors
    }

    i18n.changeLanguage(selectedLanguage);
  };

  return (
    <div className="google-language-control">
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
