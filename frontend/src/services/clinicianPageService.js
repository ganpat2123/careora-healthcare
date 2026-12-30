
import api from "./api.js";

export const getClinicianPage = async () => {
  const response = await api.get("/clinician-page");
  return response.data.data;
};

export const updateClinicianPage = async (content) => {
  const response = await api.put("/clinician-page", { content });
  return response.data;
};
