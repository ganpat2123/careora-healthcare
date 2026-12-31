import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://careora-healthcare.onrender.com/api"
    : "http://localhost:5000/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Existing brand text migration.
const migrateBrandText = (value) => {
  if (typeof value === "string") {
    return value.replace(/careora/gi, (word) => {
      if (word === word.toUpperCase()) {
        return "BUNDELKHAND";
      }

      if (word[0] === word[0].toUpperCase()) {
        return "Bundelkhand";
      }

      return "bundelkhand";
    });
  }

  if (Array.isArray(value)) {
    return value.map(migrateBrandText);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        migrateBrandText(item),
      ])
    );
  }

  return value;
};

// Response interceptor.
api.interceptors.response.use(
  (response) => {
    response.data = migrateBrandText(response.data);
    return response;
  },
  (error) => {
    console.error(
      "API Error:",
      error?.response?.data || error.message
    );

    return Promise.reject(error);
  }
);

// Request interceptor.
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("bundelkhand-token") ||
      sessionStorage.getItem("bundelkhand-token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;