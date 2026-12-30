
import api from "./api.js";

// Get website settings
export const getWebsiteSettings = async () => {
  const response = await api.get("/site-settings");
  return response.data.data;
};

// Get Home page content
export const getHomePageContent = async () => {
  const response = await api.get("/home");
  return response.data.data;
};

// Get Home page document
export const getHomePageDocument = async () => {
  const response = await api.get("/home");
  return response.data.data;
};
