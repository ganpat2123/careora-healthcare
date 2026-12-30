
import { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaChevronDown, FaChevronUp } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getSpecialitiesContent,
  updateSpecialitiesContent,
} from "../../services/adminService.js";

const makeSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const createEmptyDetail = (name = "") => ({
  name,
  eyebrow: "SPECIALITY CARE",
  title: name ? `Expert ${name} Care` : "",
  description: "",
  image: "",
  imageAlt: "",
  imageCaptionTitle: "",
  imageCaptionText: "",
  appointmentButtonText: "Book an appointment",
  appointmentLink: "/appointments",
  teamButtonText: "Meet our specialists",
  teamButtonLink: "/doctors",
  overviewEyebrow: "OVERVIEW",
  overviewTitle: "Understanding your care",
  overview: "",
  overviewLinkText: "Book a consultation",
  overviewLink: "/appointments",
  conditionsEyebrow: "WHAT WE TREAT",
  conditionsTitle: "Conditions we care for",
  conditionsDescription: "",
  conditions: [],
  treatmentsEyebrow: "OUR SERVICES",
  treatmentsTitle: "Treatments and services",
  treatmentsDescription: "",
  treatments: [],
  treatmentsButtonText: "Book an appointment",
  treatmentsButtonLink: "/appointments",
  stepsEyebrow: "YOUR CARE JOURNEY",
  stepsTitle: "What to expect",
  stepsDescription: "",
  steps: [],
});

const createEmptySpeciality = (index) => ({
  id: `speciality-${Date.now()}-${index}`,
  number: String(index + 1).padStart(2, "0"),
  name: "",
  category: "",
  description: "",
  services: [],
  icon: "heart",
  buttonText: "View speciality details",
});

const normalizeSpeciality = (item = {}, index = 0) => ({
  ...item,
  id: item.id || item._id || `speciality-${index}-${Date.now()}`,
  number: item.number || String(index + 1).padStart(2, "0"),
  name: item.name || item.title || "",
  category: item.category || "",
  description: item.description || "",
  services: Array.isArray(item.services)
    ? item.services
    : Array.isArray(item.treatments)
      ? item.treatments
      : [],
  icon: item.icon || "heart",
  buttonText: item.buttonText || "View speciality details",
});

const normalizePageData = (response) => {
  let data = response;

  if (data?.data?.data?.content) {
    data = data.data.data;
  } else if (data?.data?.content) {
    data = data.data;
  } else if (data?.content) {
    data = data;
  } else if (data?.data?.data) {
    data = data.data.data;
  } else if (data?.data) {
    data = data.data;
  }

  const content = data?.content || data || {};

  return {
    content: {
      ...content,
      hero: {
        ...(content.hero || {}),
        eyebrow: content.hero?.eyebrow || "",
        title: content.hero?.title || "",
        description: content.hero?.description || "",
        image: content.hero?.image || "",
        imageAlt: content.hero?.imageAlt || "",
        imageCaptionTitle: content.hero?.imageCaptionTitle || "",
        imageCaptionText: content.hero?.imageCaptionText || "",
        exploreButtonText: content.hero?.exploreButtonText || "",
        appointmentButtonText: content.hero?.appointmentButtonText || "",
        appointmentLink: content.hero?.appointmentLink || "/appointments",
        note: content.hero?.note || "",
      },
      introduction: {
        ...(content.introduction || {}),
        eyebrow: content.introduction?.eyebrow || "",
        title: content.introduction?.title || "",
        description: content.introduction?.description || "",
      },
      specialities: Array.isArray(content.specialities)
        ? content.specialities.map(normalizeSpeciality)
        : Array.isArray(content.items)
          ? content.items.map(normalizeSpeciality)
          : [],
      careApproach: {
        ...(content.careApproach || {}),
        eyebrow: content.careApproach?.eyebrow || "",
        title: content.careApproach?.title || "",
        description: content.careApproach?.description || "",
        image: content.careApproach?.image || "",
        imageAlt: content.careApproach?.imageAlt || "",
        stampLineOne: content.careApproach?.stampLineOne || "",
        stampLineTwo: content.careApproach?.stampLineTwo || "",
        points: Array.isArray(content.careApproach?.points)
          ? content.careApproach.points
          : [],
        buttonText: content.careApproach?.buttonText || "",
        buttonLink: content.careApproach?.buttonLink || "/appointments",
      },
      cta: {
        ...(content.cta || {}),
        eyebrow: content.cta?.eyebrow || "",
        title: content.cta?.title || "",
        description: content.cta?.description || "",
        buttonText: content.cta?.buttonText || "",
        buttonLink: content.cta?.buttonLink || "/appointments",
      },
    },
    details: data?.details || {},
  };
};

