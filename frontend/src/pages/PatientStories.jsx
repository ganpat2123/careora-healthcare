
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaQuoteLeft } from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getPatientStories } from "../services/healthResourceService.js";
import { getLocalizedField } from "../utils/i18nField.js";
import "./health-resources.css";

export default function PatientStories() {
  const { i18n } = useTranslation();
  const isHi = i18n.language === "hi";
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPatientStories()
      .then((data) => setStories(Array.isArray(data) ? data : []))
      .catch(() => setError("Unable to load patient stories. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SiteHeader />

      <main className="health-resource-page">
        <section className="hr-hero hr-stories-hero">
          <div className="hr-container">
            <span className="hr-eyebrow">BUNDELKHAND HOSPITAL / PATIENT STORIES</span>
            <h1>Every journey has <span>a story.</span></h1>
            <p>
              Read only genuine experiences that patients and families
              have chosen to share with permission.
            </p>
          </div>
        </section>

        <section className="hr-section">
          <div className="hr-container">
            <div className="hr-section-heading">
              <div>
                <span className="hr-eyebrow">REAL EXPERIENCES</span>
                <h2>Stories of care and hope</h2>
                <p>Every published story is shared with permission. Patient privacy comes first.</p>
              </div>
            </div>

            {loading ? (
              <div className="hr-state">Loading patient stories...</div>
            ) : error ? (
              <div className="hr-state hr-error">{error}</div>
            ) : stories.length === 0 ? (
              <div className="hr-state">No patient stories are available yet.</div>
            ) : (
              <div className="hr-story-grid">
                {stories.map((story) => (
                  <article className="hr-story-card" key={story._id || story.id}>
                    <div className="hr-story-image">
                      <img
                        src={story.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"}
                        alt={story.name || "Patient story"}
                        loading="lazy"
                      />
                      <span className="hr-quote-icon"><FaQuoteLeft /></span>
                    </div>

                    <div className="hr-story-content">
                      <span className="hr-category">
                        {getLocalizedField(story, "category", i18n.language) || (isHi ? "रोगी अनुभव" : "Patient Experience")}
                      </span>
                      <h3>
                        {getLocalizedField(story, "title", i18n.language) ||
                          `${getLocalizedField(story, "name", i18n.language) || (isHi ? "एक रोगी" : "A patient")}'s care journey`}
                      </h3>
                      <p className="hr-story-quote">
                        “{getLocalizedField(story, "quote", i18n.language) || getLocalizedField(story, "excerpt", i18n.language) || (isHi ? "अस्पताल के रोगी द्वारा साझा किया गया अनुभव।" : "A patient experience shared by a hospital patient.")}”
                      </p>
                      <div className="hr-story-bottom">
                        <div>
                          <strong>{getLocalizedField(story, "name", i18n.language) || (isHi ? "अस्पताल रोगी" : "Hospital Patient")}</strong>
                          <span>{getLocalizedField(story, "condition", i18n.language) || (isHi ? "रोगी कहानी" : "Patient story")}</span>
                        </div>
                        <Link to={`/patient-stories/${story.slug || story._id || story.id}`}>
                          Read story <FaArrowRight />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
