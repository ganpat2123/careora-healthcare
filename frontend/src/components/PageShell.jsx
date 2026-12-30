import SiteHeader from "./SiteHeader.jsx";
import SiteFooter from "./SiteFooter.jsx";

export default function PageShell({
  title,
  eyebrow = "BUNDELKHAND HOSPITAL / PATIENT CARE",
  description,
  variant = "",
  children,
}) {
  const handlePageNavigation = (event) => {
    if (window.location.pathname === "/") return;
    const link = event.target.closest(".nav-links a, .brand, .search-panel a");
    if (!link) return;

    const href = link.getAttribute("href");
    const label = link.textContent.trim().toLowerCase();
    const routes = {
      "#home": "/",
      "#about": "/about",
      "#services": "/services",
      "#care-finder": "/doctors",
      "#specialities": "/services",
      "#doctors": "/doctors",
      "#how-it-works": "/services",
      "#testimonials": "/about",
      "#blog": "/blog",
      "#faq": "/faq",
      "#contact": "/contact",
    };
    const route =
      href === "/about" && label.includes("frequently asked questions")
        ? "/faq"
        : routes[href];
    if (!route) return;
    event.preventDefault();
    window.location.assign(route);
  };

  return (
    <div className={`bundelkhand-page ${variant}`} onClick={handlePageNavigation}>
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => window.location.assign("/appointments")}
      />
      <main className="container bundelkhand-page-main">
        <div className="bundelkhand-page-heading">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            {description && <p className="bundelkhand-page-intro">{description}</p>}
          </div>
          <span className="bundelkhand-page-heading-mark" aria-hidden="true">
            <span />
          </span>
        </div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
