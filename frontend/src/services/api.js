import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

const migrateBrandText = (value) => {
  if (typeof value === "string") {
    return value.replace(/careora/gi, (word) => {
      if (word === word.toUpperCase()) return "BUNDELKHAND";
      if (word[0] === word[0].toUpperCase()) return "Bundelkhand";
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

api.interceptors.response.use(
  (response) => {
    response.data = migrateBrandText(response.data);
    return response;
  },
  (error) => Promise.reject(error)
);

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