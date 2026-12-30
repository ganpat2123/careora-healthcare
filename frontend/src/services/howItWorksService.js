import api from "./api.js";

export const getHowItWorksPage = async () => {
  const response = await api.get("/how-it-works");
  return response.data.data;
};

export const updateHowItWorksPage = async (content) => {
  const response = await api.put("/how-it-works", { content });
  return response.data;
};