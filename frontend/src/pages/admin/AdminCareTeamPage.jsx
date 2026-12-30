
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaTrash,
  FaChevronDown,
  FaSave,
} from "react-icons/fa";

import AdminLayout from "./AdminLayout.jsx";
import Toast from "../../components/Toast.jsx";

import careTeamDefaultContent from "../../data/careTeamDefaultContent.js";

import {
  getCareTeamPage,
  initializeCareTeamPage,
  updateCareTeamPage,
} from "../../services/careTeamPageService.js";

const cloneDefaults = () =>
  JSON.parse(JSON.stringify(careTeamDefaultContent));

function Field({
  label,
  value,
  onChange,
  multiline = false,
  hint = "",
  type = "text",
}) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>

      {multiline ? (
        <textarea
          className="panel-textarea"
          rows={4}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      ) : (
        <input
          type={type}
          className="panel-input"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      )}

      {hint && (
        <small style={{ color: "#64748b", marginTop: 5 }}>
          {hint}
        </small>
      )}
    </div>
  );
}

function SectionCard({ number, title, description, children }) {
  return (
    <details className="panel-card ct-admin-section" open>
      <summary className="ct-admin-summary">
        <div className="ct-admin-section-title">
          <span className="ct-admin-number">{number}</span>

          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>

        <FaChevronDown className="ct-admin-chevron" />
      </summary>

      <div className="ct-admin-section-body">
        {children}
      </div>
    </details>
  );
}

function ItemHeader({ title, index, onRemove }) {
  return (
    <div className="ct-admin-item-header">
      <strong>
        {title} {index + 1}
      </strong>

      <button
        type="button"
        className="panel-btn panel-btn-secondary panel-btn-sm"
        onClick={onRemove}
      >
        <FaTrash /> Remove
      </button>
    </div>
  );
}

