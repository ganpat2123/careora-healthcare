import api from "./api.js";

let cachedSettingsPromise = null;

export const getSiteSettings = async (forceRefresh = false) => {
  if (!forceRefresh && cachedSettingsPromise) {
    return cachedSettingsPromise;
  }
  cachedSettingsPromise = api
    .get("/site-settings")
    .then((r) => r.data.data || null)
    .catch(() => null);
  return cachedSettingsPromise;
};

export const updateSiteSettings = async (data) => {
  const response = await api.put("/site-settings", data);
  cachedSettingsPromise = Promise.resolve(response.data.data);
  return response.data;
};
