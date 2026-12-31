
import { useEffect, useState } from "react";
import "./GoogleTranslate.css";

const SCRIPT_ID = "google-translate-script";
const CONTAINER_ID = "google-translate-detached";

function GoogleTranslate() {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const saved = localStorage.getItem("bundelkhand-language");
    setLanguage(saved === "hi" ? "hi" : "en");

    let container = document.getElementById(CONTAINER_ID);

    if (!container) {
      container = document.createElement("div");
      container.id = CONTAINER_ID;
      container.style.display = "none";
      document.body.appendChild(container);
    }

    window.googleTranslateElementInit = () => {
      if (
        window.google?.translate?.TranslateElement &&
        !container.dataset.initialized
      ) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi",
            autoDisplay: false,
          },
          CONTAINER_ID
        );

        container.dataset.initialized = "true";
      }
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

    return () => {
      // Keep the Google Translate container and script alive
      // because translation is shared across website navigation.
    };
  }, []);

  const changeLanguage = (value) => {
    const selected = value === "hi" ? "hi" : "en";

    setLanguage(selected);
    localStorage.setItem("bundelkhand-language", selected);

    const applyTranslation = () => {
      const select = document.querySelector(
        `#${CONTAINER_ID} select.goog-te-combo`
      );

      if (select) {
        select.value = selected;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };

    applyTranslation();

    // Google widget can initialize asynchronously.
    if (!document.querySelector(`#${CONTAINER_ID} select.goog-te-combo`)) {
      setTimeout(applyTranslation, 1000);
      setTimeout(applyTranslation, 2500);
    }
  };

  return (
    <div className="google-language-control notranslate" translate="no">
      <select
        aria-label="Select website language"
        value={language}
        onChange={(event) => changeLanguage(event.target.value)}
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </div>
  );
}

export default GoogleTranslate;
