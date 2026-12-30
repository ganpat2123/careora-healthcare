
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getHowItWorksContent,
  updateHowItWorksContent,
  initializeHowItWorksContent,
} from "../../services/adminService.js";

const defaultContent = {
  hero: {
    eyebrow: "",
    titleLineOne: "",
    titleLineTwo: "",
    description: "",
    image: "",
    imageAlt: "",
    floatingTitle: "",
    floatingSubtitle: "",
    buttonText: "",
    buttonLink: "/find-a-clinician",
    secondaryButtonText: "",
    secondaryButtonLink: "/services",
    trustPoints: [],
  },
  process: {
    eyebrow: "",
    title: "",
    description: "",
    steps: [],
  },
  experience: {
    eyebrow: "",
    title: "",
    description: "",
    image: "",
    imageAlt: "",
    benefits: [],
    buttonText: "",
    buttonLink: "/find-a-clinician",
  },
  cta: {
    eyebrow: "",
    title: "",
    description: "",
    buttonText: "",
    buttonLink: "/find-a-clinician",
    secondaryButtonText: "",
    secondaryButtonLink: "/services",
  },
};

const normalizeContent = (data = {}) => ({
  ...defaultContent,
  ...data,
  hero: {
    ...defaultContent.hero,
    ...(data.hero || {}),
    trustPoints: Array.isArray(data.hero?.trustPoints)
      ? data.hero.trustPoints
      : [],
  },
  process: {
    ...defaultContent.process,
    ...(data.process || {}),
    steps: Array.isArray(data.process?.steps)
      ? data.process.steps
      : [],
  },
  experience: {
    ...defaultContent.experience,
    ...(data.experience || {}),
    benefits: Array.isArray(data.experience?.benefits)
      ? data.experience.benefits
      : [],
  },
  cta: {
    ...defaultContent.cta,
    ...(data.cta || {}),
  },
});

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  placeholder = "",
}) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>
      {multiline ? (
        <textarea
          className="panel-textarea"
          rows={3}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className="panel-input"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

function SectionHeader({ title, description }) {
  return (
    <div className="panel-card-header">
      <div>
        <h2 className="panel-card-title">{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

export default function AdminHowItWorksPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [error, setError] = useState("");
  const [needsInitialization, setNeedsInitialization] = useState(false);
  const [toast, setToast] = useState(null);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError("");
      setNeedsInitialization(false);

      const data = await getHowItWorksContent();
      setContent(normalizeContent(data));
    } catch (err) {
      const status = err.response?.status;

      if (status === 404) {
        setNeedsInitialization(true);
        setContent(null);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load How It Works page."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const updateSection = (section, field, value) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [field]: value,
      },
    }));
  };

  const updateArrayItem = (section, arrayName, index, value) => {
    setContent((previous) => {
      const items = [...(previous?.[section]?.[arrayName] || [])];
      items[index] = value;

      return {
        ...previous,
        [section]: {
          ...(previous?.[section] || {}),
          [arrayName]: items,
        },
      };
    });
  };

  const addStringItem = (section, arrayName) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [arrayName]: [
          ...(previous?.[section]?.[arrayName] || []),
          "",
        ],
      },
    }));
  };

  const removeArrayItem = (section, arrayName, index) => {
    setContent((previous) => ({
      ...previous,
      [section]: {
        ...(previous?.[section] || {}),
        [arrayName]: (previous?.[section]?.[arrayName] || []).filter(
          (_, itemIndex) => itemIndex !== index
        ),
      },
    }));
  };

  const addStep = () => {
    const steps = content?.process?.steps || [];

    updateSection("process", "steps", [
      ...steps,
      {
        number: String(steps.length + 1).padStart(2, "0"),
        icon: "search",
        title: "",
        description: "",
      },
    ]);
  };

  const updateStep = (index, field, value) => {
    const steps = [...(content?.process?.steps || [])];
    steps[index] = { ...steps[index], [field]: value };
    updateSection("process", "steps", steps);
  };

  const initializePage = async () => {
    try {
      setInitializing(true);
      const data = await initializeHowItWorksContent();
      setContent(normalizeContent(data));
      setNeedsInitialization(false);
      setToast({
        type: "success",
        message: "Default How It Works content initialized.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to initialize How It Works page.",
      });
    } finally {
      setInitializing(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      await updateHowItWorksContent(content);

      setToast({
        type: "success",
        message: "How It Works page updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update How It Works page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderStringList = (section, arrayName, title, placeholder) => {
    const items = content?.[section]?.[arrayName] || [];

    return (
      <div className="panel-form-field full">
        <div className="panel-card-header">
          <strong>{title} ({items.length})</strong>
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            onClick={() => addStringItem(section, arrayName)}
            disabled={saving}
          >
            <FaPlus /> Add
          </button>
        </div>

        {items.map((item, index) => (
          <div
            key={`${section}-${arrayName}-${index}`}
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <input
              className="panel-input"
              value={item || ""}
              placeholder={placeholder}
              onChange={(event) =>
                updateArrayItem(
                  section,
                  arrayName,
                  index,
                  event.target.value
                )
              }
            />
            <button
              type="button"
              className="panel-btn panel-btn-danger panel-btn-sm"
              onClick={() =>
                removeArrayItem(section, arrayName, index)
              }
              disabled={saving}
              aria-label={`Remove ${title} ${index + 1}`}
            >
              <FaTrash />
            </button>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <AdminLayout title="How It Works Management">
        <div className="panel-loading">
          Loading How It Works content...
        </div>
      </AdminLayout>
    );
  }

  if (needsInitialization) {
    return (
      <AdminLayout title="How It Works Management">
        <div className="panel-card">
          <SectionHeader
            title="Initialize How It Works Page"
            description="The page content has not been created in the database yet."
          />
          <p>
            Click below to create the initial content. You can edit every
            section after initialization.
          </p>
          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={initializePage}
            disabled={initializing}
          >
            {initializing ? "Initializing..." : "Initialize Default Content"}
          </button>
        </div>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </AdminLayout>
    );
  }

  if (error || !content) {
    return (
      <AdminLayout title="How It Works Management">
        <div className="panel-error" role="alert">
          {error || "How It Works content is unavailable."}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: 10 }}
            onClick={loadContent}
          >
            Retry
          </button>
        </div>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </AdminLayout>
    );
  }

  const { hero, process, experience, cta } = content;

  return (
    <AdminLayout title="How It Works Management">
      <form onSubmit={handleSave}>
        {/* HERO */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h2 className="panel-card-title">Hero Section</h2>
            <button
              type="submit"
              className="panel-btn panel-btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="panel-form-grid">
            <TextField
              label="Eyebrow"
              value={hero.eyebrow}
              onChange={(v) => updateSection("hero", "eyebrow", v)}
            />
            <TextField
              label="Title Line One"
              value={hero.titleLineOne}
              onChange={(v) => updateSection("hero", "titleLineOne", v)}
            />
            <TextField
              label="Title Line Two"
              value={hero.titleLineTwo}
              onChange={(v) => updateSection("hero", "titleLineTwo", v)}
            />
            <TextField
              label="Description"
              value={hero.description}
              multiline
              onChange={(v) => updateSection("hero", "description", v)}
            />
            <TextField
              label="Image Alt Text"
              value={hero.imageAlt}
              onChange={(v) => updateSection("hero", "imageAlt", v)}
            />
            <TextField
              label="Floating Card Title"
              value={hero.floatingTitle}
              onChange={(v) => updateSection("hero", "floatingTitle", v)}
            />
            <TextField
              label="Floating Card Subtitle"
              value={hero.floatingSubtitle}
              onChange={(v) => updateSection("hero", "floatingSubtitle", v)}
            />
            <TextField
              label="Primary Button Text"
              value={hero.buttonText}
              onChange={(v) => updateSection("hero", "buttonText", v)}
            />
            <TextField
              label="Primary Button Link"
              value={hero.buttonLink}
              onChange={(v) => updateSection("hero", "buttonLink", v)}
            />
            <TextField
              label="Secondary Button Text"
              value={hero.secondaryButtonText}
              onChange={(v) =>
                updateSection("hero", "secondaryButtonText", v)
              }
            />
            <TextField
              label="Secondary Button Link"
              value={hero.secondaryButtonLink}
              onChange={(v) =>
                updateSection("hero", "secondaryButtonLink", v)
              }
            />

            <div className="panel-form-field full">
              <ImageUploadField
                label="Hero Image"
                value={hero.image || ""}
                onChange={(url) => updateSection("hero", "image", url)}
                onError={(message) =>
                  setToast({ type: "error", message })
                }
              />
            </div>

            {renderStringList(
              "hero",
              "trustPoints",
              "Hero Trust Points",
              "Enter a trust point"
            )}
          </div>
        </div>

        {/* PROCESS INTRO */}
        <div className="panel-card">
          <SectionHeader title="Process Section Heading" />
          <div className="panel-form-grid">
            <TextField
              label="Eyebrow"
              value={process.eyebrow}
              onChange={(v) => updateSection("process", "eyebrow", v)}
            />
            <TextField
              label="Section Title"
              value={process.title}
              onChange={(v) => updateSection("process", "title", v)}
            />
            <div className="panel-form-field full">
              <TextField
                label="Description"
                value={process.description}
                multiline
                onChange={(v) =>
                  updateSection("process", "description", v)
                }
              />
            </div>
          </div>
        </div>

        {/* PROCESS STEPS */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h2 className="panel-card-title">
              Process Steps ({process.steps.length})
            </h2>
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={addStep}
              disabled={saving}
            >
              <FaPlus /> Add Step
            </button>
          </div>

          {process.steps.length === 0 && (
            <div className="panel-empty">No process steps added.</div>
          )}

          {process.steps.map((step, index) => (
            <div className="panel-card" key={step._id || index}>
              <div className="panel-card-header">
                <strong>Step {index + 1}</strong>
                <button
                  type="button"
                  className="panel-btn panel-btn-danger panel-btn-sm"
                  onClick={() => removeArrayItem("process", "steps", index)}
                  disabled={saving}
                >
                  <FaTrash /> Remove Step
                </button>
              </div>

              <div className="panel-form-grid">
                <TextField
                  label="Step Number"
                  value={step.number}
                  onChange={(v) => updateStep(index, "number", v)}
                />
                <TextField
                  label="Step Title"
                  value={step.title}
                  onChange={(v) => updateStep(index, "title", v)}
                />
                <TextField
                  label="Step Icon"
                  value={step.icon}
                  placeholder="search, doctor, calendar, heart"
                  onChange={(v) => updateStep(index, "icon", v)}
                />
                <div className="panel-form-field full">
                  <TextField
                    label="Step Description"
                    value={step.description}
                    multiline
                    onChange={(v) => updateStep(index, "description", v)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* EXPERIENCE */}
        <div className="panel-card">
          <SectionHeader title="Patient Experience Section" />
          <div className="panel-form-grid">
            <TextField
              label="Eyebrow"
              value={experience.eyebrow}
              onChange={(v) => updateSection("experience", "eyebrow", v)}
            />
            <TextField
              label="Section Title"
              value={experience.title}
              onChange={(v) => updateSection("experience", "title", v)}
            />
            <div className="panel-form-field full">
              <TextField
                label="Description"
                value={experience.description}
                multiline
                onChange={(v) =>
                  updateSection("experience", "description", v)
                }
              />
            </div>
            <TextField
              label="Image Alt Text"
              value={experience.imageAlt}
              onChange={(v) =>
                updateSection("experience", "imageAlt", v)
              }
            />
            <TextField
              label="Button Text"
              value={experience.buttonText}
              onChange={(v) =>
                updateSection("experience", "buttonText", v)
              }
            />
            <TextField
              label="Button Link"
              value={experience.buttonLink}
              onChange={(v) =>
                updateSection("experience", "buttonLink", v)
              }
            />
            <div className="panel-form-field full">
              <ImageUploadField
                label="Experience Image"
                value={experience.image || ""}
                onChange={(url) =>
                  updateSection("experience", "image", url)
                }
                onError={(message) =>
                  setToast({ type: "error", message })
                }
              />
            </div>
            {renderStringList(
              "experience",
              "benefits",
              "Experience Benefits",
              "Enter a patient benefit"
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="panel-card">
          <SectionHeader title="Call To Action Section" />
          <div className="panel-form-grid">
            <TextField
              label="Eyebrow"
              value={cta.eyebrow}
              onChange={(v) => updateSection("cta", "eyebrow", v)}
            />
            <TextField
              label="CTA Title"
              value={cta.title}
              onChange={(v) => updateSection("cta", "title", v)}
            />
            <div className="panel-form-field full">
              <TextField
                label="Description"
                value={cta.description}
                multiline
                onChange={(v) => updateSection("cta", "description", v)}
              />
            </div>
            <TextField
              label="Primary Button Text"
              value={cta.buttonText}
              onChange={(v) => updateSection("cta", "buttonText", v)}
            />
            <TextField
              label="Primary Button Link"
              value={cta.buttonLink}
              onChange={(v) => updateSection("cta", "buttonLink", v)}
            />
            <TextField
              label="Secondary Button Text"
              value={cta.secondaryButtonText}
              onChange={(v) =>
                updateSection("cta", "secondaryButtonText", v)
              }
            />
            <TextField
              label="Secondary Button Link"
              value={cta.secondaryButtonLink}
              onChange={(v) =>
                updateSection("cta", "secondaryButtonLink", v)
              }
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: 24,
          }}
        >
          <button
            type="submit"
            className="panel-btn panel-btn-primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save How It Works Page"}
          </button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
