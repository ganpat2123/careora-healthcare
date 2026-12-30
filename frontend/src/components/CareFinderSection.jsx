
import {
  FaArrowRight,
  FaLocationDot,
  FaMagnifyingGlass,
} from "react-icons/fa6";

function CareFinderSection({
  content,
  specialities = [],
  locations = [],
  onSearch,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onSearch({
      name: formData.get("doctor"),
      specialty: formData.get("specialty"),
      location: formData.get("location"),
    });
  };

  if (!content) return null;

  return (
    <section className="finder-section" id="care-finder">
      <div className="container finder-layout">
        <div className="finder-heading">
          <p className="eyebrow">{content.eyebrow}</p>

          <h2>
            {content.title}
            <br />
            <em>{content.accent}</em>
          </h2>

          <p>{content.description}</p>
        </div>

        <form className="doctor-search" onSubmit={handleSubmit}>
          <div className="search-field search-name">
            <label htmlFor="doctor-search-name">
              {content.nameLabel}
            </label>

            <div>
              <FaMagnifyingGlass aria-hidden="true" />

              <input
                id="doctor-search-name"
                name="doctor"
                type="search"
                placeholder={content.namePlaceholder}
              />
            </div>
          </div>

          <div className="search-field">
            <label htmlFor="doctor-search-specialty">
              {content.specialtyLabel}
            </label>

            <select
              id="doctor-search-specialty"
              name="specialty"
              defaultValue=""
            >
              <option value="">
                {content.specialtyPlaceholder}
              </option>

              {specialities.map((speciality) => (
                <option
                  key={speciality.title}
                  value={speciality.title}
                >
                  {speciality.title}
                </option>
              ))}
            </select>
          </div>

          <div className="search-field">
            <label htmlFor="doctor-search-location">
              {content.locationLabel}
            </label>

            <div>
              <FaLocationDot aria-hidden="true" />

              <select
                id="doctor-search-location"
                name="location"
                defaultValue=""
              >
                <option value="">
                  {content.locationPlaceholder}
                </option>

                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button className="search-submit" type="submit">
            <span>{content.buttonLabel}</span>
            <FaArrowRight aria-hidden="true" />
          </button>
        </form>

        <p className="finder-note">{content.note}</p>
      </div>
    </section>
  );
}

export default CareFinderSection;
