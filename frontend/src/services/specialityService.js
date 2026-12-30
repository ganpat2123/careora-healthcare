
import api from "./api.js";

export const getSpecialities = async () => {
  const response = await api.get("/specialities");
  return response.data.data.content;
};

// Get individual speciality details
export const getSpecialityById = async (id) => {
  const response = await api.get(`/specialities/${id}`);
  return response.data.data;
};
