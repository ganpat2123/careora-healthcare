
import api from "./api.js";

// Get complete Services page
export const getServicePage = async () => {
  const response = await api.get("/services");
  return response.data.data;
};

// Get individual service by ID
export const getServiceById = async (id) => {
  const response = await api.get(`/services/${id}`);
  return response.data.data;
};

// Update Services page content in MongoDB
export const updateServicePage = async (content) => {
  const response = await api.put("/services", { content });
  return response.data;
};

// Create Services page content
export const createServicePage = async (content) => {
  const response = await api.post("/services", { content });
  return response.data;
};

export const getServices = getServicePage;
