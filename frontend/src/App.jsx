
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Doctors = lazy(() => import("./pages/Doctors.jsx"));
const DoctorDetails = lazy(() => import("./pages/DoctorDetails.jsx"));
const CareTeam = lazy(() => import("./pages/CareTeam.jsx"));
const FindClinician = lazy(() => import("./pages/FindClinician.jsx"));
const Services = lazy(() => import("./pages/Services.jsx"));
const HowItWorks = lazy(() => import("./pages/HowItWorks.jsx"));
const ServiceDetails = lazy(() => import("./pages/ServiceDetails.jsx"));
const Specialities = lazy(() => import("./pages/Specialities.jsx"));
const SpecialityDetail = lazy(() => import("./pages/SpecialityDetail.jsx"));
const Appointment = lazy(() => import("./pages/Appointment.jsx"));
const Blog = lazy(() => import("./pages/Blog.jsx"));
const BlogDetails = lazy(() => import("./pages/BlogDetails.jsx"));
const HealthNotes = lazy(() => import("./pages/HealthNotes.jsx"));
const HealthNoteDetails = lazy(() => import("./pages/HealthNoteDetails.jsx"));
const PatientStories = lazy(() => import("./pages/PatientStories.jsx"));
const PatientStoryDetails = lazy(() => import("./pages/PatientStoryDetails.jsx"));
const FAQ = lazy(() => import("./pages/FAQ.jsx"));
const AdminCareTeamPage = lazy(() => import("./pages/admin/AdminCareTeamPage.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const SearchResults = lazy(() => import("./pages/SearchResults.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const UserDashboard = lazy(() => import("./pages/UserDashboard.jsx"));
const DoctorDashboard = lazy(() => import("./pages/DoctorDashboard.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const AdminOverviewPage = lazy(() => import("./pages/admin/AdminOverviewPage.jsx"));
const AdminHeroBannersPage = lazy(() => import("./pages/admin/AdminHeroBannersPage.jsx"));
const AdminEnquiriesPage = lazy(() => import("./pages/admin/AdminEnquiriesPage.jsx"));
const AdminEnquiryDetailPage = lazy(() => import("./pages/admin/AdminEnquiryDetailPage.jsx"));
const AdminDoctorsPage = lazy(() => import("./pages/admin/AdminDoctorsPage.jsx"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage.jsx"));
const AdminHomeContentPage = lazy(() => import("./pages/admin/AdminHomeContentPage.jsx"));
const AdminAboutPage = lazy(() => import("./pages/admin/AdminAboutPage.jsx"));
const AdminServicesPage = lazy(() => import("./pages/admin/AdminServicesPage.jsx"));
const AdminSpecialitiesPage = lazy(() => import("./pages/admin/AdminSpecialitiesPage.jsx"));
const AdminHowItWorksPage = lazy(() => import("./pages/admin/AdminHowItWorksPage.jsx"));
const AdminBlogPage = lazy(() => import("./pages/admin/AdminBlogPage.jsx"));
const AdminPatientStoriesPage = lazy(() => import("./pages/admin/AdminPatientStoriesPage.jsx"));
const AdminFaqPage = lazy(() => import("./pages/admin/AdminFaqPage.jsx"));
const AdminContactPage = lazy(() => import("./pages/admin/AdminContactPage.jsx"));
const AdminClinicianPage = lazy(() => import("./pages/admin/AdminClinicianPage.jsx"));
const AdminSiteSettingsPage = lazy(() => import("./pages/admin/AdminSiteSettingsPage.jsx"));
const DoctorOverviewPage = lazy(() => import("./pages/doctor/DoctorOverviewPage.jsx"));
const DoctorEnquiriesPage = lazy(() => import("./pages/doctor/DoctorEnquiriesPage.jsx"));
const DoctorEnquiryDetailPage = lazy(() => import("./pages/doctor/DoctorEnquiryDetailPage.jsx"));
const DoctorAppointmentsPage = lazy(() => import("./pages/doctor/DoctorAppointmentsPage.jsx"));
const DoctorProfilePage = lazy(() => import("./pages/doctor/DoctorProfilePage.jsx"));
const ContentPage = lazy(() => import("./pages/ContentPage.jsx"));
import GoogleTranslate from "./components/GoogleTranslate.jsx";

function App() {
  return (
    <BrowserRouter>
      <GoogleTranslate engineOnly />
      <AuthProvider>
        <Suspense fallback={<main className="route-loading" role="status">Loading page…</main>}>
          <Routes>
            {/* Home */}
            <Route path="/" element={<Home />} />

            {/* About */}
            <Route path="/about" element={<About />} />

            {/* Doctors */}
            <Route path="/doctors" element={<Doctors />} />
            <Route
              path="/doctors/:id"
              element={<DoctorDetails />}
            />
            <Route path="/care-team" element={<CareTeam />} />

            {/* Services */}
            <Route path="/services" element={<Services />} />
            <Route
              path="/services/:id"
              element={<ServiceDetails />}
            />
            <Route
              path="/how-it-works"
              element={<HowItWorks />}
            />

            {/* Specialities */}
            <Route
              path="/specialities"
              element={<Specialities />}
            />
            <Route
              path="/specialities/:id"
              element={<SpecialityDetail />}
            />

            {/* Appointments */}
            <Route
              path="/appointments"
              element={<Appointment />}
            />

            {/* Old appointment URL compatibility */}
            <Route
              path="/appointment"
              element={<Register />}
            />

            {/* Blog */}
            <Route path="/blog" element={<Blog />} />
            <Route
              path="/blog/:id"
              element={<BlogDetails />}
            />

            <Route
              path="/find-a-clinician"
              element={<FindClinician />}
            />

            {/* Health Resources */}
            <Route
              path="/health-notes"
              element={<HealthNotes />}
            />
            <Route
              path="/health-notes/:id"
              element={<HealthNoteDetails />}
            />

            <Route
              path="/patient-stories"
              element={<PatientStories />}
            />
            <Route
              path="/patient-stories/:id"
              element={<PatientStoryDetails />}
            />

            <Route path="/faq" element={<FAQ />} />

            {/* Contact */}
            <Route path="/contact" element={<Contact />} />

            {/* Search */}
            <Route
              path="/search"
              element={<SearchResults />}
            />

            {/* Authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            {/* Patient Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["patient"]}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />

            {/* Doctor Dashboard & Panel */}
            <Route
              path="/doctor-dashboard"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/dashboard"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/enquiries"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorEnquiriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/enquiries/:id"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorEnquiryDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/appointments"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/profile"
              element={
                <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Dashboard & Panel */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hero-banners"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminHeroBannersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/enquiries"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminEnquiriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/enquiries/:id"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminEnquiryDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/appointments"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminEnquiriesPage defaultType="appointment" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/doctors"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDoctorsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/home-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminHomeContentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/about-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminAboutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/services-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/specialities-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminSpecialitiesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/how-it-works-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminHowItWorksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blog"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminBlogPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/patient-stories"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPatientStoriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/faqs"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminFaqPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contact-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminContactPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/clinician-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminClinicianPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/care-team-content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminCareTeamPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/site-settings"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminSiteSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Dynamic Content / 404 */}
            <Route
              path="*"
              element={<ContentPage page="not-found" />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