function FormField({
  label,
  value,
  onChange,
  placeholder = "",
  textarea = false,
  rows = 3,
}) {
  return (
    <div className="panel-form-field">
      <label>{label}</label>
      {textarea ? (
        <textarea
          className="panel-textarea"
          rows={rows}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="panel-input"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function ArrayField({ label, value, onChange, placeholder }) {
  return (
    <div className="panel-form-field full">
      <label>{label}</label>
      <textarea
        className="panel-textarea"
        rows={4}
        value={Array.isArray(value) ? value.join("\n") : ""}
        placeholder={placeholder || "Enter one item per line"}
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((item) => item.trim())
              .filter(Boolean)
          )
        }
      />
      <small style={{ color: "#64748b" }}>
        Enter each item on a separate line.
      </small>
    </div>
  );
}

export default function AdminSpecialitiesPage() {
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [openDetails, setOpenDetails] = useState({});

  const loadSpecialities = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSpecialitiesContent();
      const normalized = normalizePageData(response);

      setPageData(normalized);
    } catch (err) {
      console.error("Specialities load error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load Specialities Page."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpecialities();
  }, []);

  const content = pageData?.content || {};
  const hero = content.hero || {};
  const introduction = content.introduction || {};
  const specialities = content.specialities || [];
  const careApproach = content.careApproach || {};
  const cta = content.cta || {};

  const updateSection = (section, key, value) => {
    setPageData((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        [section]: {
          ...previous.content[section],
          [key]: value,
        },
      },
    }));
  };

  const updateSpeciality = (index, key, value) => {
    setPageData((previous) => {
      const list = [...previous.content.specialities];
      list[index] = { ...list[index], [key]: value };

      return {
        ...previous,
        content: {
          ...previous.content,
          specialities: list,
        },
      };
    });
  };

  const updateDetail = (id, key, value) => {
    setPageData((previous) => ({
      ...previous,
      details: {
        ...previous.details,
        [id]: {
          ...(previous.details?.[id] || createEmptyDetail()),
          [key]: value,
        },
      },
    }));
  };

  const addSpeciality = () => {
    setPageData((previous) => {
      const list = [...previous.content.specialities];
      const newItem = createEmptySpeciality(list.length);

      return {
        ...previous,
        content: {
          ...previous.content,
          specialities: [...list, newItem],
        },
        details: {
          ...previous.details,
          [newItem.id]: createEmptyDetail(),
        },
      };
    });

    setOpenDetails((previous) => ({
      ...previous,
      [Object.keys(openDetails).length]: true,
    }));
  };

  const removeSpeciality = (index) => {
    const item = specialities[index];
    const confirmed = window.confirm(
      `Remove "${item?.name || "this speciality"}" and its detail page?`
    );

    if (!confirmed) return;

    setPageData((previous) => {
      const removed = previous.content.specialities[index];

      const list = previous.content.specialities
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({
          ...item,
          number: String(itemIndex + 1).padStart(2, "0"),
        }));

      const details = { ...previous.details };
      if (removed?.id) delete details[removed.id];

      return {
        ...previous,
        content: {
          ...previous.content,
          specialities: list,
        },
        details,
      };
    });
  };

  const toggleDetail = (id) => {
    setOpenDetails((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!pageData) return;

    const currentContent = pageData.content || {};
    const currentSpecialities = currentContent.specialities || [];

    if (
      currentSpecialities.some(
        (item) =>
          !item.name?.trim() ||
          !item.category?.trim() ||
          !item.description?.trim()
      )
    ) {
      setToast({
        type: "error",
        message: "Every speciality needs a name, category and description.",
      });
      return;
    }

    const duplicateIds = currentSpecialities
      .map((item) => item.id)
      .filter((id, index, all) => all.indexOf(id) !== index);

    if (duplicateIds.length) {
      setToast({
        type: "error",
        message: "Duplicate speciality IDs found. Please reload and try again.",
      });
      return;
    }

    const cleanedSpecialities = currentSpecialities.map((item, index) => ({
      ...item,
      id: String(item.id || makeSlug(item.name)),
      number: String(index + 1).padStart(2, "0"),
      name: item.name.trim(),
      category: item.category.trim(),
      description: item.description.trim(),
      services: Array.isArray(item.services)
        ? item.services.map((service) => service.trim()).filter(Boolean)
        : [],
      icon: item.icon?.trim() || "heart",
      buttonText: item.buttonText?.trim() || "View speciality details",
    }));

    const cleanedDetails = {};

    cleanedSpecialities.forEach((item) => {
      const existingDetail =
        pageData.details?.[item.id] || createEmptyDetail(item.name);

      cleanedDetails[item.id] = {
        ...createEmptyDetail(item.name),
        ...existingDetail,
        name: existingDetail.name || item.name,
        title: existingDetail.title || `Expert ${item.name} Care`,
        conditions: Array.isArray(existingDetail.conditions)
          ? existingDetail.conditions
          : [],
        treatments: Array.isArray(existingDetail.treatments)
          ? existingDetail.treatments
          : [],
        steps: Array.isArray(existingDetail.steps)
          ? existingDetail.steps
          : [],
      };
    });

    const payload = {
      content: {
        ...currentContent,
        hero: {
          ...currentContent.hero,
          eyebrow: currentContent.hero?.eyebrow?.trim() || "",
          title: currentContent.hero?.title?.trim() || "",
          description: currentContent.hero?.description?.trim() || "",
        },
        introduction: {
          ...currentContent.introduction,
        },
        specialities: cleanedSpecialities,
        careApproach: {
          ...currentContent.careApproach,
          points: Array.isArray(currentContent.careApproach?.points)
            ? currentContent.careApproach.points
            : [],
        },
        cta: {
          ...currentContent.cta,
        },
      },
      details: cleanedDetails,
    };

    try {
      setSaving(true);

      const response = await updateSpecialitiesContent(payload);
      const savedData = normalizePageData(response);

      setPageData({
        content: savedData.content,
        details:
          Object.keys(savedData.details || {}).length > 0
            ? savedData.details
            : payload.details,
      });

      setToast({
        type: "success",
        message: "Specialities Page updated successfully.",
      });
    } catch (err) {
      console.error("Specialities save error:", err);
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update Specialities Page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderDetailFields = (spec) => {
    const detail =
      pageData.details?.[spec.id] || createEmptyDetail(spec.name);

    return (
      <div className="panel-form-grid">
        <FormField
          label="Detail Page Name"
          value={detail.name}
          onChange={(value) => updateDetail(spec.id, "name", value)}
        />
        <FormField
          label="Eyebrow"
          value={detail.eyebrow}
          onChange={(value) => updateDetail(spec.id, "eyebrow", value)}
        />
        <FormField
          label="Page Title"
          value={detail.title}
          onChange={(value) => updateDetail(spec.id, "title", value)}
        />
        <FormField
          label="Image Alt Text"
          value={detail.imageAlt}
          onChange={(value) => updateDetail(spec.id, "imageAlt", value)}
        />
        <FormField
          label="Detail Description"
          value={detail.description}
          textarea
          onChange={(value) => updateDetail(spec.id, "description", value)}
        />

        <ImageUploadField
          label="Detail Page Image"
          value={detail.image || ""}
          onChange={(url) => updateDetail(spec.id, "image", url)}
          onError={(message) => setToast({ type: "error", message })}
        />

        <FormField
          label="Image Caption Title"
          value={detail.imageCaptionTitle}
          onChange={(value) =>
            updateDetail(spec.id, "imageCaptionTitle", value)
          }
        />
        <FormField
          label="Image Caption Text"
          value={detail.imageCaptionText}
          onChange={(value) =>
            updateDetail(spec.id, "imageCaptionText", value)
          }
        />

        <FormField
          label="Appointment Button Text"
          value={detail.appointmentButtonText}
          onChange={(value) =>
            updateDetail(spec.id, "appointmentButtonText", value)
          }
        />
        <FormField
          label="Appointment Link"
          value={detail.appointmentLink}
          onChange={(value) =>
            updateDetail(spec.id, "appointmentLink", value)
          }
        />
        <FormField
          label="Team Button Text"
          value={detail.teamButtonText}
          onChange={(value) =>
            updateDetail(spec.id, "teamButtonText", value)
          }
        />
        <FormField
          label="Team Button Link"
          value={detail.teamButtonLink}
          onChange={(value) =>
            updateDetail(spec.id, "teamButtonLink", value)
          }
        />

        <div className="panel-form-field full">
          <h4>Overview Section</h4>
        </div>
        <FormField
          label="Overview Eyebrow"
          value={detail.overviewEyebrow}
          onChange={(value) =>
            updateDetail(spec.id, "overviewEyebrow", value)
          }
        />
        <FormField
          label="Overview Title"
          value={detail.overviewTitle}
          onChange={(value) =>
            updateDetail(spec.id, "overviewTitle", value)
          }
        />
        <FormField
          label="Overview Description"
          value={detail.overview}
          textarea
          onChange={(value) => updateDetail(spec.id, "overview", value)}
        />
        <FormField
          label="Overview Link Text"
          value={detail.overviewLinkText}
          onChange={(value) =>
            updateDetail(spec.id, "overviewLinkText", value)
          }
        />
        <FormField
          label="Overview Link"
          value={detail.overviewLink}
          onChange={(value) =>
            updateDetail(spec.id, "overviewLink", value)
          }
        />

        <div className="panel-form-field full">
          <h4>Conditions Section</h4>
        </div>
        <FormField
          label="Conditions Eyebrow"
          value={detail.conditionsEyebrow}
          onChange={(value) =>
            updateDetail(spec.id, "conditionsEyebrow", value)
          }
        />
        <FormField
          label="Conditions Title"
          value={detail.conditionsTitle}
          onChange={(value) =>
            updateDetail(spec.id, "conditionsTitle", value)
          }
        />
        <FormField
          label="Conditions Description"
          value={detail.conditionsDescription}
          textarea
          onChange={(value) =>
            updateDetail(spec.id, "conditionsDescription", value)
          }
        />
        <ArrayField
          label="Conditions (one per line)"
          value={detail.conditions}
          onChange={(value) => updateDetail(spec.id, "conditions", value)}
        />

        <div className="panel-form-field full">
          <h4>Treatments Section</h4>
        </div>
        <FormField
          label="Treatments Eyebrow"
          value={detail.treatmentsEyebrow}
          onChange={(value) =>
            updateDetail(spec.id, "treatmentsEyebrow", value)
          }
        />
        <FormField
          label="Treatments Title"
          value={detail.treatmentsTitle}
          onChange={(value) =>
            updateDetail(spec.id, "treatmentsTitle", value)
          }
        />
        <FormField
          label="Treatments Description"
          value={detail.treatmentsDescription}
          textarea
          onChange={(value) =>
            updateDetail(spec.id, "treatmentsDescription", value)
          }
        />
        <ArrayField
          label="Treatments (one per line)"
          value={detail.treatments}
          onChange={(value) => updateDetail(spec.id, "treatments", value)}
        />
        <FormField
          label="Treatments Button Text"
          value={detail.treatmentsButtonText}
          onChange={(value) =>
            updateDetail(spec.id, "treatmentsButtonText", value)
          }
        />
        <FormField
          label="Treatments Button Link"
          value={detail.treatmentsButtonLink}
          onChange={(value) =>
            updateDetail(spec.id, "treatmentsButtonLink", value)
          }
        />

        <div className="panel-form-field full">
          <h4>Care Journey / Steps Section</h4>
        </div>
        <FormField
          label="Steps Eyebrow"
          value={detail.stepsEyebrow}
          onChange={(value) =>
            updateDetail(spec.id, "stepsEyebrow", value)
          }
        />
        <FormField
          label="Steps Title"
          value={detail.stepsTitle}
          onChange={(value) =>
            updateDetail(spec.id, "stepsTitle", value)
          }
        />
        <FormField
          label="Steps Description"
          value={detail.stepsDescription}
          textarea
          onChange={(value) =>
            updateDetail(spec.id, "stepsDescription", value)
          }
        />
        <ArrayField
          label="Steps (one per line)"
          value={detail.steps}
          onChange={(value) => updateDetail(spec.id, "steps", value)}
        />
      </div>
    );
  };

  return (
    <AdminLayout title="Specialities Management">
      {loading ? (
        <div className="panel-loading">Loading Specialities Page...</div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: 10 }}
            onClick={loadSpecialities}
          >
            Retry
          </button>
        </div>
      ) : !pageData ? (
        <div className="panel-empty">No Specialities page data found.</div>
      ) : (
        <form onSubmit={handleSave}>
          {/* HERO */}
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">Hero Section</h2>
            </div>

            <div className="panel-form-grid">
              <FormField
                label="Eyebrow"
                value={hero.eyebrow}
                onChange={(value) => updateSection("hero", "eyebrow", value)}
              />
              <FormField
                label="Title"
                value={hero.title}
                onChange={(value) => updateSection("hero", "title", value)}
              />
              <FormField
                label="Description"
                value={hero.description}
                textarea
                onChange={(value) =>
                  updateSection("hero", "description", value)
                }
              />
              <FormField
                label="Image Alt Text"
                value={hero.imageAlt}
                onChange={(value) =>
                  updateSection("hero", "imageAlt", value)
                }
              />
              <ImageUploadField
                label="Hero Image"
                value={hero.image || ""}
                onChange={(url) => updateSection("hero", "image", url)}
                onError={(message) => setToast({ type: "error", message })}
              />
              <FormField
                label="Image Caption Title"
                value={hero.imageCaptionTitle}
                onChange={(value) =>
                  updateSection("hero", "imageCaptionTitle", value)
                }
              />
              <FormField
                label="Image Caption Text"
                value={hero.imageCaptionText}
                onChange={(value) =>
                  updateSection("hero", "imageCaptionText", value)
                }
              />
              <FormField
                label="Explore Button Text"
                value={hero.exploreButtonText}
                onChange={(value) =>
                  updateSection("hero", "exploreButtonText", value)
                }
              />
              <FormField
                label="Appointment Button Text"
                value={hero.appointmentButtonText}
                onChange={(value) =>
                  updateSection("hero", "appointmentButtonText", value)
                }
              />
              <FormField
                label="Appointment Link"
                value={hero.appointmentLink}
                onChange={(value) =>
                  updateSection("hero", "appointmentLink", value)
                }
              />
              <FormField
                label="Hero Note"
                value={hero.note}
                textarea
                onChange={(value) => updateSection("hero", "note", value)}
              />
            </div>
          </div>

          {/* INTRODUCTION */}
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">Introduction Section</h2>
            </div>
            <div className="panel-form-grid">
              <FormField
                label="Eyebrow"
                value={introduction.eyebrow}
                onChange={(value) =>
                  updateSection("introduction", "eyebrow", value)
                }
              />
              <FormField
                label="Title"
                value={introduction.title}
                onChange={(value) =>
                  updateSection("introduction", "title", value)
                }
              />
              <FormField
                label="Description"
                value={introduction.description}
                textarea
                onChange={(value) =>
                  updateSection("introduction", "description", value)
                }
              />
            </div>
          </div>

          {/* SPECIALITIES CARDS */}
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Specialities Cards ({specialities.length})
              </h2>
              <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                onClick={addSpeciality}
                disabled={saving}
              >
                <FaPlus /> Add Speciality
              </button>
            </div>

            {specialities.map((spec, index) => {
              const detailOpen = Boolean(openDetails[spec.id]);

              return (
                <div
                  key={spec.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    padding: 16,
                    borderRadius: 10,
                    marginBottom: 16,
                  }}
                >
                  <div className="panel-card-header">
                    <h3 className="panel-card-title">
                      {spec.name || `Speciality ${index + 1}`}
                    </h3>
                    <button
                      type="button"
                      className="panel-btn panel-btn-danger panel-btn-sm"
                      onClick={() => removeSpeciality(index)}
                      disabled={saving}
                    >
                      <FaTrash /> Remove
                    </button>
                  </div>

                  <div className="panel-form-grid">
                    <FormField
                      label="Speciality ID / URL Slug"
                      value={spec.id}
                      onChange={(value) =>
                        updateSpeciality(index, "id", makeSlug(value))
                      }
                      placeholder="e.g. cardiology"
                    />
                    <FormField
                      label="Speciality Name *"
                      value={spec.name}
                      onChange={(value) =>
                        updateSpeciality(index, "name", value)
                      }
                      placeholder="e.g. Cardiology"
                    />
                    <FormField
                      label="Category *"
                      value={spec.category}
                      onChange={(value) =>
                        updateSpeciality(index, "category", value)
                      }
                      placeholder="e.g. Heart & Vascular Care"
                    />
                    <FormField
                      label="Icon Name"
                      value={spec.icon}
                      onChange={(value) =>
                        updateSpeciality(index, "icon", value)
                      }
                      placeholder="heart"
                    />
                    <FormField
                      label="Card Button Text"
                      value={spec.buttonText}
                      onChange={(value) =>
                        updateSpeciality(index, "buttonText", value)
                      }
                    />
                    <FormField
                      label="Card Description *"
                      value={spec.description}
                      textarea
                      onChange={(value) =>
                        updateSpeciality(index, "description", value)
                      }
                    />
                    <ArrayField
                      label="Card Services"
                      value={spec.services}
                      onChange={(value) =>
                        updateSpeciality(index, "services", value)
                      }
                    />
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <button
                      type="button"
                      className="panel-btn panel-btn-secondary panel-btn-sm"
                      onClick={() => toggleDetail(spec.id)}
                    >
                      {detailOpen ? <FaChevronUp /> : <FaChevronDown />}
                      {detailOpen
                        ? "Hide Detail Page Fields"
                        : "Edit Detail Page"}
                    </button>
                  </div>

                  {detailOpen && (
                    <div
                      style={{
                        marginTop: 18,
                        padding: 16,
                        background: "#f8fafc",
                        borderRadius: 10,
                      }}
                    >
                      <h3 style={{ marginTop: 0, marginBottom: 18 }}>
                        {spec.name || "Speciality"} — Detail Page Content
                      </h3>
                      {renderDetailFields(spec)}
                    </div>
                  )}
                </div>
              );
            })}

            {specialities.length === 0 && (
              <div className="panel-empty">
                No specialities added yet. Click Add Speciality to create one.
              </div>
            )}
          </div>

          {/* CARE APPROACH */}
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">Care Approach Section</h2>
            </div>

            <div className="panel-form-grid">
              <FormField
                label="Eyebrow"
                value={careApproach.eyebrow}
                onChange={(value) =>
                  updateSection("careApproach", "eyebrow", value)
                }
              />
              <FormField
                label="Title"
                value={careApproach.title}
                onChange={(value) =>
                  updateSection("careApproach", "title", value)
                }
              />
              <FormField
                label="Description"
                value={careApproach.description}
                textarea
                onChange={(value) =>
                  updateSection("careApproach", "description", value)
                }
              />
              <FormField
                label="Image Alt Text"
                value={careApproach.imageAlt}
                onChange={(value) =>
                  updateSection("careApproach", "imageAlt", value)
                }
              />
              <ImageUploadField
                label="Care Approach Image"
                value={careApproach.image || ""}
                onChange={(url) =>
                  updateSection("careApproach", "image", url)
                }
                onError={(message) => setToast({ type: "error", message })}
              />
              <FormField
                label="Stamp Line One"
                value={careApproach.stampLineOne}
                onChange={(value) =>
                  updateSection("careApproach", "stampLineOne", value)
                }
              />
              <FormField
                label="Stamp Line Two"
                value={careApproach.stampLineTwo}
                onChange={(value) =>
                  updateSection("careApproach", "stampLineTwo", value)
                }
              />
              <ArrayField
                label="Care Approach Points"
                value={careApproach.points}
                onChange={(value) =>
                  updateSection("careApproach", "points", value)
                }
              />
              <FormField
                label="Button Text"
                value={careApproach.buttonText}
                onChange={(value) =>
                  updateSection("careApproach", "buttonText", value)
                }
              />
              <FormField
                label="Button Link"
                value={careApproach.buttonLink}
                onChange={(value) =>
                  updateSection("careApproach", "buttonLink", value)
                }
              />
            </div>
          </div>

          {/* CTA */}
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">CTA Section</h2>
            </div>
            <div className="panel-form-grid">
              <FormField
                label="Eyebrow"
                value={cta.eyebrow}
                onChange={(value) => updateSection("cta", "eyebrow", value)}
              />
              <FormField
                label="Title"
                value={cta.title}
                onChange={(value) => updateSection("cta", "title", value)}
              />
              <FormField
                label="Description"
                value={cta.description}
                textarea
                onChange={(value) =>
                  updateSection("cta", "description", value)
                }
              />
              <FormField
                label="Button Text"
                value={cta.buttonText}
                onChange={(value) =>
                  updateSection("cta", "buttonText", value)
                }
              />
              <FormField
                label="Button Link"
                value={cta.buttonLink}
                onChange={(value) =>
                  updateSection("cta", "buttonLink", value)
                }
              />
            </div>
          </div>

          {/* SAVE */}
          <div
            className="panel-card"
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 12,
            }}
          >
            <button
              type="button"
              className="panel-btn panel-btn-secondary"
              onClick={loadSpecialities}
              disabled={saving}
            >
              Discard Changes
            </button>
            <button
              type="submit"
              className="panel-btn panel-btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save All Changes"}
            </button>
          </div>
        </form>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
