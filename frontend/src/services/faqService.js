
import api from "./api.js";

export const getFAQs = async () => {
  const response = await api.get("/faqs");
  return response.data.data;
};
