
import api from "./api.js";

export const getHealthNotes = async () => {
  const response = await api.get("/health-notes");
  return response.data.data;
};

export const getHealthNote = async (slug) => {
  const response = await api.get(
    `/health-notes/${encodeURIComponent(slug)}`
  );

  return response.data.data;
};

export const getPatientStories = async () => {
  const response = await api.get("/patient-stories");
  return response.data.data;
};

export const getPatientStory = async (id) => {
  const response = await api.get(`/patient-stories/${id}`);
  return response.data.data;
};
