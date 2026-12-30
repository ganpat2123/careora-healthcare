
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  FaMagnifyingGlass,
  FaArrowRight,
  FaArrowLeft,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

import { searchBundelkhand } from "../services/searchService.js";

import "./searchResults.css";

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";

  const [searchText, setSearchText] = useState(query);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchText(query);

    if (!query.trim()) {
      setResults([]);
      setError("");
      setLoading(false);
      return;
    }

    let active = true;

    const loadResults = async () => {
      setLoading(true);
      setError("");
      setResults([]);

      try {
        const data = await searchBundelkhand(query);

        if (active) {
          setResults(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Hospital website search error:", err);

        if (active) {
          setError(
            "Unable to search right now. Please check your backend connection."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadResults();

    return () => {
      active = false;
    };
  }, [query]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const value = searchText.trim();

    if (!value) {
      setSearchParams({});
      return;
    }

    setSearchParams({ q: value });
  };

  return (
    <>
      <SiteHeader />

      <main className="search-results-page">
        <section className="search-results-hero">
          <div className="container">
            <span className="search-eyebrow">
              BUNDELKHAND HOSPITAL SEARCH
            </span>

            <h1>Find the care you need.</h1>

            <p>
              Search doctors, services, specialities and trusted
              health resources in one place.
            </p>

            <form
              className="results-search-form"
              onSubmit={handleSubmit}
            >
              <FaMagnifyingGlass aria-hidden="true" />

              <input
                type="search"
                value={searchText}
                onChange={(event) =>
                  setSearchText(event.target.value)
                }
                placeholder="Search doctors, services, health topics..."
                aria-label="Search Bundelkhand Hospital"
              />

              <button type="submit">
                Search <FaArrowRight aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>

        <section className="search-results-content container">
          <Link to="/" className="search-back-link">
            <FaArrowLeft aria-hidden="true" />
            Back to Home
          </Link>

          {!query.trim() && (
            <div className="search-empty">
              <FaMagnifyingGlass />
              <h3>What are you looking for?</h3>
              <p>
                Enter a doctor name, service, speciality or health topic
                to search Bundelkhand Hospital.
              </p>
            </div>
          )}

          {query.trim() && (
            <div className="search-results-heading">
              <div>
                <span>YOUR SEARCH</span>
                <h2>Results for “{query}”</h2>
              </div>

              {!loading && !error && (
                <p>
                  {results.length} matching results
                </p>
              )}
            </div>
          )}

          {loading && (
            <div className="search-message">
              Searching Bundelkhand Hospital...
            </div>
          )}

          {!loading && error && (
            <div className="search-message search-error">
              {error}
            </div>
          )}

          {!loading && !error && query.trim() && results.length === 0 && (
            <div className="search-empty">
              <FaMagnifyingGlass />

              <h3>No matching results found</h3>

              <p>
                Try another keyword, doctor name, speciality or
                health topic.
              </p>
            </div>
          )}

          {!loading && !error && results.length > 0 && (
            <div className="search-results-grid">
              {results.map((result) => (
                <Link
                  to={result.path}
                  className="search-result-card"
                  key={result.id}
                >
                  {result.image ? (
                    <img
                      src={result.image}
                      alt={result.title}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="search-result-image-placeholder">
                      <FaMagnifyingGlass />
                    </div>
                  )}

                  <div className="search-result-card-content">
                    <span>{result.type}</span>

                    <h3>{result.title}</h3>

                    {result.description && (
                      <p>{result.description}</p>
                    )}

                    <strong>
                      View details
                      <FaArrowRight aria-hidden="true" />
                    </strong>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
