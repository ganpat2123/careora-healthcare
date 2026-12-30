
import { useEffect, useState } from "react";
import "./GoogleTranslate.css";

const STORAGE_KEY = "bundelkhand-language";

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

function removeGoogleTranslateBanner() {
  document
    .querySelectorAll(
      ".goog-te-banner-frame, iframe.goog-te-banner-frame, .goog-te-balloon-frame, #goog-gt-tt"
    )
    .forEach((element) => {
      element.style.setProperty("display", "none", "important");
      element.style.setProperty("visibility", "hidden", "important");
    });

  if (document.body && document.body.style.top !== "0px") {
    document.body.style.setProperty("top", "0px", "important");
  }

  document.documentElement.style.setProperty(
    "margin-top",
    "0px",
    "important"
  );
}

function GoogleTranslate() {
  const [language, setLanguage] = useState(
    localStorage.getItem(STORAGE_KEY) || "en"
  );

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;

      const element = document.getElementById(
        "google_translate_element"
      );

      if (!element || element.dataset.initialized === "true") return;

      element.dataset.initialized = "true";

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false,
          multilanguagePage: true,
          layout:
            window.google.translate.TranslateElement
              .InlineLayout.SIMPLE,
        },
        "google_translate_element"
      );

      removeGoogleTranslateBanner();
    };

    if (!document.querySelector("#google-translate-script")) {
      const script = document.createElement("script");

      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;

      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }

    const observer = new MutationObserver(() => {
      removeGoogleTranslateBanner();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    removeGoogleTranslateBanner();

    return () => {
      observer.disconnect();
    };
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
    <>
      <div className="google-language-control">
        <select
          aria-label="Select website language"
          value={language}
          onChange={handleLanguageChange}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
      </div>

      <div
        id="google_translate_element"
        className="google-translate-hidden"
      />
    </>
  );
}

export default GoogleTranslate;
