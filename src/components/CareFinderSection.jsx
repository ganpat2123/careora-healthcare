import { FaArrowRight, FaLocationDot, FaMagnifyingGlass } from "react-icons/fa6";
import { locations, specialities } from "../data/siteData.js";

function CareFinderSection({ onSearch }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSearch({
      name: formData.get("doctor"),
      specialty: formData.get("specialty"),
      location: formData.get("location"),
    });
  };

  return (
    <section className="finder-section" id="care-finder">
      <div className="container finder-layout">
        <div className="finder-heading">
          <p className="eyebrow">FIND CARE / YOUR WAY</p>
          <h2>Where would<br /><em>you like to begin?</em></h2>
          <p>Search the directory by person, place, or the kind of care you need.</p>
        </div>
        <form className="doctor-search" onSubmit={handleSubmit}>
          <div className="search-field search-name">
            <label htmlFor="doctor-search-name">CLINICIAN OR KEYWORD</label>
            <div><FaMagnifyingGlass aria-hidden="true" /><input id="doctor-search-name" name="doctor" type="search" placeholder="A name or area of care" /></div>
          </div>
          <div className="search-field">
            <label htmlFor="doctor-search-specialty">SPECIALTY</label>
            <select id="doctor-search-specialty" name="specialty" defaultValue="">
              <option value="">Any speciality</option>
              {specialities.map((speciality) => <option key={speciality.title}>{speciality.title}</option>)}
            </select>
          </div>
          <div className="search-field">
            <label htmlFor="doctor-search-location">LOCATION</label>
            <div><FaLocationDot aria-hidden="true" /><select id="doctor-search-location" name="location" defaultValue=""><option value="">Any location</option>{locations.map((location) => <option key={location}>{location}</option>)}</select></div>
          </div>
          <button className="search-submit" type="submit"><span>Find a clinician</span><FaArrowRight aria-hidden="true" /></button>
        </form>
        <p className="finder-note">Search results are illustrative and for preview only.</p>
      </div>
    </section>
  );
}

export default CareFinderSection;
