
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaArrowRight, FaCircleCheck } from "react-icons/fa6";

import { getServiceById } from "../services/serviceService.js";
import Loader from "../components/Loader.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import "./service-details.css";

const ServiceDetails = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchService = async () => {
      setLoading(true);
      setError("");
      setService(null);

      try {
        const data = await getServiceById(id);

        if (mounted) {
          setService(data);
        }
      } catch (err) {
        console.error("Service Details Error:", err);

        if (mounted) {
          setError(
            err.response?.data?.message ||
            "Unable to find this service."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchService();

    return () => {
      mounted = false;
    };
  }, [id]);

  return (
    <div className="bundelkhand-page service-detail-page">
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => window.location.assign("/appointments")}
      />

      {loading ?
      <main className="service-detail-loading">
          <Loader />
        </main> :
      error || !service ?
      <main className="service-detail-error">
          <h2>{t("Service not found")}</h2>
          <p>{error || "The requested service is not available."}</p>
          <Link to="/services" className="sd-button">{t("Back to Services")}
          <FaArrowRight />
          </Link>
        </main> :

      <main>
          <section className="sd-hero">
            <div className="sd-container sd-hero-grid">
              <div className="sd-hero-content">
                <span className="sd-eyebrow">{t("BUNDELKHAND HOSPITAL SERVICES")}

              </span>

                <h1>{service.title}</h1>
                <p>{service.description}</p>

                <Link to="/appointments" className="sd-button">{t("Request an Appointment")}
                <FaArrowRight />
                </Link>
              </div>

              {service.image &&
            <div className="sd-hero-image">
                  <img src={service.image} alt={service.title} />
                </div>
            }
            </div>
          </section>

          <section className="sd-content-section">
            <div className="sd-container sd-content-grid">
              <div>
                <span className="sd-eyebrow">{t("ABOUT THIS SERVICE")}</span>
                <h2>{t("Care that puts your health first.")}</h2>
                <p>{service.description}</p>
              </div>

              <div className="sd-benefits">
                <h3>{t("What you can expect")}</h3>

                <div>
                  <FaCircleCheck />
                  <span>{t("Professional healthcare guidance")}</span>
                </div>
                <div>
                  <FaCircleCheck />
                  <span>{t("Care focused on your individual needs")}</span>
                </div>
                <div>
                  <FaCircleCheck />
                  <span>{t("Support throughout your healthcare journey")}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="sd-cta-section">
            <div className="sd-container">
              <h2>{t("Ready to take the next step?")}</h2>
              <p>{t("Connect with Bundelkhand Hospital to learn about care options.")}

            </p>

              <Link to="/appointments" className="sd-button">{t("Book an Appointment")}
              <FaArrowRight />
              </Link>

              <Link to="/services" className="sd-back-link">{t("Explore all services")}

            </Link>
            </div>
          </section>
        </main>
      }

      <SiteFooter />
    </div>);

};

export default ServiceDetails;