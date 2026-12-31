import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaArrowLeft, FaClock } from "react-icons/fa6";
import DOMPurify from "dompurify";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getHealthNote } from "../services/healthResourceService.js";
import "./health-resources.css";

const fallbackImage =
"https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80";

export default function HealthNoteDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadArticle = async () => {
      try {
        setLoading(true);
        setError("");
        setNote(null);

        if (!id || id === "undefined") {
          throw new Error("Invalid article URL");
        }

        const result = await getHealthNote(id);
        const article = result?.data || result;

        if (!article || !article.slug) {
          throw new Error("Article not found");
        }

        if (active) {
          setNote(article);
        }
      } catch (err) {
        console.error("Health Note Detail Error:", err);

        if (active) {
          setError("Unable to load this article. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadArticle();

    return () => {
      active = false;
    };
  }, [id]);

  const articleContent =
  note?.content ||
  note?.body ||
  note?.description ||
  "";

  const safeArticleContent = DOMPurify.sanitize(articleContent, {
    USE_PROFILES: { html: true }
  });

  return (
    <>
      <SiteHeader />

      <main className="health-resource-page">
        {loading ?
        <div className="hr-state">{t("Loading article...")}</div> :
        error || !note ?
        <div className="hr-state hr-error">
            {error || "Article not found."}

            <p>
              <Link to="/health-notes">{t("Back to Health Notes")}

            </Link>
            </p>
          </div> :

        <article className="hr-detail">
            <div className="hr-container hr-detail-container">
              <Link
              to="/health-notes"
              className="hr-back-link"
            >
                <FaArrowLeft />{t("Back to Health Notes")}
            </Link>

              <span className="hr-category">
                {note.category || "Health & Wellness"}
              </span>

              <h1>{note.title}</h1>

              <p className="hr-detail-intro">
                {note.excerpt || note.description}
              </p>

              <div className="hr-detail-meta">
                <span>
                  {note.author || "Hospital Editorial Team"}
                </span>

                <span>
                  <FaClock /> {note.readTime || "5 min read"}
                </span>

                {note.date &&
              <span>
                    {new Date(note.date).toLocaleDateString()}
                  </span>
              }
              </div>

              <img
              className="hr-detail-image"
              src={note.image || fallbackImage}
              alt={note.title || "Health note"}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = fallbackImage;
              }}
            />

              <div
              className="hr-rich-content"
              dangerouslySetInnerHTML={{
                __html: safeArticleContent
              }}
            />

              <Link
              to="/health-notes"
              className="hr-outline-link"
            >
                <FaArrowLeft />{t("Explore more health notes")}
            </Link>
            </div>
          </article>
        }
      </main>

      <SiteFooter />
    </>);

}