export default function AdminCareTeamPage() {
  const [content, setContent] = useState(cloneDefaults);
  const [loading, setLoading] = useState(true);

  // Internal state: first save initializes, later saves update.
  const [initialized, setInitialized] = useState(false);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const data = await getCareTeamPage();

        if (data) {
          setContent(data);
          setInitialized(true);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setContent(cloneDefaults());
          setInitialized(false);
        } else {
          setToast({
            type: "error",
            message:
              err.response?.data?.message ||
              "Unable to load Care Team content.",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, []);

  const updateField = (section, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }));
  };

  const updateArrayItem = (
    section,
    arrayName,
    index,
    field,
    value
  ) => {
    setContent((prev) => {
      const items = [...(prev[section]?.[arrayName] || [])];

      if (
        typeof items[index] === "object" &&
        items[index] !== null
      ) {
        items[index] = {
          ...items[index],
          [field]: value,
        };
      } else {
        items[index] = value;
      }

      return {
        ...prev,
        [section]: {
          ...(prev[section] || {}),
          [arrayName]: items,
        },
      };
    });
  };

  const addItem = (section, arrayName, item) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [arrayName]: [
          ...(prev[section]?.[arrayName] || []),
          item,
        ],
      },
    }));
  };

  const removeItem = (section, arrayName, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [arrayName]: (
          prev[section]?.[arrayName] || []
        ).filter((_, i) => i !== index),
      },
    }));
  };

  const saveContent = async () => {
    try {
      setSaving(true);

      if (initialized) {
        await updateCareTeamPage(content);

        setToast({
          type: "success",
          message: "Care Team content updated successfully.",
        });
      } else {
        await initializeCareTeamPage(content);

        setInitialized(true);

        setToast({
          type: "success",
          message: "Care Team content saved successfully.",
        });
      }
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to save Care Team content.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Care Team Content">
        <div className="panel-card panel-loading">
          Loading Care Team content...
        </div>
      </AdminLayout>
    );
  }

  const hero = content.hero || {};
  const intro = content.introduction || {};
  const departments = content.departments || {};
  const collaboration = content.collaboration || {};
  const values = content.values || {};
  const approach = content.approach || {};
  const cta = content.cta || {};

  return (
    <AdminLayout title="Care Team Content">
      <div className="ct-admin-page">

        {/* PAGE HEADER */}
        <div className="panel-card">
          <div className="panel-card-header">
            <div>
              <h2 className="panel-card-title">
                Care Team Page Content
              </h2>

              <p style={{ color: "#64748b", margin: "6px 0 0" }}>
                Manage the content displayed on your public Care Team page.
              </p>
            </div>

            <span className="ct-admin-status active">
              <span />
              Care Team Editor
            </span>
          </div>
        </div>

        {/* HERO */}
        <SectionCard
          number="01"
          title="Hero Section"
          description="Main heading, description and hero image."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={hero.eyebrow}
              onChange={(v) => updateField("hero", "eyebrow", v)}
            />

            <Field
              label="Button Label"
              value={hero.primaryLabel}
              onChange={(v) => updateField("hero", "primaryLabel", v)}
            />

            <Field
              label="Title First Part"
              value={hero.titleStart}
              onChange={(v) => updateField("hero", "titleStart", v)}
            />

            <Field
              label="Title Emphasis"
              value={hero.titleEmphasis}
              onChange={(v) => updateField("hero", "titleEmphasis", v)}
            />

            <Field
              label="Note Title"
              value={hero.noteTitle}
              onChange={(v) => updateField("hero", "noteTitle", v)}
            />

            <Field
              label="Note Description"
              value={hero.noteDescription}
              onChange={(v) => updateField("hero", "noteDescription", v)}
            />

            <Field
              label="Hero Image URL"
              value={hero.image}
              onChange={(v) => updateField("hero", "image", v)}
              hint="Paste a publicly accessible image URL."
            />

            <Field
              label="Hero Image Alt Text"
              value={hero.imageAlt}
              onChange={(v) => updateField("hero", "imageAlt", v)}
            />

            <Field
              label="Image Label"
              value={hero.imageLabel}
              onChange={(v) => updateField("hero", "imageLabel", v)}
            />

            <Field
              label="Image Label Description"
              value={hero.imageLabelDescription}
              onChange={(v) =>
                updateField("hero", "imageLabelDescription", v)
              }
            />
          </div>

          <Field
            label="Hero Description"
            multiline
            value={hero.description}
            onChange={(v) => updateField("hero", "description", v)}
          />

          {hero.image && (
            <div className="ct-admin-image-preview">
              <label>Hero Image Preview</label>
              <img
                src={hero.image}
                alt={hero.imageAlt || "Hero preview"}
              />
            </div>
          )}
        </SectionCard>

        {/* INTRODUCTION */}
        <SectionCard
          number="02"
          title="Introduction"
          description="Introduction heading and paragraphs."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={intro.eyebrow}
              onChange={(v) =>
                updateField("introduction", "eyebrow", v)
              }
            />

            <Field
              label="Section Title"
              value={intro.title}
              onChange={(v) =>
                updateField("introduction", "title", v)
              }
            />
          </div>

          <div className="ct-admin-list-heading">
            <h4>Introduction Paragraphs</h4>
            <span>{(intro.paragraphs || []).length} paragraphs</span>
          </div>

          {(intro.paragraphs || []).map((paragraph, index) => (
            <div className="ct-admin-item" key={index}>
              <ItemHeader
                title="Paragraph"
                index={index}
                onRemove={() =>
                  removeItem("introduction", "paragraphs", index)
                }
              />

              <Field
                label="Paragraph Content"
                multiline
                value={paragraph}
                onChange={(v) =>
                  updateArrayItem(
                    "introduction",
                    "paragraphs",
                    index,
                    null,
                    v
                  )
                }
              />
            </div>
          ))}

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={() =>
              addItem("introduction", "paragraphs", "")
            }
          >
            <FaPlus /> Add Paragraph
          </button>
        </SectionCard>

        {/* DEPARTMENTS */}
        <SectionCard
          number="03"
          title="Team Departments"
          description="Manage the healthcare department cards."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={departments.eyebrow}
              onChange={(v) =>
                updateField("departments", "eyebrow", v)
              }
            />

            <Field
              label="Title First Part"
              value={departments.titleStart}
              onChange={(v) =>
                updateField("departments", "titleStart", v)
              }
            />

            <Field
              label="Title Emphasis"
              value={departments.titleEmphasis}
              onChange={(v) =>
                updateField("departments", "titleEmphasis", v)
              }
            />
          </div>

          <Field
            label="Section Description"
            multiline
            value={departments.description}
            onChange={(v) =>
              updateField("departments", "description", v)
            }
          />

          <div className="ct-admin-list-heading">
            <h4>Department Cards</h4>
            <span>{(departments.items || []).length} departments</span>
          </div>

          {(departments.items || []).map((item, index) => (
            <div className="ct-admin-item" key={index}>
              <ItemHeader
                title="Department"
                index={index}
                onRemove={() =>
                  removeItem("departments", "items", index)
                }
              />

              <div className="panel-form-grid">
                <Field
                  label="Number"
                  value={item.number}
                  onChange={(v) =>
                    updateArrayItem(
                      "departments", "items", index, "number", v
                    )
                  }
                />

                <Field
                  label="Icon Name"
                  value={item.icon}
                  onChange={(v) =>
                    updateArrayItem(
                      "departments", "items", index, "icon", v
                    )
                  }
                  hint="Example: user-doctor, hospital"
                />

                <Field
                  label="Department Title"
                  value={item.title}
                  onChange={(v) =>
                    updateArrayItem(
                      "departments", "items", index, "title", v
                    )
                  }
                />

                <Field
                  label="Tag"
                  value={item.tag}
                  onChange={(v) =>
                    updateArrayItem(
                      "departments", "items", index, "tag", v
                    )
                  }
                />

                <Field
                  label="Image URL"
                  value={item.image}
                  onChange={(v) =>
                    updateArrayItem(
                      "departments", "items", index, "image", v
                    )
                  }
                />
              </div>

              <Field
                label="Department Description"
                multiline
                value={item.description}
                onChange={(v) =>
                  updateArrayItem(
                    "departments", "items", index, "description", v
                  )
                }
              />

              {item.image && (
                <div className="ct-admin-image-preview">
                  <label>Department Image Preview</label>
                  <img
                    src={item.image}
                    alt={item.title || "Department"}
                  />
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={() =>
              addItem("departments", "items", {
                number: String(
                  (departments.items || []).length + 1
                ).padStart(2, "0"),
                icon: "user-doctor",
                title: "",
                description: "",
                image: "",
                tag: "",
              })
            }
          >
            <FaPlus /> Add Department
          </button>
        </SectionCard>

        {/* COLLABORATION */}
        <SectionCard
          number="04"
          title="Collaboration"
          description="Explain how the healthcare team works together."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={collaboration.eyebrow}
              onChange={(v) =>
                updateField("collaboration", "eyebrow", v)
              }
            />

            <Field
              label="Image URL"
              value={collaboration.image}
              onChange={(v) =>
                updateField("collaboration", "image", v)
              }
            />

            <Field
              label="Image Alt Text"
              value={collaboration.imageAlt}
              onChange={(v) =>
                updateField("collaboration", "imageAlt", v)
              }
            />

            <Field
              label="Image Caption"
              value={collaboration.caption}
              onChange={(v) =>
                updateField("collaboration", "caption", v)
              }
            />

            <Field
              label="Link Label"
              value={collaboration.linkLabel}
              onChange={(v) =>
                updateField("collaboration", "linkLabel", v)
              }
            />

            <Field
              label="Link URL"
              value={collaboration.linkUrl}
              onChange={(v) =>
                updateField("collaboration", "linkUrl", v)
              }
            />
          </div>

          <Field
            label="Section Title"
            multiline
            value={collaboration.title}
            onChange={(v) =>
              updateField("collaboration", "title", v)
            }
          />

          <Field
            label="Description"
            multiline
            value={collaboration.description}
            onChange={(v) =>
              updateField("collaboration", "description", v)
            }
          />

          {collaboration.image && (
            <div className="ct-admin-image-preview">
              <label>Collaboration Image Preview</label>
              <img
                src={collaboration.image}
                alt={collaboration.imageAlt || "Collaboration"}
              />
            </div>
          )}

          <div className="ct-admin-list-heading">
            <h4>Collaboration Points</h4>
            <span>{(collaboration.bullets || []).length} points</span>
          </div>

          {(collaboration.bullets || []).map((bullet, index) => (
            <div className="ct-admin-item" key={index}>
              <ItemHeader
                title="Point"
                index={index}
                onRemove={() =>
                  removeItem("collaboration", "bullets", index)
                }
              />

              <Field
                label="Point Content"
                value={bullet}
                onChange={(v) =>
                  updateArrayItem(
                    "collaboration", "bullets", index, null, v
                  )
                }
              />
            </div>
          ))}

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={() =>
              addItem("collaboration", "bullets", "")
            }
          >
            <FaPlus /> Add Collaboration Point
          </button>
        </SectionCard>

        {/* VALUES */}
        <SectionCard
          number="05"
          title="Team Values"
          description="Manage the principles and values of your care team."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={values.eyebrow}
              onChange={(v) => updateField("values", "eyebrow", v)}
            />

            <Field
              label="Title First Part"
              value={values.titleStart}
              onChange={(v) => updateField("values", "titleStart", v)}
            />

            <Field
              label="Title Emphasis"
              value={values.titleEmphasis}
              onChange={(v) =>
                updateField("values", "titleEmphasis", v)
              }
            />
          </div>

          <Field
            label="Section Description"
            multiline
            value={values.description}
            onChange={(v) =>
              updateField("values", "description", v)
            }
          />

          <div className="ct-admin-list-heading">
            <h4>Value Cards</h4>
            <span>{(values.items || []).length} values</span>
          </div>

          {(values.items || []).map((item, index) => (
            <div className="ct-admin-item" key={index}>
              <ItemHeader
                title="Value"
                index={index}
                onRemove={() =>
                  removeItem("values", "items", index)
                }
              />

              <div className="panel-form-grid">
                <Field
                  label="Icon Name"
                  value={item.icon}
                  onChange={(v) =>
                    updateArrayItem(
                      "values", "items", index, "icon", v
                    )
                  }
                />

                <Field
                  label="Value Title"
                  value={item.title}
                  onChange={(v) =>
                    updateArrayItem(
                      "values", "items", index, "title", v
                    )
                  }
                />
              </div>

              <Field
                label="Description"
                multiline
                value={item.description}
                onChange={(v) =>
                  updateArrayItem(
                    "values", "items", index, "description", v
                  )
                }
              />
            </div>
          ))}

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={() =>
              addItem("values", "items", {
                icon: "heart-pulse",
                title: "",
                description: "",
              })
            }
          >
            <FaPlus /> Add Team Value
          </button>
        </SectionCard>

        {/* APPROACH */}
        <SectionCard
          number="06"
          title="Care Approach"
          description="Manage the steps in your patient care journey."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={approach.eyebrow}
              onChange={(v) =>
                updateField("approach", "eyebrow", v)
              }
            />

            <Field
              label="Title First Part"
              value={approach.titleStart}
              onChange={(v) =>
                updateField("approach", "titleStart", v)
              }
            />

            <Field
              label="Title Emphasis"
              value={approach.titleEmphasis}
              onChange={(v) =>
                updateField("approach", "titleEmphasis", v)
              }
            />
          </div>

          <Field
            label="Section Description"
            multiline
            value={approach.description}
            onChange={(v) =>
              updateField("approach", "description", v)
            }
          />

          <div className="ct-admin-list-heading">
            <h4>Care Steps</h4>
            <span>{(approach.steps || []).length} steps</span>
          </div>

          {(approach.steps || []).map((step, index) => (
            <div className="ct-admin-item" key={index}>
              <ItemHeader
                title="Step"
                index={index}
                onRemove={() =>
                  removeItem("approach", "steps", index)
                }
              />

              <div className="panel-form-grid">
                <Field
                  label="Step Number"
                  value={step.number}
                  onChange={(v) =>
                    updateArrayItem(
                      "approach", "steps", index, "number", v
                    )
                  }
                />

                <Field
                  label="Icon Name"
                  value={step.icon}
                  onChange={(v) =>
                    updateArrayItem(
                      "approach", "steps", index, "icon", v
                    )
                  }
                />

                <Field
                  label="Step Title"
                  value={step.title}
                  onChange={(v) =>
                    updateArrayItem(
                      "approach", "steps", index, "title", v
                    )
                  }
                />
              </div>

              <Field
                label="Step Description"
                multiline
                value={step.description}
                onChange={(v) =>
                  updateArrayItem(
                    "approach", "steps", index, "description", v
                  )
                }
              />
            </div>
          ))}

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={() =>
              addItem("approach", "steps", {
                number: String(
                  (approach.steps || []).length + 1
                ).padStart(2, "0"),
                icon: "comments",
                title: "",
                description: "",
              })
            }
          >
            <FaPlus /> Add Care Step
          </button>
        </SectionCard>

        {/* CTA */}
        <SectionCard
          number="07"
          title="Call To Action"
          description="Manage the final action section of the Care Team page."
        >
          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={cta.eyebrow}
              onChange={(v) => updateField("cta", "eyebrow", v)}
            />

            <Field
              label="Title"
              value={cta.title}
              onChange={(v) => updateField("cta", "title", v)}
            />

            <Field
              label="Primary Button Label"
              value={cta.primaryLabel}
              onChange={(v) =>
                updateField("cta", "primaryLabel", v)
              }
            />

            <Field
              label="Primary Button URL"
              value={cta.primaryUrl}
              onChange={(v) =>
                updateField("cta", "primaryUrl", v)
              }
            />

            <Field
              label="Secondary Button Label"
              value={cta.secondaryLabel}
              onChange={(v) =>
                updateField("cta", "secondaryLabel", v)
              }
            />

            <Field
              label="Secondary Button URL"
              value={cta.secondaryUrl}
              onChange={(v) =>
                updateField("cta", "secondaryUrl", v)
              }
            />
          </div>

          <Field
            label="CTA Description"
            multiline
            value={cta.description}
            onChange={(v) =>
              updateField("cta", "description", v)
            }
          />
        </SectionCard>

        {/* SAVE BUTTON */}
        <div className="ct-admin-save-row">
          <div>
            <strong>Care Team Content</strong>
            <p>
              Save your changes to update the public Care Team page.
            </p>
          </div>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={saveContent}
            disabled={saving}
          >
            <FaSave />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </div>

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
