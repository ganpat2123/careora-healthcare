import { useTranslation } from "react-i18next";

function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  centered = false,
}) {
  const { t } = useTranslation();

  return (
    <div
      className={`section-heading ${centered ? "section-heading-centered" : ""}`}
      data-reveal
    >
      <div>
        <p className="eyebrow">{eyebrow ? t(eyebrow) : eyebrow}</p>
        <h2>
          {title ? t(title) : title} {accent && <span>{t(accent)}</span>}
        </h2>
      </div>
      {description && <p className="section-description">{t(description)}</p>}
    </div>
  );
}

export default SectionHeading;
