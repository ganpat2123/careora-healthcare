
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";

import App from "./App.jsx";
import "./index.css";
import "./styles/healthcare-theme.css";

function GoogleTranslate() {
  return null;
}

createRoot(document.getElementById("root")).render(
  <>
    <App />
  </>
);
