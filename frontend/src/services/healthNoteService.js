
import api from "./api.js";

export const getHealthNotes = async (params = {}) => {
  const response = await api.get("/health-notes", { params });
  return response.data.data;
};

export const getHealthNote = async (id) => {
  const response = await api.get(`/health-notes/${id}`);
  return response.data.data;
};
