import SiteHeader from "../components/SiteHeader.jsx";
import { useTranslation } from "react-i18next";
import SiteFooter from "../components/SiteFooter.jsx";
import DoctorProfile from "./ContentPage.jsx";

export default function DoctorDetails() {
  return (
    <>
      <SiteHeader />
      <DoctorProfile />
      <SiteFooter />
    </>
  );
}