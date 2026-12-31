import { useTranslation } from "react-i18next";
import { LANGUAGE_STORAGE_KEY, applyDocumentLanguage } from "../i18n/index.js";
import "./GoogleTranslate.css";

function GoogleTranslate({ engineOnly = false }) {
  const { i18n, t } = useTranslation();

  // Pure react-i18next only — no Google Translate script, cookies, reload, or DOM mutation.
  if (engineOnly) return null;

  const language = (i18n.resolvedLanguage || i18n.language || "en").startsWith("hi") ? "hi" : "en";

  const handleChange = async (event) => {
    const selected = event.target.value === "hi" ? "hi" : "en";

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selected);
    } catch {

      // Ignore storage errors
    }
    applyDocumentLanguage(selected);
    await i18n.changeLanguage(selected);

    window.dispatchEvent(
      new CustomEvent("bundelkhand:language-change", {
        detail: selected
      })
    );
  };

  return (
    <div className="google-language-control notranslate" translate="no">
      <select
        aria-label={t("Select website language")}
        value={language}
        onChange={handleChange}
      >
        <option value="en">{t("English")}</option>
        <option value="hi">हिन्दी</option>
      </select>
    </div>);

}

export default GoogleTranslate;