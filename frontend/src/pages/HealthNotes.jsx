
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaMagnifyingGlass,
  FaClock,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getHealthNotes } from "../services/healthResourceService.js";
import { useTranslation } from "react-i18next";
import { getLocalizedField } from "../utils/i18nField.js";
import "./health-resources.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&auto=format&fit=crop&q=80";

export default function HealthNotes() {
  const { i18n } = useTranslation();
  const isHi = i18n.language === "hi";
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadNotes = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getHealthNotes();
        const articles = Array.isArray(result)
          ? result
          : result?.data || [];

        if (active) {
          setNotes(articles);
        }
      } catch (err) {
        console.error("Health Notes API Error:", err);

        if (active) {
          setError("Unable to load health notes. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadNotes();

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    "All",
    ...new Set(notes.map((item) => item.category).filter(Boolean)),
  ];

  const filteredNotes = useMemo(() => {
    return notes.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        `${item.title || ""} ${item.excerpt || ""} ${item.category || ""}`
          .toLowerCase()
          .includes(keyword);

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [notes, search, category]);

  return (
    <>
      <SiteHeader />

      <main className="health-resource-page">
        <section className="hr-hero hr-notes-hero">
          <div className="hr-container">
            <span className="hr-eyebrow">
              BUNDELKHAND HOSPITAL / HEART HEALTH & WELLNESS
            </span>

            <h1>
              Understand your heart. <span>Care for your health.</span>
            </h1>

            <p>
              Clear, general health education about heart health,
              prevention and everyday wellbeing. Discuss personal
              symptoms and treatment decisions with your clinician.
            </p>

            <div className="hr-search">
              <FaMagnifyingGlass />
              <input
                type="search"
                placeholder="Search health articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="hr-section">
          <div className="hr-container">
            <div className="hr-section-heading">
              <div>
                <span className="hr-eyebrow">
                  HEART HEALTH & WELLNESS LIBRARY
                </span>
                <h2>Explore health notes</h2>
                <p>
                  Practical heart-health information and everyday wellness guidance.
                </p>
              </div>

              <select
                className="hr-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="hr-state">
                Loading health articles...
              </div>
            ) : error ? (
              <div className="hr-state hr-error">{error}</div>
            ) : filteredNotes.length === 0 ? (
              <div className="hr-state">
                No health articles found.
              </div>
            ) : (
              <div className="hr-card-grid">
                {filteredNotes.map((note, index) => (
                  <article
                    className="hr-article-card"
                    key={note.slug || index}
                  >
                    <Link
                      to={`/health-notes/${note.slug}`}
                      onClick={(e) => {
                        if (!note.slug) e.preventDefault();
                      }}
                    >
                      <div className="hr-card-image">
                        <img
                          src={note.image || fallbackImage}
                          alt={note.title || "Health article"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = fallbackImage;
                          }}
                        />
                      </div>
                    </Link>

                    <div className="hr-card-content">
                      <span className="hr-category">
                        {getLocalizedField(note, "category", i18n.language) || (isHi ? "स्वास्थ्य और कल्याण" : "Health & Wellness")}
                      </span>

                      <h3>
                        <Link to={`/health-notes/${note.slug}`}>
                          {getLocalizedField(note, "title", i18n.language)}
                        </Link>
                      </h3>

                      <p>
                        {getLocalizedField(note, "excerpt", i18n.language) || note.description}
                      </p>

                      <div className="hr-card-footer">
                        <span>
                          <FaClock /> {getLocalizedField(note, "readTime", i18n.language) || (isHi ? "5 मिनट पठन" : "5 min read")}
                        </span>

                        <Link to={`/health-notes/${note.slug}`}>
                          {isHi ? "लेख पढ़ें" : "Read article"} <FaArrowRight />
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
