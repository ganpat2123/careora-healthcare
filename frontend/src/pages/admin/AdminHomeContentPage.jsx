
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getHomeContent,
  updateHomeContent,
} from "../../services/adminService.js";

const TABS = [
  { id: "whyChoose", label: "Why Choose" },
  { id: "services", label: "Services" },
  { id: "specialities", label: "Specialities" },
  { id: "careFinder", label: "Care Finder" },
  { id: "doctorsSection", label: "Featured Doctors" },
  { id: "statistics", label: "Statistics" },
  { id: "howItWorks", label: "How It Works" },
  { id: "testimonials", label: "Testimonials" },
  { id: "blog", label: "Blog Preview" },
  { id: "faq", label: "FAQ Preview" },
  { id: "cta", label: "CTA" },
];

const cardTemplates = {
  services: {
    title: "",
    description: "",
    linkLabel: "",
    href: "",
    imageUrl: "",
  },
  specialities: {
    title: "",
    detail: "",
    description: "",
    imageUrl: "",
    href: "",
  },
  doctorsSection: {
    name: "",
    specialty: "",
    experience: "",
    location: "",
    imageUrl: "",
    href: "",
  },
  testimonials: {
    name: "",
    detail: "",
    quote: "",
    imageUrl: "",
  },
};

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  placeholder = "",
  maxLength,
}) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>
      {multiline ? (
        <textarea
          className="panel-textarea"
          rows={3}
          value={value ?? ""}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className="panel-input"
          type={type}
          value={value ?? ""}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

function SectionHeadingFields({ section, content, updateField }) {
  const data = content?.[section] || {};

  return (
    <>
      <TextField
        label="Eyebrow"
        value={data.eyebrow}
        onChange={(value) => updateField(section, "eyebrow", value)}
      />
      <TextField
        label="Title"
        value={data.title}
        onChange={(value) => updateField(section, "title", value)}
      />
      {Object.prototype.hasOwnProperty.call(data, "accent") && (
        <TextField
          label="Title Accent"
          value={data.accent}
          onChange={(value) => updateField(section, "accent", value)}
        />
      )}
      {Object.prototype.hasOwnProperty.call(data, "description") && (
        <div className="panel-form-field full">
          <TextField
            label="Description"
            value={data.description}
            multiline
            onChange={(value) => updateField(section, "description", value)}
          />
        </div>
      )}
    </>
  );
}

export default function AdminHomeContentPage() {
  const [content, setContent] = useState(null);
  const [activeTab, setActiveTab] = useState("whyChoose");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getHomeContent();
      setContent(data || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load Home Page content."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const updateSectionField = (section, field, value) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [field]: value,
      },
    }));
  };

  const updateArrayItem = (section, arrayField, index, field, value) => {
    setContent((previous) => {
      const items = [...(previous?.[section]?.[arrayField] || [])];
      items[index] = { ...items[index], [field]: value };

      return {
        ...previous,
        [section]: {
          ...(previous?.[section] || {}),
          [arrayField]: items,
        },
      };
    });
  };

  const addArrayItem = (section, arrayField, template) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [arrayField]: [
          ...(previous?.[section]?.[arrayField] || []),
          { ...template },
        ],
      },
    }));
  };

  const removeArrayItem = (section, arrayField, index) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [arrayField]: (previous?.[section]?.[arrayField] || []).filter(
          (_, itemIndex) => itemIndex !== index
        ),
      },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      await updateHomeContent(content);
      setToast({
        type: "success",
        message: "Home Page content saved successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to save Home Page content.",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderCardFields = (section, card, index) => {
    const update = (field, value) =>
      updateArrayItem(section, "cards", index, field, value);

    let fields = [];

    if (section === "services") {
      fields = [
        ["title", "Service Title"],
        ["description", "Description", true],
        ["linkLabel", "Link Label"],
        ["href", "Link URL"],
      ];
    } else if (section === "specialities") {
      fields = [
        ["title", "Speciality Name"],
        ["detail", "Short Detail"],
        ["description", "Description", true],
        ["href", "Link URL"],
      ];
    } else if (section === "doctorsSection") {
      fields = [
        ["name", "Doctor Name"],
        ["specialty", "Specialty"],
        ["experience", "Experience"],
        ["location", "Location"],
        ["href", "Profile Link"],
      ];
    } else {
      fields = [
        ["name", "Patient Name"],
        ["detail", "Patient Detail"],
        ["quote", "Testimonial", true],
      ];
    }

    return (
      <div className="panel-card" key={card._id || index}>
        <div className="panel-card-header">
          <strong>
            {section === "doctorsSection"
              ? `Doctor ${index + 1}`
              : section === "testimonials"
                ? `Testimonial ${index + 1}`
                : `${section === "services" ? "Service" : "Speciality"} ${index + 1}`}
          </strong>

          <button
            type="button"
            className="panel-btn panel-btn-danger panel-btn-sm"
            onClick={() => removeArrayItem(section, "cards", index)}
          >
            <FaTrash /> Remove
          </button>
        </div>

        <div className="panel-form-grid">
          {fields.map(([field, label, multiline]) => (
            <div
              className={`panel-form-field ${multiline ? "full" : ""}`}
              key={field}
            >
              <TextField
                label={label}
                value={card[field]}
                multiline={Boolean(multiline)}
                onChange={(value) => update(field, value)}
              />
            </div>
          ))}

          <div className="panel-form-field full">
            <ImageUploadField
              label="Card Image"
              value={card.imageUrl || ""}
              onChange={(url) => update("imageUrl", url)}
              onError={(message) =>
                setToast({ type: "error", message })
              }
            />
          </div>
        </div>
      </div>
    );
  };

  const renderCardsSection = (section) => {
    const cards = content?.[section]?.cards || [];

    return (
      <>
        <SectionHeadingFields
          section={section}
          content={content}
          updateField={updateSectionField}
        />

        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>Cards ({cards.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem(
                  section,
                  "cards",
                  cardTemplates[section]
                )
              }
            >
              <FaPlus /> Add Card
            </button>
          </div>

          {cards.length === 0 && (
            <div className="panel-empty">No cards added yet.</div>
          )}

          {cards.map((card, index) =>
            renderCardFields(section, card, index)
          )}
        </div>
      </>
    );
  };

  const renderWhyChoose = () => {
    const section = content.whyChoose || {};
    const values = section.values || [];

    return (
      <div className="panel-form-grid">
        <SectionHeadingFields
          section="whyChoose"
          content={content}
          updateField={updateSectionField}
        />

        <TextField
          label="Link Label"
          value={section.linkLabel}
          onChange={(value) =>
            updateSectionField("whyChoose", "linkLabel", value)
          }
        />

        <div className="panel-form-field full">
          <ImageUploadField
            label="Section Image"
            value={section.imageUrl || ""}
            onChange={(url) =>
              updateSectionField("whyChoose", "imageUrl", url)
            }
            onError={(message) =>
              setToast({ type: "error", message })
            }
          />
        </div>

        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>Why Choose Values ({values.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem("whyChoose", "values", {
                  title: "",
                  description: "",
                  icon: "heart",
                })
              }
            >
              <FaPlus /> Add Value
            </button>
          </div>

          {values.map((item, index) => (
            <div className="panel-card" key={item._id || index}>
              <div className="panel-card-header">
                <strong>Value {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() =>
                    removeArrayItem("whyChoose", "values", index)
                  }
                >
                  <FaTrash /> Remove
                </button>
              </div>

              <div className="panel-form-grid">
                <TextField
                  label="Title"
                  value={item.title}
                  onChange={(value) =>
                    updateArrayItem(
                      "whyChoose",
                      "values",
                      index,
                      "title",
                      value
                    )
                  }
                />
                <TextField
                  label="Icon"
                  value={item.icon}
                  onChange={(value) =>
                    updateArrayItem(
                      "whyChoose",
                      "values",
                      index,
                      "icon",
                      value
                    )
                  }
                  placeholder="heart, doctor, calendar"
                />
                <div className="panel-form-field full">
                  <TextField
                    label="Description"
                    value={item.description}
                    multiline
                    onChange={(value) =>
                      updateArrayItem(
                        "whyChoose",
                        "values",
                        index,
                        "description",
                        value
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCareFinder = () => {
    const section = content.careFinder || {};

    return (
      <div className="panel-form-grid">
        <SectionHeadingFields
          section="careFinder"
          content={content}
          updateField={updateSectionField}
        />
        <TextField
          label="Button Label"
          value={section.buttonLabel}
          onChange={(value) =>
            updateSectionField("careFinder", "buttonLabel", value)
          }
        />
        <div className="panel-form-field full">
          <TextField
            label="Care Locations (comma-separated)"
            value={(section.locations || []).join(", ")}
            onChange={(value) =>
              updateSectionField(
                "careFinder",
                "locations",
                value.split(",").map((item) => item.trim()).filter(Boolean)
              )
            }
            placeholder="Downtown, Northside, West End"
          />
        </div>
      </div>
    );
  };

  const renderStatistics = () => {
    const cards = content.statistics?.cards || [];

    return (
      <div className="panel-form-grid">
        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>Statistics ({cards.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem("statistics", "cards", {
                  value: 0,
                  label: "",
                  icon: "heart",
                  number: "",
                })
              }
            >
              <FaPlus /> Add Statistic
            </button>
          </div>

          {cards.map((item, index) => (
            <div className="panel-card" key={item._id || index}>
              <div className="panel-card-header">
                <strong>Statistic {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() =>
                    removeArrayItem("statistics", "cards", index)
                  }
                >
                  <FaTrash /> Remove
                </button>
              </div>

              <div className="panel-form-grid">
                <TextField
                  label="Value"
                  type="number"
                  value={item.value}
                  onChange={(value) =>
                    updateArrayItem(
                      "statistics",
                      "cards",
                      index,
                      "value",
                      Number(value)
                    )
                  }
                />
                <TextField
                  label="Label"
                  value={item.label}
                  onChange={(value) =>
                    updateArrayItem(
                      "statistics",
                      "cards",
                      index,
                      "label",
                      value
                    )
                  }
                />
                <TextField
                  label="Icon"
                  value={item.icon}
                  onChange={(value) =>
                    updateArrayItem(
                      "statistics",
                      "cards",
                      index,
                      "icon",
                      value
                    )
                  }
                />
                <TextField
                  label="Number"
                  value={item.number}
                  onChange={(value) =>
                    updateArrayItem(
                      "statistics",
                      "cards",
                      index,
                      "number",
                      value
                    )
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSteps = () => {
    const section = content.howItWorks || {};
    const steps = section.steps || [];

    return (
      <div className="panel-form-grid">
        <SectionHeadingFields
          section="howItWorks"
          content={content}
          updateField={updateSectionField}
        />

        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>Steps ({steps.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem("howItWorks", "steps", {
                  number: String(steps.length + 1).padStart(2, "0"),
                  title: "",
                  description: "",
                  icon: "stethoscope",
                })
              }
            >
              <FaPlus /> Add Step
            </button>
          </div>

          {steps.map((step, index) => (
            <div className="panel-card" key={step._id || index}>
              <div className="panel-card-header">
                <strong>Step {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() =>
                    removeArrayItem("howItWorks", "steps", index)
                  }
                >
                  <FaTrash /> Remove
                </button>
              </div>

              <div className="panel-form-grid">
                {["number", "title", "icon"].map((field) => (
                  <TextField
                    key={field}
                    label={
                      field === "number"
                        ? "Step Number"
                        : field === "icon"
                          ? "Icon"
                          : "Title"
                    }
                    value={step[field]}
                    onChange={(value) =>
                      updateArrayItem(
                        "howItWorks",
                        "steps",
                        index,
                        field,
                        value
                      )
                    }
                  />
                ))}
                <div className="panel-form-field full">
                  <TextField
                    label="Description"
                    value={step.description}
                    multiline
                    onChange={(value) =>
                      updateArrayItem(
                        "howItWorks",
                        "steps",
                        index,
                        "description",
                        value
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderBlog = () => {
    const section = content.blog || {};
    const articles = section.articles || [];

    return (
      <div className="panel-form-grid">
        <SectionHeadingFields
          section="blog"
          content={content}
          updateField={updateSectionField}
        />

        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>Blog Articles ({articles.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem("blog", "articles", {
                  category: "",
                  date: "",
                  title: "",
                  description: "",
                  more: "",
                  imageUrl: "",
                })
              }
            >
              <FaPlus /> Add Article
            </button>
          </div>

          {articles.map((article, index) => (
            <div className="panel-card" key={article._id || index}>
              <div className="panel-card-header">
                <strong>Article {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() =>
                    removeArrayItem("blog", "articles", index)
                  }
                >
                  <FaTrash /> Remove
                </button>
              </div>

              <div className="panel-form-grid">
                {[
                  ["title", "Article Title"],
                  ["category", "Category"],
                  ["date", "Date"],
                  ["more", "Read More Link"],
                ].map(([field, label]) => (
                  <TextField
                    key={field}
                    label={label}
                    value={article[field]}
                    onChange={(value) =>
                      updateArrayItem(
                        "blog",
                        "articles",
                        index,
                        field,
                        value
                      )
                    }
                  />
                ))}
                <div className="panel-form-field full">
                  <TextField
                    label="Description"
                    value={article.description}
                    multiline
                    onChange={(value) =>
                      updateArrayItem(
                        "blog",
                        "articles",
                        index,
                        "description",
                        value
                      )
                    }
                  />
                </div>
                <div className="panel-form-field full">
                  <ImageUploadField
                    label="Article Image"
                    value={article.imageUrl || ""}
                    onChange={(url) =>
                      updateArrayItem(
                        "blog",
                        "articles",
                        index,
                        "imageUrl",
                        url
                      )
                    }
                    onError={(message) =>
                      setToast({ type: "error", message })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFaq = () => {
    const section = content.faq || {};
    const items = section.items || [];

    return (
      <div className="panel-form-grid">
        <SectionHeadingFields
          section="faq"
          content={content}
          updateField={updateSectionField}
        />

        <div className="panel-form-field full">
          <div className="panel-card-header">
            <strong>FAQ Items ({items.length})</strong>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() =>
                addArrayItem("faq", "items", {
                  question: "",
                  answer: "",
                })
              }
            >
              <FaPlus /> Add FAQ
            </button>
          </div>

          {items.map((item, index) => (
            <div className="panel-card" key={item._id || index}>
              <div className="panel-card-header">
                <strong>FAQ {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() => removeArrayItem("faq", "items", index)}
                >
                  <FaTrash /> Remove
                </button>
              </div>

              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <TextField
                    label="Question"
                    value={item.question}
                    onChange={(value) =>
                      updateArrayItem(
                        "faq",
                        "items",
                        index,
                        "question",
                        value
                      )
                    }
                  />
                </div>
                <div className="panel-form-field full">
                  <TextField
                    label="Answer"
                    value={item.answer}
                    multiline
                    onChange={(value) =>
                      updateArrayItem(
                        "faq",
                        "items",
                        index,
                        "answer",
                        value
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCta = () => (
    <div className="panel-form-grid">
      <SectionHeadingFields
        section="cta"
        content={content}
        updateField={updateSectionField}
      />
      <TextField
        label="Button Label"
        value={content.cta?.buttonLabel}
        onChange={(value) =>
          updateSectionField("cta", "buttonLabel", value)
        }
      />
    </div>
  );

  const renderActiveSection = () => {
    switch (activeTab) {
      case "whyChoose":
        return renderWhyChoose();
      case "services":
      case "specialities":
        return renderCardsSection(activeTab);
      case "doctorsSection":
        return (
          <div className="panel-form-grid">
            <SectionHeadingFields
              section="doctorsSection"
              content={content}
              updateField={updateSectionField}
            />
            <div className="panel-form-field full">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "16px",
                  padding: "20px 24px",
                  background: "#f3f7f8",
                  border: "1px solid #d9e4e7",
                  borderRadius: "12px",
                }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: "15px", color: "#0c2d36", marginBottom: "4px" }}>
                    Manage Homepage Doctor Cards (Live from Doctors Directory)
                  </strong>
                  <span style={{ fontSize: "13px", color: "#52676f" }}>
                    Add, edit, upload photos, or toggle visibility for the 10 doctors shown on the homepage (heart specialists appear first).
                  </span>
                </div>
                <a
                  href="/admin/doctors"
                  className="panel-btn panel-btn-primary"
                  style={{ textDecoration: "none", whiteSpace: "nowrap" }}
                >
                  Edit Doctors &amp; Linking →
                </a>
              </div>
            </div>
          </div>
        );
      case "testimonials":
        return (
          <div className="panel-form-grid">
            {renderCardsSection(activeTab)}
            <div className="panel-form-field full">
              <p className="panel-help-text">Publish patient stories only after receiving the patient's permission. Never add invented names or quotes.</p>
            </div>
          </div>
        );
      case "careFinder":
        return renderCareFinder();
      case "statistics":
        return renderStatistics();
      case "howItWorks":
        return renderSteps();
      case "blog":
        return renderBlog();
      case "faq":
        return renderFaq();
      case "cta":
        return renderCta();
      default:
        return null;
    }
  };

  return (
    <AdminLayout title="Home Page Sections">
      {loading ? (
        <div className="panel-loading">Loading Home Page content...</div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: 10 }}
            onClick={loadContent}
          >
            Retry
          </button>
        </div>
      ) : !content ? (
        <div className="panel-empty">Home Page content not found.</div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">Edit Home Page</h2>
              <button
                type="submit"
                className="panel-btn panel-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 7,
                marginBottom: 20,
              }}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`panel-btn panel-btn-sm ${
                    activeTab === tab.id
                      ? "panel-btn-primary"
                      : "panel-btn-secondary"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="panel-form-grid">{renderActiveSection()}</div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 20,
              }}
            >
              <button
                type="submit"
                className="panel-btn panel-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Home Page Changes"}
              </button>
            </div>
          </div>
        </form>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
