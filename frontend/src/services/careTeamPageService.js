import api from "./api.js";

export const getCareTeamPage = async () => {
  const response = await api.get("/care-team-page");
  return response.data.data;
};

export const initializeCareTeamPage = async (content) => {
  const response = await api.post("/care-team-page/initialize", {
    content,
  });

  return response.data;
};

export const updateCareTeamPage = async (content) => {
  const response = await api.put("/care-team-page", {
    content,
  });

  return response.data;
};