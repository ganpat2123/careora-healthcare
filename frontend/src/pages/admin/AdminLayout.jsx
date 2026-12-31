
import {
  FaChartLine,
  FaImages,
  FaInbox,
  FaCalendarCheck,
  FaUserDoctor,
  FaGear,
  FaHouse,
  FaCircleInfo,
  FaBriefcaseMedical,
  FaHeartPulse,
  FaListCheck,
  FaNewspaper,
  FaCommentDots,
  FaCircleQuestion,
  FaAddressBook,
  FaUsers,
  FaSliders,
} from "react-icons/fa6";

import PanelLayout from "../../components/PanelLayout.jsx";
import { useTranslation } from "react-i18next";

const adminNavItems = [
  // Overview
  { to: "/admin/dashboard", label: "Dashboard", icon: <FaChartLine /> },

  // Daily Operations
  { to: "/admin/appointments", label: "Appointments", icon: <FaCalendarCheck /> },
  { to: "/admin/enquiries", label: "Enquiries", icon: <FaInbox /> },

  // Care Management
  { to: "/admin/doctors", label: "Doctors & Linking", icon: <FaUserDoctor /> },
  { to: "/admin/clinician-content", label: "Clinician Page", icon: <FaUsers /> },
  { to: "/admin/care-team-content", label: "Care Team Content", icon: <FaHeartPulse /> },

  // Website Content
  { to: "/admin/home-content", label: "Home Sections", icon: <FaHouse /> },
  { to: "/admin/hero-banners", label: "Hero Banners", icon: <FaImages /> },
  { to: "/admin/about-content", label: "About Page", icon: <FaCircleInfo /> },
  { to: "/admin/services-content", label: "Services", icon: <FaBriefcaseMedical /> },
  { to: "/admin/specialities-content", label: "Specialities", icon: <FaHeartPulse /> },
  { to: "/admin/how-it-works-content", label: "How It Works", icon: <FaListCheck /> },

  // Communication & Resources
  { to: "/admin/contact-content", label: "Contact Page", icon: <FaAddressBook /> },
  { to: "/admin/blog", label: "Blog & Notes", icon: <FaNewspaper /> },
  { to: "/admin/patient-stories", label: "Patient Stories", icon: <FaCommentDots /> },
  { to: "/admin/faqs", label: "FAQs", icon: <FaCircleQuestion /> },

  // System
  { to: "/admin/site-settings", label: "Site Settings", icon: <FaSliders /> },
  { to: "/admin/settings", label: "Users & Access", icon: <FaGear /> },
];

export default function AdminLayout({ title, children }) {
  return (
    <PanelLayout
      title={title || "Admin Panel"}
      badge="Admin"
      navItems={adminNavItems}
    >
      {children}
    </PanelLayout>
  );
}
