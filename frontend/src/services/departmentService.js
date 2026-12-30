import api from "./api.js";
export const getDepartments = () =>
  api.get("/departments").then((r) => r.data.data);
