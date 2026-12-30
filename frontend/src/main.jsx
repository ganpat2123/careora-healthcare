
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";

import "./i18n/index.js";
import App from "./App.jsx";
import "./index.css";
import "./styles/healthcare-theme.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
  </>
);
