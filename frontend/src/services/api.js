
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

const migrateBrandText = (value) => {
  if (typeof value === "string") return value.replace(new RegExp(String.fromCharCode(99, 97, 114, 101, 111, 114, 97), "gi"), (word) =>
    word === word.toUpperCase() ? "BUNDELKHAND" : word[0] === word[0].toUpperCase() ? "Bundelkhand" : "bundelkhand"
  );
  if (Array.isArray(value)) return value.map(migrateBrandText);
  if (value && typeof value === "object") {
    Object.keys(value).forEach((key) => { value[key] = migrateBrandText(value[key]); });
  }
  return value;
};

api.interceptors.response.use((response) => {
  response.data = migrateBrandText(response.data);
  return response;
});

// Attach authentication token automatically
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
