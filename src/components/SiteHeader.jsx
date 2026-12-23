import { useEffect, useRef, useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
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
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  {
    label: "Services",
    children: [
      { label: "Care services", href: "#services" },
      { label: "Find a clinician", href: "#care-finder" },
      { label: "How it works", href: "#how-it-works" },
    ],
  },
  {
    label: "Specialities",
    children: [
      { label: "All specialities", href: "#specialities" },
      { label: "Care team", href: "#doctors" },
      { label: "Request an appointment", href: "#care-finder" },
    ],
  },
  { label: "Doctors", href: "#doctors" },
  {
    label: "Health Resources",
    children: [
      { label: "Health notes", href: "#blog" },
      { label: "Frequently asked questions", href: "#faq" },
      { label: "Patient stories", href: "#testimonials" },
    ],
  },
  { label: "Contact", href: "#contact" },
];

const searchableSections = ["home", "about", "care-finder", "services", "specialities", "doctors", "how-it-works", "testimonials", "blog", "faq", "contact"];

function SiteHeader({ onAuth, onBook }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(() => window.location.hash.slice(1) || "home");
  const [openDropdown, setOpenDropdown] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const interactionRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const mobileToggleRef = useRef(null);

  const closeNavigation = () => {
    setOpenDropdown("");
    setMobileOpen(false);
    setSearchOpen(false);
  };

  const closeSearch = (restoreFocus = false) => {
    setSearchOpen(false);
    if (restoreFocus) searchTriggerRef.current?.focus();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      setSearchStatus("Enter a name, service, or health topic to search.");
      searchInputRef.current?.focus();
      return;
    }

    const match = searchableSections
      .map((id) => document.getElementById(id))
      .find((section) => section?.textContent?.toLowerCase().includes(query));

    if (!match) {
      setSearchStatus("No matching page content. Try a clinician, specialty, or service.");
      return;
    }

    setActiveSection(match.id);
    setSearchStatus(`Found matching content in ${match.id.replace(/-/g, " ")}.`);
    window.history.replaceState(window.history.state, "", `#${match.id}`);
    setSearchOpen(false);
    setMobileOpen(false);
    setOpenDropdown("");
    match.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    const sections = searchableSections
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!("IntersectionObserver" in window) || !sections.length) return undefined;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, {
      rootMargin: "-22% 0px -65% 0px",
      threshold: [0, 0.1, 0.25, 0.5],
    });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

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
      if (searchOpen) closeSearch(true);
      if (mobileOpen) {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
      if (openDropdown) {
        const trigger = interactionRef.current?.querySelector(".nav-dropdown.is-open .nav-dropdown-toggle");
        setOpenDropdown("");
        if (!mobileOpen) trigger?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen, mobileOpen, openDropdown]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [searchOpen]);

  const isActive = (item) => item.href === `#${activeSection}`
    || item.children?.some((child) => child.href === `#${activeSection}`);

  const openSearch = () => {
    closeNavigation();
    setSearchStatus("");
    setSearchOpen(true);
  };

  return (
    <>
      <header className="site-header">
        <div className="top-info-bar">
          <div className="container top-info-inner">
            <div className="contact-details" aria-label="Sample contact details">
              <span className="contact-demo-label">Preview contact</span>
              <a href="tel:+15550100140"><FaPhone aria-hidden="true" /> +1 (555) 010-0140</a>
              <a href="mailto:hello@careora.example"><FaEnvelope aria-hidden="true" /> hello@careora.example</a>
              <span><FaLocationDot aria-hidden="true" /> Partner clinic locations vary</span>
            </div>
            <div className="top-social" role="group" aria-label="Social media">
              <span aria-hidden="true"><FaFacebookF /></span>
              <span aria-hidden="true"><FaInstagram /></span>
              <span aria-hidden="true"><FaXTwitter /></span>
            </div>
          </div>
        </div>

      </header>

      <div className="sticky-nav-slot">
        <div className={`primary-nav-shell ${isScrolled ? "is-scrolled" : ""}`} ref={interactionRef}>
          <div className="container nav-row">
            <a className="brand" href="#home" aria-label="Careora home" onClick={closeNavigation}>
              <span className="brand-mark" aria-hidden="true"><span /></span>
              <span className="brand-lockup"><strong>careora</strong><small>A HEALTH COLLECTIVE</small></span>
            </a>
            <button
              ref={mobileToggleRef}
              className="mobile-menu-toggle"
              type="button"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="primary-navigation"
              onClick={() => {
                closeSearch();
                setMobileOpen((open) => !open);
                setOpenDropdown("");
              }}
            >
              {mobileOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
              <span>{mobileOpen ? "Close" : "Menu"}</span>
            </button>

            <nav className={`nav-links ${mobileOpen ? "is-open" : ""}`} id="primary-navigation" aria-label="Main navigation">
              {navigation.map((item) => {
                if (!item.children) {
                  return (
                    <a
                      className={`nav-link ${isActive(item) ? "is-active" : ""}`}
                      href={item.href}
                      key={item.label}
                      aria-current={activeSection === item.href.slice(1) ? "location" : undefined}
                      onClick={() => {
                        setActiveSection(item.href.slice(1));
                        closeNavigation();
                      }}
                    >
                      {item.label}
                    </a>
                  );
                }

                const isOpen = openDropdown === item.label;
                const panelId = `nav-${item.label.toLowerCase().replace(/\s+/g, "-")}-menu`;
                return (
                  <div
                    className={`nav-dropdown ${isOpen ? "is-open" : ""}`}
                    key={item.label}
                    onMouseEnter={() => {
                      if (window.matchMedia("(hover: hover) and (min-width: 992px)").matches) setOpenDropdown(item.label);
                    }}
                    onMouseLeave={() => {
                      if (window.matchMedia("(hover: hover) and (min-width: 992px)").matches) setOpenDropdown("");
                    }}
                  >
                    <button
                      className={`nav-dropdown-toggle ${isActive(item) ? "is-active" : ""}`}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => {
                        const desktopHover = window.matchMedia("(hover: hover) and (min-width: 992px)").matches;
                        setOpenDropdown(isOpen && !desktopHover ? "" : item.label);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          setOpenDropdown(item.label);
                          window.requestAnimationFrame(() => document.getElementById(panelId)?.querySelector("a")?.focus());
                        }
                      }}
                    >
                      {item.label}<FaChevronDown aria-hidden="true" />
                    </button>
                    <div className="dropdown-panel" id={panelId} aria-hidden={!isOpen}>
                      {item.children.map((child) => (
                        <a
                          href={child.href}
                          key={child.label}
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => {
                            setActiveSection(child.href.slice(1));
                            closeNavigation();
                          }}
                        >
                          {child.label}<FaArrowRight aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
              <div className="mobile-drawer-actions">
                <button className="drawer-login-button" type="button" onClick={() => { closeNavigation(); onAuth(); }}>Login</button>
                <button className="drawer-appointment-button" type="button" onClick={() => { closeNavigation(); onBook(); }}>
                  Book appointment <FaArrowRight aria-hidden="true" />
                </button>
              </div>
            </nav>

            <div className="nav-actions">
              <button
                ref={searchTriggerRef}
                className={`search-trigger ${searchOpen ? "is-active" : ""}`}
                type="button"
                aria-label={searchOpen ? "Close search" : "Open search"}
                aria-expanded={searchOpen}
                aria-controls="site-search-panel"
                onClick={() => searchOpen ? closeSearch() : openSearch()}
              >
                {searchOpen ? <FaTimes aria-hidden="true" /> : <FaMagnifyingGlass aria-hidden="true" />}
              </button>
              <button className="nav-login-button" type="button" onClick={onAuth}>Login</button>
              <button className="nav-appointment-button" type="button" aria-label="Book an appointment" onClick={onBook}>
                <span className="appointment-label-full">Book Appointment</span>
                <span className="appointment-label-short">Book</span>
                <FaArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className={`search-panel ${searchOpen ? "is-open" : ""}`} id="site-search-panel" aria-hidden={!searchOpen}>
            <form className="container search-panel-inner" role="search" onSubmit={handleSearch}>
              <label className="search-panel-label" htmlFor="site-search-input">Search Careora</label>
              <div className="search-panel-controls">
                <input
                  ref={searchInputRef}
                  id="site-search-input"
                  type="search"
                  value={searchQuery}
                  placeholder="Try a doctor, specialty, or service"
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSearchStatus("");
                  }}
                  tabIndex={searchOpen ? 0 : -1}
                />
                <button className="search-submit-button" type="submit" tabIndex={searchOpen ? 0 : -1}>
                  Search <FaArrowRight aria-hidden="true" />
                </button>
                <button className="search-close-button" type="button" onClick={() => closeSearch(true)} tabIndex={searchOpen ? 0 : -1}>
                  Close
                </button>
              </div>
              <p className="search-status" role="status" aria-live="polite">{searchStatus || "Search page content and jump to a matching section."}</p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default SiteHeader;
