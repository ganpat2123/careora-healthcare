
import api from "./api.js";

export const getAdminOverview = () =>
  api.get("/admin/overview").then((r) => r.data.data);

export const getAdminEnquiries = (params = {}) =>
  api.get("/admin/enquiries", { params }).then((r) => r.data);

export const getAdminEnquiryById = (id) =>
  api.get(`/admin/enquiries/${id}`).then((r) => r.data.data);

export const assignEnquiryDoctor = (id, data) =>
  api.patch(`/admin/enquiries/${id}/assign`, data).then((r) => r.data);

export const updateAdminEnquiryStatus = (id, data) =>
  api.patch(`/admin/enquiries/${id}/status`, data).then((r) => r.data);

export const addAdminEnquiryRemark = (id, note) =>
  api.post(`/admin/enquiries/${id}/remarks`, { note }).then((r) => r.data);

export const getAdminEnquiryHistory = (id) =>
  api.get(`/admin/enquiries/${id}/history`).then((r) => r.data.data);

export const getAdminDoctors = () =>
  api.get("/admin/doctors").then((r) => r.data.data);

export const createAdminDoctor = (data) =>
  api.post("/admin/doctors", data).then((r) => r.data);

export const updateAdminDoctor = (id, data) =>
  api.patch(`/admin/doctors/${id}`, data).then((r) => r.data);

export const linkDoctorUser = (doctorId, userId) =>
  api
    .patch(`/admin/doctors/${doctorId}/link-user`, { userId })
    .then((r) => r.data);

// Create Doctor Login Account
export const createAdminDoctorAccount = (doctorId, accountData) =>
  api
    .post(`/admin/doctors/${doctorId}/create-account`, accountData)
    .then((r) => r.data);

export const getAdminUsers = (params = {}) =>
  api.get("/admin/users", { params }).then((r) => r.data.data);

export const updateAdminUser = (id, data) =>
  api.patch(`/admin/users/${id}`, data).then((r) => r.data);

// Image Upload
export const uploadContentImage = async (file, onProgress) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post("/admin/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        onProgress(
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
      }
    },
  });

  return response.data.data;
};

// ========================================
// PAGE & CONTENT MANAGEMENT APIs
// ========================================

// Home
export const getHomeContent = () =>
  api.get("/home").then((r) => r.data.data);

export const updateHomeContent = (data) =>
  api.put("/home", data).then((r) => r.data);

// About
export const getAboutContent = () =>
  api.get("/about").then((r) => r.data.data);

export const updateAboutContent = (data) =>
  api.put("/about", data).then((r) => r.data);

// Services
export const getServicesContent = () =>
  api.get("/services").then((r) => r.data.data);

export const updateServicesContent = (data) =>
  api.put("/services", data).then((r) => r.data);

// Specialities
// Return the complete response so the page can normalize
// different backend response structures without losing data.
export const getSpecialitiesContent = async () => {
  const response = await api.get("/specialities");
  return response.data;
};

export const updateSpecialitiesContent = (data) =>
  api.put("/specialities", data).then((r) => r.data);


// How It Works
export const getHowItWorksContent = () =>
  api.get("/how-it-works").then((r) => r.data.data);

export const updateHowItWorksContent = (data) =>
  api.put("/how-it-works", data).then((r) => r.data);

// Only run when an admin explicitly clicks Initialize.
export const initializeHowItWorksContent = () =>
  api.post("/how-it-works/initialize").then((r) => r.data.data);


// Clinician Page
export const getClinicianPageContent = () =>
  api.get("/clinician-page").then((r) => r.data.data);

export const updateClinicianPageContent = (data) =>
  api.put("/clinician-page", data).then((r) => r.data);

// Contact Page
export const getContactPageContent = () =>
  api.get("/contact/page").then((r) => r.data.data);

export const updateContactPageContent = (data) =>
  api.put("/contact/page", data).then((r) => r.data);

// ========================================
// FAQ MANAGEMENT
// ========================================

export const getAdminFaqs = () =>
  api
    .get("/faqs", { params: { includeAll: "true" } })
    .then((r) => r.data.data);

export const createFaq = (data) =>
  api.post("/faqs", data).then((r) => r.data);

export const updateFaq = (id, data) =>
  api.put(`/faqs/${id}`, data).then((r) => r.data);

export const deleteFaq = (id) =>
  api.delete(`/faqs/${id}`).then((r) => r.data);

// ========================================
// HEALTH NOTES MANAGEMENT
// ========================================

export const initializeAdminHealthNotes = () =>
  api.post("/health-notes/initialize").then((r) => r.data.data);

export const getAdminHealthNotes = () =>
  api
    .get("/health-notes", { params: { includeAll: "true" } })
    .then((r) => r.data.data);

export const createHealthNote = (data) =>
  api.post("/health-notes", data).then((r) => r.data);

export const updateHealthNote = (id, data) =>
  api.put(`/health-notes/${id}`, data).then((r) => r.data);

export const deleteHealthNote = (id) =>
  api.delete(`/health-notes/${id}`).then((r) => r.data);

// ========================================
// PATIENT STORIES MANAGEMENT
// ========================================

export const getAdminPatientStories = () =>
  api
    .get("/patient-stories", { params: { includeAll: "true" } })
    .then((r) => r.data.data);

export const createPatientStory = (data) =>
  api.post("/patient-stories", data).then((r) => r.data);

export const updatePatientStory = (id, data) =>
  api.put(`/patient-stories/${id}`, data).then((r) => r.data);

export const deletePatientStory = (id) =>
  api.delete(`/patient-stories/${id}`).then((r) => r.data);

// ========================================
// LEGACY HELPERS
// ========================================

export const listResource = (resource) =>
  api.get(`/${resource}`).then((r) => r.data.data);

export const createResource = (resource, data) =>
  api.post(`/${resource}`, data).then((r) => r.data.data);

export const updateResource = (resource, id, data) =>
  api.patch(`/${resource}/${id}`, data).then((r) => r.data.data);

export const deleteResource = (resource, id) =>
  api.delete(`/${resource}/${id}`);
