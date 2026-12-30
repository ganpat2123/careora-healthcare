import api from "./api.js";
export const getBlogs = () => api.get("/blogs").then((r) => r.data.data);
export const getBlog = (id) => api.get(`/blogs/${id}`).then((r) => r.data.data);
