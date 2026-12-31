import { useTranslation } from "react-i18next";
import { LANGUAGE_STORAGE_KEY, applyDocumentLanguage } from "../i18n/index.js";
import "./GoogleTranslate.css";

function GoogleTranslate({ engineOnly = false }) {
  const { i18n } = useTranslation();

  // No external Google Translate script, DOM replacement, or MutationObserver.
  // Keeps engineOnly prop as a safe no-op for backward compatibility with App.jsx.
  if (engineOnly) return null;

  const language = i18n.language === "hi" ? "hi" : "en";

  const handleChange = (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selected);
    } catch {
      // Ignore storage errors
    }

    applyDocumentLanguage(selected);
    i18n.changeLanguage(selected);

    window.dispatchEvent(
      new CustomEvent("bundelkhand:language-change", {
        detail: selected,
      })
    );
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
