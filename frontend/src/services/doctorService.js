
import api from "./api.js";

// Doctors API
export const getDoctors = (params = {}) =>
  api.get("/doctors", { params }).then((r) => r.data.data);

export const getDoctor = (id) =>
  api.get(`/doctors/${id}`).then((r) => r.data.data);

// Care Team Page API
export const getClinicianPage = () =>
  api.get("/clinician-page").then((r) => r.data.data);
