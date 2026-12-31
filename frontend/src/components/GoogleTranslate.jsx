
import { useEffect } from "react";
import "./GoogleTranslate.css";

const SCRIPT_ID = "gtranslate-widget-script";

function GoogleTranslate() {
  useEffect(() => {
    window.gtranslateSettings = {
      default_language: "en",
      languages: ["en", "hi"],
      wrapper_selector: ".gtranslate_wrapper",
    };

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js";
      script.defer = true;
      document.body.appendChild(script);
    }

    return undefined;
  }, []);

  return (
    <div
      className="google-language-control gtranslate_wrapper"
      translate="no"
    />
  );
}

export default GoogleTranslate;
