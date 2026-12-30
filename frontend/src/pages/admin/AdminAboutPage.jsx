
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAboutContent,
  updateAboutContent,
} from "../../services/adminService.js";

const emptyContent = {
  hero: { title: "", subtitle: "", description: "", image: "" },
  about: {
    label: "", title: "", description: "",
    secondaryDescription: "", image: "", secondaryImage: "",
  },
  lookingFor: { label: "", title: "", description: "", cards: [] },
  specialities: { label: "", title: "", description: "", cards: [] },
  doctors: { label: "", title: "", description: "", cards: [] },
  features: { label: "", title: "", description: "", cards: [] },
  statistics: { title: "", items: [] },
  blogs: { label: "", title: "", description: "", cards: [] },
  closing: {
    title: "", description: "",
    buttonText: "", buttonLink: "/appointments",
  },
  uiText: {
    heroDoctorsButton: "Meet Our Doctors",
    heroContactButton: "Contact Us",
    trustOne: "Patient-focused care",
    trustTwo: "Experienced professionals",
    floatingTitle: "Care that matters",
    floatingDescription: "Your health is our priority",
    storyImageLabel: "Compassion in every consultation",
    servicesButton: "Explore Our Services",
    viewServicesButton: "View All Services",
    doctorBadge: "Bundelkhand Hospital Specialist",
    doctorsButton: "Meet All Doctors",
    articlesButton: "View All Articles",
    readArticleButton: "Read Article",
    ctaEyebrow: "YOUR WELLNESS, OUR COMMITMENT",
  },
};

const arrayDefaults = {
  lookingFor: {
    title: "", description: "", image: "", link: "/services", icon: "heart",
  },
  specialities: {
    title: "", description: "", detail: "", image: "", icon: "stethoscope",
  },
  doctors: {
    name: "", specialty: "", experience: "", location: "", image: "",
  },
  features: { title: "", description: "", icon: "heart" },
  statistics: { number: "", label: "" },
  blogs: {
    title: "", category: "", date: "", description: "",
    image: "", link: "/blog",
  },
};

