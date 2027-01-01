
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaBars, FaTimes } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { searchBundelkhand } from "../services/searchService.js";
import { getSiteSettings } from "../services/siteSettingsService.js";
import { translateTexts } from "../services/translationService.js";
import GoogleTranslate from "./GoogleTranslate.jsx";

import "./SiteHeader.css";

import {
  FaChevronDown,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaLocationDot,
  FaMagnifyingGlass,
  FaPhone,
  FaXTwitter,
  FaArrowRight,
} from "react-icons/fa6";

const navigation = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Services",
    children: [
      { label: "Care services", href: "/services" },
      { label: "Find a clinician", href: "/find-a-clinician" },
      { label: "How it works", href: "/how-it-works" },
    ],
  },
  {
    label: "Specialities",
    children: [
      { label: "All specialities", href: "/specialities" },
      { label: "Care team", href: "/care-team" },
      { label: "Request an appointment", href: "/appointments" },
    ],
  },
  { label: "Doctors", href: "/doctors" },
  {
    label: "Health Resources",
    children: [
      { label: "Health Notes", href: "/health-notes" },
      { label: "Frequently Asked Questions", href: "/faq" },
      { label: "Patient Stories", href: "/patient-stories" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const language = i18n.resolvedLanguage || i18n.language || "en";

  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [siteSettings, setSiteSettings] = useState(null);
  const [localizedAddress, setLocalizedAddress] = useState("");
  const [localizedNavigation, setLocalizedNavigation] = useState(navigation);

  const interactionRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const mobileToggleRef = useRef(null);

  // Load website settings and localize database navigation content.
  useEffect(() => {
    let active = true;

    const loadSiteSettings = async () => {
      try {
        const data = await getSiteSettings();

        if (!active || !data) return;

        setSiteSettings(data);

        if (data.seoTitle) {
          document.title = data.seoTitle;
        }

        if (data.seoDescription) {
          const meta = document.querySelector(
            'meta[name="description"]'
          );

          if (meta) {
            meta.setAttribute("content", data.seoDescription);
          }
        }

        const originalNavigation =
          Array.isArray(data.headerNav) && data.headerNav.length > 0
            ? data.headerNav
            : navigation;

        const target = language === "hi" ? "hi" : "en";

        const navigationTexts = [];

        originalNavigation.forEach((item) => {
          navigationTexts.push(item.label || "");

          if (Array.isArray(item.children)) {
            item.children.forEach((child) => {
              navigationTexts.push(child.label || "");
            });
          }
        });

        const texts = [
          data.address || "",
          ...navigationTexts,
        ];

        const translated =
          target === "hi"
            ? await translateTexts(texts, "hi", "en")
            : texts;

        if (!active) return;

        setLocalizedAddress(translated[0] || data.address || "");

        let translatedIndex = 1;

        const nextNavigation = originalNavigation.map((item) => {
          const label =
            translated[translatedIndex] || item.label;

          translatedIndex += 1;

          const children = Array.isArray(item.children)
            ? item.children.map((child) => {
              const childLabel =
                translated[translatedIndex] || child.label;

              translatedIndex += 1;

              return {
                ...child,
                label: childLabel,
              };
            })
            : undefined;

          return {
            ...item,
            label,
            ...(children ? { children } : {}),
          };
        });

        setLocalizedNavigation(nextNavigation);
      } catch (error) {
        if (active) {
          console.error("Unable to load site settings:", error);
        }
      }
    };

    loadSiteSettings();

    return () => {
      active = false;
    };
  }, [language]);

  const closeNavigation = () => {
    setOpenDropdown("");
    setMobileOpen(false);
    setSearchOpen(false);
    setSearchResults([]);
  };

  const closeSearch = (restoreFocus = false) => {
    setSearchOpen(false);
    setSearchResults([]);
    setSearchLoading(false);

    if (restoreFocus) {
      searchTriggerRef.current?.focus();
    }
  };

  const handleLogin = () => {
    closeNavigation();
    navigate("/login");
  };

  const handleSignUp = () => {
    closeNavigation();
    navigate("/register");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setSearchStatus(t("Please enter something to search."));
      searchInputRef.current?.focus();
      return;
    }

    closeNavigation();
    setSearchQuery("");
    setSearchStatus("");

    navigate(`/ search ? q = ${encodeURIComponent(query)} `);
  };

  // Live website search with Hindi result localization.
  useEffect(() => {
    const query = searchQuery.trim();

    if (!searchOpen || query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return undefined;
    }

    let active = true;

    const timer = window.setTimeout(async () => {
      if (!active) return;

      setSearchLoading(true);

      try {
        const data = await searchBundelkhand(query);

        if (!active) return;

        const results = Array.isArray(data)
          ? data.slice(0, 6)
          : [];

        if (language === "hi" && results.length > 0) {
          const texts = results.flatMap((item) => [
            item.title || "",
            item.type || "",
            item.description || "",
          ]);

          const translated = await translateTexts(
            texts,
            "hi",
            "en"
          );

          if (!active) return;

          const localizedResults = results.map((item, index) => ({
            ...item,
            title:
              translated[index * 3] || item.title,
            type:
              translated[index * 3 + 1] || item.type,
            description:
              translated[index * 3 + 2] || item.description,
          }));

          setSearchResults(localizedResults);
        } else {
          setSearchResults(results);
        }
      } catch (error) {
        console.error("Live search failed:", error);

        if (active) {
          setSearchResults([]);
        }
      } finally {
        if (active) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchQuery, searchOpen, language]);

  // Header scroll state.
  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 24);
    };

    updateScrollState();

    window.addEventListener("scroll", updateScrollState, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, []);

  // Reset navigation when route changes.
  useEffect(() => {
    setOpenDropdown("");
    setMobileOpen(false);
    setSearchOpen(false);
    setSearchResults([]);
    setSearchQuery("");
  }, [location.pathname]);

  // Prevent background scrolling while mobile navigation is open.
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Outside click and Escape key handling.
  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!interactionRef.current?.contains(event.target)) {
        setOpenDropdown("");
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;

      if (searchOpen) {
        closeSearch(true);
      }

      if (mobileOpen) {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }

      if (openDropdown) {
        setOpenDropdown("");
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen, mobileOpen, openDropdown]);

  // Focus search input when search opens.
  useEffect(() => {
    if (!searchOpen) return undefined;

    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [searchOpen]);

  const isActive = (item) => {
    if (!item.href) return false;

    if (item.href === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === item.href ||
      location.pathname.startsWith(`${item.href}/`)
    );
  };

  const openSearch = () => {
    setOpenDropdown("");
    setMobileOpen(false);
    setSearchStatus("");
    setSearchOpen(true);
  };

  const toggleDropdown = (label) => {
    setOpenDropdown((current) =>
      current === label ? "" : label
    );
  };

  const activeNavigation = localizedNavigation;

  const headerPhone = siteSettings?.phone || "";
  const headerEmail = siteSettings?.email || "";
  const headerAddress = siteSettings?.address || "";

  return (
    <>
      <header className="site-header">
        <div className="top-info-bar">
          <div className="container top-info-inner">
            <div
              className="contact-details"
              aria-label={t("Hospital contact details")}
            >
              {headerPhone && (
                <a
                  href={`tel:${headerPhone.replace(/\s+/g, "")}`}
                  aria-label={`${t("Phone")}: ${headerPhone}`}
                >
                  <FaPhone aria-hidden="true" />
                  <span>{headerPhone}</span>
                </a>
              )}

              {headerEmail && (
                <a
                  href={`mailto:${headerEmail}`}
                  aria-label={`${t("Email")}: ${headerEmail}`}
                >
                  <FaEnvelope aria-hidden="true" />
                  <span>{headerEmail}</span>
                </a>
              )}

              {headerAddress && (
                <span>
                  <FaLocationDot aria-hidden="true" />
                  <span>
                    {localizedAddress || headerAddress}
                  </span>
                </span>
              )}
            </div>

            <div
              className="top-social"
              role="group"
              aria-label={t("Social media")}
            >
              <span aria-hidden="true"><FaFacebookF /></span>
              <span aria-hidden="true"><FaInstagram /></span>
              <span aria-hidden="true"><FaXTwitter /></span>
            </div>
          </div>
        </div>
      </header>

      <div className="sticky-nav-slot">
        <div
          className={`primary-nav-shell ${isScrolled ? "is-scrolled" : ""}`}
          ref={interactionRef}
        >
          <div className="container nav-row">
            <Link
              className="brand"
              to="/"
              aria-label={t("Bundelkhand Superspeciality Hospital home")}
              onClick={closeNavigation}
            >
              <img
                src="/images/bundelkhand-logo.webp.jpeg"
                alt={t("Bundelkhand Superspeciality Hospital")}
                className="brand-logo"
              />
            </Link>

            <div className="mobile-language-control">
              <GoogleTranslate />
            </div>

            <button
              ref={mobileToggleRef}
              className="mobile-menu-toggle"
              type="button"
              aria-label={
                mobileOpen
                  ? t("Close navigation menu")
                  : t("Open navigation menu")
              }
              aria-expanded={mobileOpen}
              aria-controls="primary-navigation"
              onClick={() => {
                closeSearch();
                setMobileOpen((open) => !open);
                setOpenDropdown("");
              }}
            >
              {mobileOpen ? <FaTimes /> : <FaBars />}
              <span>{mobileOpen ? t("Close") : t("Menu")}</span>
            </button>

            <nav
              className={`nav-links ${mobileOpen ? "is-open" : ""}`}
              id="primary-navigation"
              aria-label={t("Main navigation")}
            >
              {activeNavigation.map((item) => {
                if (!item.children) {
                  return (
                    <Link
                      className={`nav-link ${isActive(item) ? "is-active" : ""
                        }`}
                      to={item.href}
                      key={item.label}
                      aria-current={
                        isActive(item) ? "page" : undefined
                      }
                      onClick={closeNavigation}
                    >
                      {t(item.label)}
                    </Link>
                  );
                }

                const isOpen = openDropdown === item.label;
                const panelId = `nav-${item.label
                  .toLowerCase()
                  .replace(/\s+/g, "-")}-menu`;

                const childActive = item.children.some(isActive);

                return (
                  <div
                    className={`nav-dropdown ${isOpen ? "is-open" : ""
                      }`}
                    key={item.label}
                  >
                    <button
                      className={`nav-dropdown-toggle ${childActive ? "is-active" : ""
                        }`}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleDropdown(item.label)}
                    >
                      {t(item.label)}
                      <FaChevronDown aria-hidden="true" />
                    </button>

                    <div
                      className="dropdown-panel"
                      id={panelId}
                      aria-hidden={!isOpen}
                      hidden={!isOpen}
                    >
                      {item.children.map((child, index) => (
                        <Link
                          to={child.href}
                          key={`${item.label}-${child.label}-${index}`}
                          className={
                            isActive(child) ? "is-active" : ""
                          }
                          aria-current={
                            isActive(child) ? "page" : undefined
                          }
                          onClick={closeNavigation}
                        >
                          <span>{t(child.label)}</span>
                          <FaArrowRight aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="mobile-drawer-actions">
                <button
                  className="drawer-login-button"
                  type="button"
                  onClick={handleLogin}
                >
                  {t("Login")}
                </button>

                <button
                  className="drawer-appointment-button"
                  type="button"
                  onClick={handleSignUp}
                >
                  {t("Sign Up")} <FaArrowRight />
                </button>
              </div>
            </nav>

            <div className="nav-actions">
              <div className="desktop-language-control">
                <GoogleTranslate />
              </div>

              <button
                ref={searchTriggerRef}
                className={`search-trigger ${searchOpen ? "is-active" : ""
                  }`}
                type="button"
                aria-label={
                  searchOpen ? t("Close search") : t("Open search")
                }
                aria-expanded={searchOpen}
                aria-controls="site-search-panel"
                onClick={() =>
                  searchOpen ? closeSearch() : openSearch()
                }
              >
                {searchOpen ? <FaTimes /> : <FaMagnifyingGlass />}
              </button>

              <button
                className="nav-login-button"
                type="button"
                onClick={handleLogin}
              >
                {t("Login")}
              </button>

              <button
                className="nav-appointment-button"
                type="button"
                aria-label={t("Sign Up")}
                onClick={handleSignUp}
              >
                <span>{t("Sign Up")}</span>
                <FaArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className={`search-panel ${searchOpen ? "is-open" : ""
              }`}
            id="site-search-panel"
            aria-hidden={!searchOpen}
          >
            <form
              className="container search-panel-inner"
              role="search"
              onSubmit={handleSearch}
            >
              <label
                className="search-panel-label"
                htmlFor="site-search-input"
              >
                {t("Search Bundelkhand Hospital")}
              </label>

              <div className="search-panel-controls">
                <input
                  ref={searchInputRef}
                  id="site-search-input"
                  type="search"
                  value={searchQuery}
                  placeholder={t("Try a doctor, specialty, or service")}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSearchStatus("");
                  }}
                  tabIndex={searchOpen ? 0 : -1}
                  autoComplete="off"
                  aria-label={t("Search")}
                />

                <button
                  className="search-submit-button"
                  type="submit"
                  tabIndex={searchOpen ? 0 : -1}
                >
                  {t("Search")} <FaArrowRight />
                </button>

                <button
                  className="search-close-button"
                  type="button"
                  onClick={() => closeSearch(true)}
                  tabIndex={searchOpen ? 0 : -1}
                >
                  {t("Close")}
                </button>
              </div>

              {searchQuery.trim().length >= 2 && (
                <div className="live-search-results">
                  {searchLoading && (
                    <p className="live-search-message">
                      {t("Searching...")}
                    </p>
                  )}

                  {!searchLoading && searchResults.length > 0 && (
                    <>
                      {searchResults.map((result) => (
                        <button
                          type="button"
                          className="live-search-item"
                          key={result.id}
                          onClick={() => {
                            closeNavigation();
                            setSearchQuery("");
                            setSearchResults([]);
                            navigate(result.path);
                          }}
                        >
                          <span className="live-search-icon">
                            <FaMagnifyingGlass
                              className="live-search-fallback-icon"
                              aria-hidden="true"
                            />

                            {result.image && (
                              <img
                                src={result.image}
                                alt={result.title || ""}
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </span>

                          <span className="live-search-info">
                            <strong>{result.title}</strong>
                            <small>{result.type}</small>

                            {result.description && (
                              <span className="live-search-description">
                                {result.description}
                              </span>
                            )}
                          </span>

                          <FaArrowRight className="live-search-arrow" />
                        </button>
                      ))}

                      <button
                        type="submit"
                        className="live-search-all"
                      >
                        {t("View all results for")} "{searchQuery.trim()}"
                        <FaArrowRight />
                      </button>
                    </>
                  )}

                  {!searchLoading && searchResults.length === 0 && (
                    <p className="live-search-message">
                      {t("No matching results found. Try another keyword.")}
                    </p>
                  )}
                </div>
              )}

              {searchQuery.trim().length < 2 && (
                <p
                  className="search-status"
                  role="status"
                  aria-live="polite"
                >
                  {searchStatus ||
                    t("Type at least 2 letters to search the website.")}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default SiteHeader;
