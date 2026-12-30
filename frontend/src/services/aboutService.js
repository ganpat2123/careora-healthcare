import api from "./api.js";

export const getAboutPage = () =>
  api.get("/about").then((response) => response.data.data);
