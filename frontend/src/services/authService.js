
import api from "./api.js";

export const register = (details) =>
  api.post("/auth/register", details).then((response) => response.data);

export const login = ({ rememberMe, ...credentials }) =>
  api.post("/auth/login", credentials).then((response) => response.data);

export const getCurrentUser = () =>
  api.get("/auth/me").then((response) => response.data.data);

export const logout = () =>
  api.post("/auth/logout").then((response) => response.data);

export const forgotPassword = (email) =>
  api.post("/auth/forgot-password", { email });