function Field({ label, value, onChange, textarea = false }) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>
      {textarea ? (
        <textarea
          className="panel-textarea"
          rows={3}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="panel-input"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function SectionHeading({ title, description, onAdd, addLabel }) {
  return (
    <div className="panel-card-header">
      <div>
        <h2 className="panel-card-title">{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {onAdd && (
        <button
          type="button"
          className="panel-btn panel-btn-secondary panel-btn-sm"
          onClick={onAdd}
        >
          <FaPlus /> {addLabel || "Add Item"}
        </button>
      )}
    </div>
  );
}

function ImageField({ label, value, onChange, onError }) {
  return (
    <div className="panel-form-field full">
      <ImageUploadField
        label={label}
        value={value || ""}
        onChange={onChange}
        onError={onError}
      />
    </div>
  );
}

export default function AdminAboutPage() {
  const [content, setContent] = useState(emptyContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const data = await getAboutContent();

        if (!mounted) return;

        const normalized = {
          ...emptyContent,
          ...(data || {}),
        };

        [
          "hero", "about", "lookingFor", "specialities",
          "doctors", "features", "statistics", "blogs", "closing",
          "uiText",
        ].forEach((key) => {
          normalized[key] = {
            ...emptyContent[key],
            ...(data?.[key] || {}),
          };
        });

        [
          "lookingFor", "specialities", "doctors",
          "features", "blogs",
        ].forEach((key) => {
          normalized[key].cards = Array.isArray(data?.[key]?.cards)
            ? data[key].cards
            : [];
        });

        normalized.statistics.items = Array.isArray(data?.statistics?.items)
          ? data.statistics.items
          : Array.isArray(data?.statistics)
            ? data.statistics
            : [];

        setContent(normalized);
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message || "Unable to load About Page."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const setField = (section, key, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [key]: value },
    }));
  };

  const updateItem = (section, index, key, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        cards: prev[section].cards.map((item, i) =>
          i === index ? { ...item, [key]: value } : item
        ),
      },
    }));
  };

  const addItem = (section) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        cards: [
          ...(prev[section]?.cards || []),
          { ...arrayDefaults[section] },
        ],
      },
    }));
  };

  const removeItem = (section, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        cards: prev[section].cards.filter((_, i) => i !== index),
      },
    }));
  };

  const updateStatistic = (index, key, value) => {
    setContent((prev) => ({
      ...prev,
      statistics: {
        ...prev.statistics,
        items: prev.statistics.items.map((item, i) =>
          i === index ? { ...item, [key]: value } : item
        ),
      },
    }));
  };

  const addStatistic = () => {
    setContent((prev) => ({
      ...prev,
      statistics: {
        ...prev.statistics,
        items: [...prev.statistics.items, { number: "", label: "" }],
      },
    }));
  };

  const removeStatistic = (index) => {
    setContent((prev) => ({
      ...prev,
      statistics: {
        ...prev.statistics,
        items: prev.statistics.items.filter((_, i) => i !== index),
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      await updateAboutContent(content);
      setToast({
        type: "success",
        message: "About Page updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update About Page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderArraySection = (section, title, description, fields, addLabel) => (
    <div className="panel-card" key={section}>
      <SectionHeading
        title={title}
        description={description}
        onAdd={() => addItem(section)}
        addLabel={addLabel}
      />

      {(content[section]?.cards || []).map((item, index) => (
        <div
          key={item._id || index}
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: 10,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <div className="panel-card-header">
            <h3 className="panel-card-title">{title} #{index + 1}</h3>
            <button
              type="button"
              className="panel-btn panel-btn-danger panel-btn-sm"
              onClick={() => removeItem(section, index)}
            >
              <FaTrash /> Remove
            </button>
          </div>

          <div className="panel-form-grid">
            {fields.map((field) => (
              field.type === "image" ? (
                <ImageField
                  key={field.key}
                  label={field.label}
                  value={item[field.key]}
                  onChange={(url) =>
                    updateItem(section, index, field.key, url)
                  }
                  onError={(msg) =>
                    setToast({ type: "error", message: msg })
                  }
                />
              ) : (
                <Field
                  key={field.key}
                  label={field.label}
                  value={item[field.key]}
                  textarea={field.type === "textarea"}
                  onChange={(value) =>
                    updateItem(section, index, field.key, value)
                  }
                />
              )
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <AdminLayout title="About Page Management">
        <div className="panel-loading">Loading About Page content...</div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="About Page Management">
        <div className="panel-error">{error}</div>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="About Page Management">
      <form onSubmit={handleSave}>
        <div className="panel-card">
          <SectionHeading title="1. Hero Section" />
          <div className="panel-form-grid">
            <Field label="Hero Title" value={content.hero.title}
              onChange={(v) => setField("hero", "title", v)} />
            <Field label="Hero Subtitle" value={content.hero.subtitle}
              onChange={(v) => setField("hero", "subtitle", v)} />
            <Field label="Hero Description" textarea value={content.hero.description}
              onChange={(v) => setField("hero", "description", v)} />
            <ImageField label="Hero Image" value={content.hero.image}
              onChange={(v) => setField("hero", "image", v)}
              onError={(msg) => setToast({ type: "error", message: msg })} />
          </div>
        </div>

        <div className="panel-card">
          <SectionHeading title="2. About Story" />
          <div className="panel-form-grid">
            <Field label="Section Label" value={content.about.label}
              onChange={(v) => setField("about", "label", v)} />
            <Field label="Section Title" value={content.about.title}
              onChange={(v) => setField("about", "title", v)} />
            <Field label="Primary Description" textarea value={content.about.description}
              onChange={(v) => setField("about", "description", v)} />
            <Field label="Secondary Description" textarea value={content.about.secondaryDescription}
              onChange={(v) => setField("about", "secondaryDescription", v)} />
            <ImageField label="Primary About Image" value={content.about.image}
              onChange={(v) => setField("about", "image", v)}
              onError={(msg) => setToast({ type: "error", message: msg })} />
            <ImageField label="Secondary About Image" value={content.about.secondaryImage}
              onChange={(v) => setField("about", "secondaryImage", v)}
              onError={(msg) => setToast({ type: "error", message: msg })} />
          </div>
        </div>

        {renderArraySection("lookingFor", "3. What Are You Looking For?",
          "Manage the cards in the Looking For section.", [
            { key: "title", label: "Card Title" },
            { key: "description", label: "Description", type: "textarea" },
            { key: "image", label: "Card Image", type: "image" },
            { key: "link", label: "Card Link" },
            { key: "icon", label: "Icon Name" },
          ], "Add Card")}

        <div className="panel-card">
          <SectionHeading title="4. Specialities Section" />
          <div className="panel-form-grid">
            <Field label="Section Label" value={content.specialities.label}
              onChange={(v) => setField("specialities", "label", v)} />
            <Field label="Section Title" value={content.specialities.title}
              onChange={(v) => setField("specialities", "title", v)} />
            <Field label="Description" textarea value={content.specialities.description}
              onChange={(v) => setField("specialities", "description", v)} />
          </div>
        </div>

        {renderArraySection("specialities", "Speciality Cards",
          "Manage each speciality displayed on About page.", [
            { key: "title", label: "Speciality Name" },
            { key: "description", label: "Description", type: "textarea" },
            { key: "detail", label: "Detail Text", type: "textarea" },
            { key: "icon", label: "Icon Name" },
            { key: "image", label: "Image", type: "image" },
          ], "Add Speciality")}

        <div className="panel-card">
          <SectionHeading title="5. Doctors Section" />
          <div className="panel-form-grid">
            <Field label="Section Label" value={content.doctors.label}
              onChange={(v) => setField("doctors", "label", v)} />
            <Field label="Section Title" value={content.doctors.title}
              onChange={(v) => setField("doctors", "title", v)} />
            <Field label="Description" textarea value={content.doctors.description}
              onChange={(v) => setField("doctors", "description", v)} />
          </div>
        </div>

        {renderArraySection("doctors", "Doctor Cards",
          "Manage doctors displayed on About page.", [
            { key: "name", label: "Doctor Name" },
            { key: "specialty", label: "Speciality" },
            { key: "experience", label: "Experience" },
            { key: "location", label: "Location" },
            { key: "image", label: "Doctor Image", type: "image" },
          ], "Add Doctor")}

        <div className="panel-card">
          <SectionHeading title="6. Features / Why Choose Us Section" />
          <div className="panel-form-grid">
            <Field label="Section Label" value={content.features.label}
              onChange={(v) => setField("features", "label", v)} />
            <Field label="Section Title" value={content.features.title}
              onChange={(v) => setField("features", "title", v)} />
            <Field label="Description" textarea value={content.features.description}
              onChange={(v) => setField("features", "description", v)} />
          </div>
        </div>

        {renderArraySection("features", "Feature Cards",
          "Manage the values and benefits shown on About page.", [
            { key: "title", label: "Feature Title" },
            { key: "description", label: "Description", type: "textarea" },
            { key: "icon", label: "Icon Name" },
          ], "Add Feature")}

        <div className="panel-card">
          <SectionHeading
            title="7. Statistics Section"
            onAdd={addStatistic}
            addLabel="Add Statistic"
          />
          <Field label="Statistics Section Title"
            value={content.statistics.title}
            onChange={(v) => setField("statistics", "title", v)} />

          {content.statistics.items.map((item, index) => (
            <div className="panel-form-grid" key={index}
              style={{ borderBottom: "1px solid #e2e8f0", padding: "14px 0" }}>
              <Field label="Number / Value" value={item.number ?? item.value}
                onChange={(v) => updateStatistic(index, "number", v)} />
              <Field label="Label" value={item.label}
                onChange={(v) => updateStatistic(index, "label", v)} />
              <button type="button" className="panel-btn panel-btn-danger panel-btn-sm"
                onClick={() => removeStatistic(index)}>
                <FaTrash /> Remove
              </button>
            </div>
          ))}
        </div>

        <div className="panel-card">
          <SectionHeading title="8. Blog Section" />
          <div className="panel-form-grid">
            <Field label="Section Label" value={content.blogs.label}
              onChange={(v) => setField("blogs", "label", v)} />
            <Field label="Section Title" value={content.blogs.title}
              onChange={(v) => setField("blogs", "title", v)} />
            <Field label="Description" textarea value={content.blogs.description}
              onChange={(v) => setField("blogs", "description", v)} />
          </div>
        </div>

        {renderArraySection("blogs", "Blog Cards",
          "Manage articles displayed on About page.", [
            { key: "title", label: "Article Title" },
            { key: "category", label: "Category" },
            { key: "date", label: "Date" },
            { key: "description", label: "Description", type: "textarea" },
            { key: "image", label: "Article Image", type: "image" },
            { key: "link", label: "Article Link" },
          ], "Add Article")}

        <div className="panel-card">
          <SectionHeading title="9. Closing CTA Section" />
          <div className="panel-form-grid">
            <Field label="CTA Title" value={content.closing.title}
              onChange={(v) => setField("closing", "title", v)} />
            <Field label="Button Text" value={content.closing.buttonText}
              onChange={(v) => setField("closing", "buttonText", v)} />
            <Field label="Button Link" value={content.closing.buttonLink}
              onChange={(v) => setField("closing", "buttonLink", v)} />
            <Field label="CTA Description" textarea value={content.closing.description}
              onChange={(v) => setField("closing", "description", v)} />
          </div>
        </div>

        <div className="panel-card">
          <SectionHeading
            title="10. Additional Public Page Text"
            description="Edit the small labels and buttons shown across the About page."
          />
          <div className="panel-form-grid">
            {Object.entries(content.uiText).map(([key, value]) => (
              <Field
                key={key}
                label={key.replace(/([A-Z])/g, " $1")}
                value={value}
                onChange={(v) => setField("uiText", key, v)}
              />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 24 }}>
          <button type="submit" className="panel-btn panel-btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save All About Changes"}
          </button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}