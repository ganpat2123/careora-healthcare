import api from "./api.js";

export const getDoctorDashboard = () =>
  api.get("/doctor-panel/dashboard").then((r) => r.data.data);

export const getDoctorEnquiries = (params = {}) =>
  api.get("/doctor-panel/enquiries", { params }).then((r) => r.data);

export const getDoctorEnquiryById = (id) =>
  api.get(`/doctor-panel/enquiries/${id}`).then((r) => r.data.data);

export const getDoctorAppointments = (params = {}) =>
  api.get("/doctor-panel/appointments", { params }).then((r) => r.data);

export const updateDoctorEnquiryStatus = (id, data) =>
  api.patch(`/doctor-panel/enquiries/${id}/status`, data).then((r) => r.data);

export const addDoctorFollowUpNote = (id, note) =>
  api
    .post(`/doctor-panel/enquiries/${id}/follow-up-notes`, { note })
    .then((r) => r.data);

export const getDoctorProfile = () =>
  api.get("/doctor-panel/profile").then((r) => r.data.data);

export const updateDoctorProfile = (data) =>
  api.patch("/doctor-panel/profile", data).then((r) => r.data.data);