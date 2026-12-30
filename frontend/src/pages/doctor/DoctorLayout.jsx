import {
  FaChartLine,
  FaInbox,
  FaCalendarCheck,
  FaUserDoctor,
} from "react-icons/fa6";
import PanelLayout from "../../components/PanelLayout.jsx";

const doctorNavItems = [
  { to: "/doctor/dashboard", label: "Dashboard", icon: <FaChartLine /> },
  { to: "/doctor/enquiries", label: "My Enquiries", icon: <FaInbox /> },
  {
    to: "/doctor/appointments",
    label: "My Appointments",
    icon: <FaCalendarCheck />,
  },
  { to: "/doctor/profile", label: "Profile", icon: <FaUserDoctor /> },
];

export default function DoctorLayout({ title, children }) {
  return (
    <PanelLayout title={title} badge="Doctor" navItems={doctorNavItems}>
      {children}
    </PanelLayout>
  );
}
