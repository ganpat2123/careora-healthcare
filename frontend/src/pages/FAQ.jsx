
import { useEffect, useMemo, useState } from "react";
import { FaPlus, FaMinus, FaMagnifyingGlass, FaArrowRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getFAQs } from "../services/faqService.js";
import { useTranslation } from "react-i18next";
import { getLocalizedField } from "../utils/i18nField.js";
import "./faq.css";

export default function FAQ() {
  const { i18n } = useTranslation();
  const isHi = i18n.language === "hi";
  const [faqs, setFaqs] = useState([]);
  const [active, setActive] = useState(null);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFAQs()
      .then((data) => setFaqs(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("FAQ API Error:", err);
        setError("Unable to load FAQs. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...new Set(faqs.map((item) => item.category).filter(Boolean)),
  ];

  const filteredFAQs = useMemo(() => {
    return faqs.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        `${item.question || ""} ${item.answer || ""}`
          .toLowerCase()
          .includes(keyword);

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [faqs, search, category]);

  return (
    <>
      <SiteHeader />

      <main className="faq-page">
        <section className="faq-hero">
          <div className="faq-container">
            <span className="faq-eyebrow">
              {isHi ? "बुंदेलखंड अस्पताल / सहायता केंद्र" : "BUNDELKHAND HOSPITAL / HELP CENTER"}
            </span>
            <h1>
              {isHi ? (
                <>
                  कोई प्रश्न? हमारे पास हैं <span>उत्तर।</span>
                </>
              ) : (
                <>
                  Questions? We've got <span>answers.</span>
                </>
              )}
            </h1>
            <p>
              {isHi
                ? "अपॉइंटमेंट, हमारी स्वास्थ्य सेवाओं, डॉक्टरों और आपकी देखभाल यात्रा के बारे में आवश्यक जानकारी।"
                : "Everything you need to know about appointments, our care services, doctors and your healthcare journey."}
            </p>

            <div className="faq-search">
              <FaMagnifyingGlass />
              <input
                type="search"
                placeholder={isHi ? "उत्तर खोजें..." : "Search for answers..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="faq-hero-note">
              <span>{isHi ? "सहायता के लिए तत्पर" : "HERE TO HELP"}</span>
              <span>{isHi ? "स्पष्ट उत्तर। बेहतर देखभाल।" : "Clear answers. Better care."}</span>
            </div>
          </div>
        </section>

        <section className="faq-main-section">
          <div className="faq-container">
            <div className="faq-heading">
              <div>
                <span className="faq-eyebrow">{isHi ? "मार्गदर्शन चाहिए?" : "NEED SOME GUIDANCE?"}</span>
                <h2>{isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently asked questions"}</h2>
                <p>
                  {isHi
                    ? "बुंदेलखंड अस्पताल के बारे में उपयोगी जानकारी प्राप्त करें।"
                    : "Find helpful information about Bundelkhand Hospital."}
                </p>
              </div>
              <span className="faq-count">
                {filteredFAQs.length} {isHi ? "प्रश्न" : "QUESTIONS"}
              </span>
            </div>

            <div className="faq-layout">
              <aside className="faq-sidebar">
                <h3>Browse by topic</h3>
                {categories.map((item) => (
                  <button
                    key={item}
                    className={category === item ? "active" : ""}
                    onClick={() => {
                      setCategory(item);
                      setActive(null);
                    }}
                  >
                    {item}
                    <FaArrowRight />
                  </button>
                ))}

                <div className="faq-help-card">
                  <span>STILL NEED HELP?</span>
                  <h3>We're here for you.</h3>
                  <p>
                    Our team is ready to help you with your questions.
                  </p>
                  <Link to="/contact">
                    Contact us <FaArrowRight />
                  </Link>
                </div>
              </aside>

              <div className="faq-content">
                {loading ? (
                  <div className="faq-state">Loading questions...</div>
                ) : error ? (
                  <div className="faq-state">{error}</div>
                ) : filteredFAQs.length === 0 ? (
                  <div className="faq-state">
                    No questions found. Try another search.
                  </div>
                ) : (
                  filteredFAQs.map((item, index) => {
                    const isOpen = active === item._id || active === item.id || active === item.question;

                    return (
                      <article
                        className={`faq-item ${isOpen ? "open" : ""}`}
                        key={item._id || item.id || index}
                      >
                        <button
                          className="faq-question"
                          onClick={() =>
                            setActive(isOpen ? null : (item._id || item.id || item.question))
                          }
                          aria-expanded={isOpen}
                        >
                          <span>{getLocalizedField(item, "question", i18n.language)}</span>
                          <span className="faq-toggle">
                            {isOpen ? <FaMinus /> : <FaPlus />}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="faq-answer">
                            <p>{getLocalizedField(item, "answer", i18n.language)}</p>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="faq-bottom-cta">
          <div className="faq-container">
            <div>
              <span className="faq-eyebrow">YOUR CARE MATTERS</span>
              <h2>Can't find what you're looking for?</h2>
              <p>
                Get in touch with our team. We're happy to help you
                find the right information.
              </p>
            </div>
            <Link to="/contact">
              Talk to our team <FaArrowRight />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
