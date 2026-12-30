
import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";

import {
  getClinicianPageContent,
  updateClinicianPageContent,
} from "../../services/adminService.js";

// ========================================
// DEFAULT CONTENT
// ========================================

const defaultContent = {
  hero: {
    eyebrow: "",
    title: "",
    description: "",
    image: "",
    buttonText: "",
    points: [],
  },

  search: {
    eyebrow: "",
    title: "",
    description: "",
    placeholder: "",
    buttonText: "",
  },

  specialities: [],

  // CARE TEAM VALUES
  values: [
    {
      id: "medical-expertise",
      title: "Medical expertise",
      description:
        "Professional knowledge across different care areas.",
      icon: "doctor",
    },
    {
      id: "patient-first",
      title: "Patient-first care",
      description:
        "Your concerns and wellbeing remain at the centre.",
      icon: "heart",
    },
    {
      id: "connected-support",
      title: "Connected support",
      description:
        "Guidance to help you take your next step.",
      icon: "calendar",
    },
  ],

  clinicians: [],

  clinicianSection: {
    eyebrow: "",
    title: "",
    description: "",
    cardTag: "",
    profileButton: "",
  },

  specialitySection: {
    eyebrow: "EXPLORE CARE",
    title: "Explore our specialities",
    description: "Find the right care for your needs.",
  },

  cta: {
    eyebrow: "",
    title: "",
    description: "",
    buttonText: "",
  },

  uiText: {
    appointmentButton: "Book an Appointment",

    heroFloatingTitle: "Care comes first",
    heroFloatingDescription: "Expertise with compassion",

    specialityFilterAll: "All Specialities",
    clinicianCountLabel: "clinicians available",

    noResultsTitle: "No clinicians found",
    noResultsDescription: "Try another search or speciality.",
    clearSearchButton: "Clear search",

    patientFocusedText: "Patient-focused care",

    findClinicianFloatingTitle: "Care that comes first",
    findClinicianFloatingDescription: "Focused on your wellbeing",

    findClinicianBottomTitle: "Here for your health",
    findClinicianBottomDescription: "Every step of the way",
  },
};

