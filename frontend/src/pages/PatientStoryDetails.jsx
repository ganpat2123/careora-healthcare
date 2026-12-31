import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaQuoteLeft } from "react-icons/fa6";
import DOMPurify from "dompurify";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getPatientStory } from "../services/healthResourceService.js";

import "./health-resources.css";

export default function PatientStoryDetails() {
  const { id } = useParams();

  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchStory = async () => {
      try {
        setLoading(true);
        setError("");
        setStory(null);

        if (!id || id === "undefined") {
          throw new Error("Invalid patient story URL");
        }

        const data = await getPatientStory(id);

        if (active) {
          setStory(data?.data || data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load this patient story. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchStory();

    return () => {
      active = false;
    };
  }, [id]);

  const storyContent = story
    ? story.story ||
    story.content ||
    story.description ||
    (story.quote ? `<p>${story.quote}</p>` : "")
    : "";

  const safeStoryContent = DOMPurify.sanitize(storyContent, {
    USE_PROFILES: { html: true },
  });

  return (
    <>
      <SiteHeader />

      <main className="health-resource-page">
        {loading ? (
          <div className="hr-state">
            Loading patient story...
          </div>
        ) : error || !story ? (
          <div className="hr-state hr-error">
            {error || "Patient story not found."}

            <div>
              <Link
                to="/patient-stories"
                className="hr-outline-link"
              >
                <FaArrowLeft /> Back to Patient Stories
              </Link>
            </div>
          </div>
        ) : (
          <article className="hr-detail">
            <div className="hr-container hr-detail-container">
              <Link
                to="/patient-stories"
                className="hr-back-link"
              >
                <FaArrowLeft />
                Back to Patient Stories
              </Link>

              <span className="hr-eyebrow">
                A PATIENT JOURNEY
              </span>

              <h1>
                {story.title ||
                  `${story.name || "Patient"}'s story`}
              </h1>

              <p className="hr-detail-intro">
                {story.excerpt || story.quote}
              </p>

              {story.image && (
                <img
                  className="hr-detail-image"
                  src={story.image}
                  alt={story.title || "Patient story"}
                  loading="lazy"
                />
              )}

              <div className="hr-story-author">
                <FaQuoteLeft />

                <div>
                  <strong>
                    {story.name || "Hospital Patient"}
                  </strong>

                  <span>
                    {story.condition || "Patient experience"}
                  </span>
                </div>
              </div>

              <div
                className="hr-rich-content"
                dangerouslySetInnerHTML={{
                  __html: safeStoryContent,
                }}
              />

              <Link
                to="/patient-stories"
                className="hr-outline-link"
              >
                <FaArrowLeft />
                Explore more patient stories
              </Link>
            </div>
          </article>
        )}
      </main>

      <SiteFooter />
    </>
  );
}