import api from "./api.js";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export const resolveBannerImageUrl = (imageUrl) => {
  if (!imageUrl) return "";
  if (/^(https?:|data:|blob:)/i.test(imageUrl)) return imageUrl;
  return `${API_ORIGIN}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

export const getActiveHeroBanners = async () => {
  const response = await api.get("/hero-banners/active");
  return response.data.data || [];
};

export const getAllHeroBanners = async (params = {}) => {
  const response = await api.get("/hero-banners", { params });
  return response.data.data || [];
};

export const getHeroBannerById = async (id) => {
  const response = await api.get(`/hero-banners/${id}`);
  return response.data.data;
};

export const uploadHeroBannerImage = async (file, onProgress) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post("/hero-banners/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const pct = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(pct);
      }
    },
  });
  return response.data.data;
};

export const createHeroBanner = async (data) => {
  const response = await api.post("/hero-banners", data);
  return response.data;
};

export const updateHeroBanner = async (id, data) => {
  const response = await api.put(`/hero-banners/${id}`, data);
  return response.data;
};

export const toggleHeroBannerStatus = async (id, isActive) => {
  const response = await api.patch(`/hero-banners/${id}/status`, { isActive });
  return response.data;
};

export const updateHeroBannerOrder = async (id, displayOrder) => {
  const response = await api.patch(`/hero-banners/${id}/order`, {
    displayOrder,
  });
  return response.data;
};

export const deleteHeroBanner = async (id) => {
  const response = await api.delete(`/hero-banners/${id}`);
  return response.data;
};