// ========================================
// REUSABLE COMPONENTS
// ========================================

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
}) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>

      <input
        className="panel-input"
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder = "",
}) {
  return (
    <div className="panel-form-field full">
      <label>{label}</label>

      <textarea
        className="panel-textarea"
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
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

// ========================================
// MAIN ADMIN PAGE
// ========================================

export default function AdminClinicianPage() {
  const [content, setContent] = useState(defaultContent);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  // ========================================
  // LOAD CONTENT
  // ========================================

  useEffect(() => {
    let mounted = true;

    const loadContent = async () => {
      try {
        const data = await getClinicianPageContent();

        if (!mounted) return;

        setContent({
          ...defaultContent,
          ...(data || {}),

          hero: {
            ...defaultContent.hero,
            ...(data?.hero || {}),
          },

          search: {
            ...defaultContent.search,
            ...(data?.search || {}),
          },

          clinicianSection: {
            ...defaultContent.clinicianSection,
            ...(data?.clinicianSection || {}),
          },

          specialitySection: {
            ...defaultContent.specialitySection,
            ...(data?.specialitySection || {}),
          },

          cta: {
            ...defaultContent.cta,
            ...(data?.cta || {}),
          },

          uiText: {
            ...defaultContent.uiText,
            ...(data?.uiText || {}),
          },

          specialities: Array.isArray(data?.specialities)
            ? data.specialities
            : [],

          // LOAD VALUES
          values: Array.isArray(data?.values)
            ? data.values
            : defaultContent.values,

          clinicians: Array.isArray(data?.clinicians)
            ? data.clinicians
            : [],
        });
      } catch (err) {
        console.error("Clinician Page Load Error:", err);

        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load Clinician Page."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadContent();

    return () => {
      mounted = false;
    };
  }, []);

  // ========================================
  // UPDATE SECTION
  // ========================================

  const updateSection = (section, key, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [key]: value,
      },
    }));
  };

  // ========================================
  // UPDATE ARRAY ITEM
  // ========================================

  const updateArrayItem = (arrayName, index, key, value) => {
    setContent((prev) => ({
      ...prev,

      [arrayName]: (prev[arrayName] || []).map((item, i) =>
        i === index
          ? {
              ...item,
              [key]: value,
            }
          : item
      ),
    }));
  };

  // ========================================
  // ADD ITEM
  // ========================================

  const addItem = (arrayName, item) => {
    setContent((prev) => ({
      ...prev,
      [arrayName]: [...(prev[arrayName] || []), item],
    }));
  };

  // ========================================
  // REMOVE ITEM
  // ========================================

  const removeItem = (arrayName, index) => {
    setContent((prev) => ({
      ...prev,

      [arrayName]: (prev[arrayName] || []).filter(
        (_, i) => i !== index
      ),
    }));
  };

  // ========================================
  // SAVE ALL CONTENT
  // ========================================

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await updateClinicianPageContent(content);

      setToast({
        type: "success",
        message: "Clinician / Care Team page updated successfully.",
      });
    } catch (err) {
      console.error("Clinician Page Save Error:", err);

      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update Clinician Page.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <AdminLayout title="Clinician / Care Team Page">
        <div className="panel-loading">
          Loading Clinician Page...
        </div>
      </AdminLayout>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <AdminLayout title="Clinician / Care Team Page">
        <div className="panel-error">{error}</div>

        <button
          type="button"
          className="panel-btn"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </AdminLayout>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <AdminLayout title="Clinician / Care Team Page">
      <form onSubmit={handleSave}>

        {/* =================================
            1. HERO SECTION
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="1. Hero Section"
            description="Manage the main banner shown at the top of the Care Team page."
          />

          <div className="panel-form-grid">
            <Field
              label="Hero Eyebrow"
              value={content.hero.eyebrow}
              onChange={(v) =>
                updateSection("hero", "eyebrow", v)
              }
            />

            <Field
              label="Hero Button Text"
              value={content.hero.buttonText}
              onChange={(v) =>
                updateSection("hero", "buttonText", v)
              }
            />

            <TextAreaField
              label="Hero Title"
              value={content.hero.title}
              onChange={(v) =>
                updateSection("hero", "title", v)
              }
              rows={2}
            />

            <TextAreaField
              label="Hero Description"
              value={content.hero.description}
              onChange={(v) =>
                updateSection("hero", "description", v)
              }
            />

            <div className="panel-form-field full">
              <ImageUploadField
                label="Hero Image"
                value={content.hero.image || ""}
                onChange={(url) =>
                  updateSection("hero", "image", url)
                }
                onError={(msg) =>
                  setToast({ type: "error", message: msg })
                }
              />
            </div>

            <TextAreaField
              label="Hero Trust Points (one point per line)"
              value={(content.hero.points || []).join("\n")}
              rows={4}
              placeholder={"Patient-first approach\nTrusted care team"}
              onChange={(v) =>
                updateSection(
                  "hero",
                  "points",
                  v.split("\n")
                )
              }
            />
          </div>
        </div>

        {/* =================================
            2. SEARCH / INTRO SECTION
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="2. Search / Introduction Section"
            description="Manage the introduction and clinician search fields."
          />

          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={content.search.eyebrow}
              onChange={(v) =>
                updateSection("search", "eyebrow", v)
              }
            />

            <Field
              label="Section Title"
              value={content.search.title}
              onChange={(v) =>
                updateSection("search", "title", v)
              }
            />

            <TextAreaField
              label="Description"
              value={content.search.description}
              onChange={(v) =>
                updateSection("search", "description", v)
              }
            />

            <Field
              label="Search Placeholder"
              value={content.search.placeholder}
              onChange={(v) =>
                updateSection("search", "placeholder", v)
              }
            />

            <Field
              label="Search Button Text"
              value={content.search.buttonText}
              onChange={(v) =>
                updateSection("search", "buttonText", v)
              }
            />
          </div>
        </div>

        {/* =================================
            3. SPECIALITIES SECTION
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="3. Specialities Section"
            description="Manage the speciality section heading and speciality cards."
          />

          <div className="panel-form-grid">
            <Field
              label="Section Eyebrow"
              value={content.specialitySection.eyebrow}
              onChange={(v) =>
                updateSection("specialitySection", "eyebrow", v)
              }
            />

            <Field
              label="Section Title"
              value={content.specialitySection.title}
              onChange={(v) =>
                updateSection("specialitySection", "title", v)
              }
            />

            <TextAreaField
              label="Section Description"
              value={content.specialitySection.description}
              onChange={(v) =>
                updateSection("specialitySection", "description", v)
              }
            />
          </div>

          {(content.specialities || []).map((item, index) => (
            <div className="panel-card" key={item.id || index}>
              <div className="panel-card-header">
                <h3 className="panel-card-title">
                  Speciality {index + 1}
                </h3>

                <button
                  type="button"
                  className="panel-btn panel-btn-danger"
                  onClick={() =>
                    removeItem("specialities", index)
                  }
                >
                  Remove
                </button>
              </div>

              <div className="panel-form-grid">
                <Field
                  label="Speciality ID"
                  value={item.id}
                  onChange={(v) =>
                    updateArrayItem("specialities", index, "id", v)
                  }
                />

                <Field
                  label="Speciality Name"
                  value={item.name}
                  onChange={(v) =>
                    updateArrayItem("specialities", index, "name", v)
                  }
                />

                <Field
                  label="Icon (heart, brain, bone, tooth, eye, stethoscope)"
                  value={item.icon}
                  onChange={(v) =>
                    updateArrayItem("specialities", index, "icon", v)
                  }
                />

                <ImageUploadField
                  label="Speciality Image"
                  value={item.image || ""}
                  onChange={(url) =>
                    updateArrayItem("specialities", index, "image", url)
                  }
                />

                <TextAreaField
                  label="Description"
                  value={item.description}
                  onChange={(v) =>
                    updateArrayItem(
                      "specialities",
                      index,
                      "description",
                      v
                    )
                  }
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="panel-btn"
            onClick={() =>
              addItem("specialities", {
                id: `speciality-${Date.now()}`,
                name: "",
                description: "",
                icon: "stethoscope",
                image: "",
              })
            }
          >
            + Add Speciality
          </button>
        </div>

        {/* =================================
            4. CARE TEAM VALUES
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="4. Care Team Values"
            description="Manage the values displayed in the Care Team introduction section."
          />

          {(content.values || []).map((item, index) => (
            <div className="panel-card" key={item.id || index}>
              <div className="panel-card-header">
                <h3 className="panel-card-title">
                  Value {index + 1}
                </h3>

                <button
                  type="button"
                  className="panel-btn panel-btn-danger"
                  onClick={() => removeItem("values", index)}
                >
                  Remove Value
                </button>
              </div>

              <div className="panel-form-grid">
                <Field
                  label="Value ID"
                  value={item.id}
                  onChange={(v) =>
                    updateArrayItem("values", index, "id", v)
                  }
                />

                <Field
                  label="Value Title"
                  value={item.title}
                  onChange={(v) =>
                    updateArrayItem("values", index, "title", v)
                  }
                />

                <Field
                  label="Icon (doctor, heart, calendar)"
                  value={item.icon}
                  onChange={(v) =>
                    updateArrayItem("values", index, "icon", v)
                  }
                />

                <TextAreaField
                  label="Value Description"
                  value={item.description}
                  onChange={(v) =>
                    updateArrayItem(
                      "values",
                      index,
                      "description",
                      v
                    )
                  }
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="panel-btn"
            onClick={() =>
              addItem("values", {
                id: `value-${Date.now()}`,
                title: "",
                description: "",
                icon: "doctor",
              })
            }
          >
            + Add Value
          </button>
        </div>

        {/* =================================
            5. CLINICIAN CARDS
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="5. Clinician Cards"
            description="Add, edit or remove clinicians shown on the public page."
          />

          {(content.clinicians || []).map((doctor, index) => (
            <div className="panel-card" key={doctor.id || index}>
              <div className="panel-card-header">
                <h3 className="panel-card-title">
                  Clinician {index + 1}
                </h3>

                <button
                  type="button"
                  className="panel-btn panel-btn-danger"
                  onClick={() =>
                    removeItem("clinicians", index)
                  }
                >
                  Remove Clinician
                </button>
              </div>

              <div className="panel-form-grid">
                <Field
                  label="Clinician ID"
                  value={doctor.id}
                  onChange={(v) =>
                    updateArrayItem("clinicians", index, "id", v)
                  }
                />

                <Field
                  label="Clinician Name"
                  value={doctor.name}
                  onChange={(v) =>
                    updateArrayItem("clinicians", index, "name", v)
                  }
                />

                <Field
                  label="Speciality"
                  value={doctor.speciality}
                  onChange={(v) =>
                    updateArrayItem(
                      "clinicians",
                      index,
                      "speciality",
                      v
                    )
                  }
                />

                <Field
                  label="Experience"
                  value={doctor.experience}
                  onChange={(v) =>
                    updateArrayItem(
                      "clinicians",
                      index,
                      "experience",
                      v
                    )
                  }
                />

                <Field
                  label="Location"
                  value={doctor.location}
                  onChange={(v) =>
                    updateArrayItem(
                      "clinicians",
                      index,
                      "location",
                      v
                    )
                  }
                />

                <div className="panel-form-field full">
                  <ImageUploadField
                    label="Clinician Photo"
                    value={doctor.image || ""}
                    onChange={(url) =>
                      updateArrayItem(
                        "clinicians",
                        index,
                        "image",
                        url
                      )
                    }
                    onError={(msg) =>
                      setToast({ type: "error", message: msg })
                    }
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="panel-btn"
            onClick={() =>
              addItem("clinicians", {
                id: `clinician-${Date.now()}`,
                name: "",
                speciality: "",
                experience: "",
                location: "",
                image: "",
              })
            }
          >
            + Add Clinician
          </button>
        </div>

        {/* =================================
            6. CLINICIAN LISTING SECTION
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="6. Clinician Listing Section"
            description="Control the heading and buttons displayed above clinician cards."
          />

          <div className="panel-form-grid">
            <Field
              label="Eyebrow"
              value={content.clinicianSection.eyebrow}
              onChange={(v) =>
                updateSection("clinicianSection", "eyebrow", v)
              }
            />

            <Field
              label="Section Title"
              value={content.clinicianSection.title}
              onChange={(v) =>
                updateSection("clinicianSection", "title", v)
              }
            />

            <TextAreaField
              label="Description"
              value={content.clinicianSection.description}
              onChange={(v) =>
                updateSection("clinicianSection", "description", v)
              }
            />

            <Field
              label="Clinician Card Tag"
              value={content.clinicianSection.cardTag}
              onChange={(v) =>
                updateSection("clinicianSection", "cardTag", v)
              }
            />

            <Field
              label="Profile Button Text"
              value={content.clinicianSection.profileButton}
              onChange={(v) =>
                updateSection("clinicianSection", "profileButton", v)
              }
            />
          </div>
        </div>

        {/* =================================
            7. CTA SECTION
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="7. Call To Action Section"
            description="Manage the appointment call-to-action at the bottom of the page."
          />

          <div className="panel-form-grid">
            <Field
              label="CTA Eyebrow"
              value={content.cta.eyebrow}
              onChange={(v) =>
                updateSection("cta", "eyebrow", v)
              }
            />

            <Field
              label="CTA Title"
              value={content.cta.title}
              onChange={(v) =>
                updateSection("cta", "title", v)
              }
            />

            <TextAreaField
              label="CTA Description"
              value={content.cta.description}
              onChange={(v) =>
                updateSection("cta", "description", v)
              }
            />

            <Field
              label="CTA Button Text"
              value={content.cta.buttonText}
              onChange={(v) =>
                updateSection("cta", "buttonText", v)
              }
            />
          </div>
        </div>

        {/* =================================
            8. PUBLIC PAGE TEXT SETTINGS
        ================================= */}

        <div className="panel-card">
          <SectionHeader
            title="8. Public Page Text Settings"
            description="Manage additional text displayed on Care Team and Find a Clinician pages."
          />

          <div className="panel-form-grid">
            <Field
              label="Appointment Button Text"
              value={content.uiText.appointmentButton}
              onChange={(v) =>
                updateSection("uiText", "appointmentButton", v)
              }
            />

            <Field
              label="Care Team Hero Floating Title"
              value={content.uiText.heroFloatingTitle}
              onChange={(v) =>
                updateSection("uiText", "heroFloatingTitle", v)
              }
            />

            <Field
              label="Care Team Hero Floating Description"
              value={content.uiText.heroFloatingDescription}
              onChange={(v) =>
                updateSection("uiText", "heroFloatingDescription", v)
              }
            />

            <Field
              label="All Specialities Filter Label"
              value={content.uiText.specialityFilterAll}
              onChange={(v) =>
                updateSection("uiText", "specialityFilterAll", v)
              }
            />

            <Field
              label="Clinician Count Label"
              value={content.uiText.clinicianCountLabel}
              onChange={(v) =>
                updateSection("uiText", "clinicianCountLabel", v)
              }
            />

            <Field
              label="No Results Heading"
              value={content.uiText.noResultsTitle}
              onChange={(v) =>
                updateSection("uiText", "noResultsTitle", v)
              }
            />

            <TextAreaField
              label="No Results Description"
              value={content.uiText.noResultsDescription}
              onChange={(v) =>
                updateSection("uiText", "noResultsDescription", v)
              }
            />

            <Field
              label="Clear Search Button"
              value={content.uiText.clearSearchButton}
              onChange={(v) =>
                updateSection("uiText", "clearSearchButton", v)
              }
            />

            <Field
              label="Patient Focused Care Text"
              value={content.uiText.patientFocusedText}
              onChange={(v) =>
                updateSection("uiText", "patientFocusedText", v)
              }
            />

            <Field
              label="Find Clinician Floating Title"
              value={content.uiText.findClinicianFloatingTitle}
              onChange={(v) =>
                updateSection(
                  "uiText",
                  "findClinicianFloatingTitle",
                  v
                )
              }
            />

            <Field
              label="Find Clinician Floating Description"
              value={content.uiText.findClinicianFloatingDescription}
              onChange={(v) =>
                updateSection(
                  "uiText",
                  "findClinicianFloatingDescription",
                  v
                )
              }
            />

            <Field
              label="Find Clinician Bottom Title"
              value={content.uiText.findClinicianBottomTitle}
              onChange={(v) =>
                updateSection(
                  "uiText",
                  "findClinicianBottomTitle",
                  v
                )
              }
            />

            <Field
              label="Find Clinician Bottom Description"
              value={content.uiText.findClinicianBottomDescription}
              onChange={(v) =>
                updateSection(
                  "uiText",
                  "findClinicianBottomDescription",
                  v
                )
              }
            />
          </div>
        </div>

        {/* =================================
            SAVE BUTTON
        ================================= */}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <button
            type="submit"
            className="panel-btn panel-btn-primary"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save All Clinician Page Changes"}
          </button>
        </div>
      </form>

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
