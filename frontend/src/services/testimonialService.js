import api from "./api.js";
export const getTestimonials = () =>
  api.get("/testimonials").then((r) => r.data.data);
