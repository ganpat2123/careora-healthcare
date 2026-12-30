function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  centered = false,
}) {
  return (
    <div
      className={`section-heading ${centered ? "section-heading-centered" : ""}`}
      data-reveal
    >
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>
          {title} {accent && <span>{accent}</span>}
        </h2>
      </div>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

export default SectionHeading;
