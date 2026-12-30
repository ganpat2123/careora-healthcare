
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getServicesContent,
  updateServicesContent,
} from "../../services/adminService.js";

const createEmptyService = () => ({
  id: `service-${Date.now()}`,
  title: "",
  description: "",
  icon: "stethoscope",
  image: "",
  link: "/doctors",
});

export default function AdminServicesPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;

    const loadContent = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getServicesContent();

        if (active) {
          setContent({
            ...data,
            hero: data?.hero || {},
            services: Array.isArray(data?.services)
              ? data.services
              : [],
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load Services Page."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadContent();

    return () => {
      active = false;
    };
  }, []);

  const setHeroField = (field, value) => {
    setContent((previous) => ({
      ...previous,
      hero: {
        ...(previous?.hero || {}),
        [field]: value,
      },
    }));
  };

  const updateService = (index, field, value) => {
    setContent((previous) => {
      const services = [...(previous?.services || [])];

      services[index] = {
        ...services[index],
        [field]: value,
      };

      return {
        ...previous,
        services,
      };
    });
  };

  const addService = () => {
    setContent((previous) => ({
      ...previous,
      services: [
        ...(previous?.services || []),
        createEmptyService(),
      ],
    }));
  };

  const removeService = (index) => {
    setContent((previous) => ({
      ...previous,
      services: (previous?.services || []).filter(
        (_, serviceIndex) => serviceIndex !== index
      ),
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const services = content?.services || [];

    const invalidService = services.find(
      (service) =>
        !service.title?.trim() ||
        !service.description?.trim()
    );

    if (invalidService) {
      setToast({
        type: "error",
        message: "Every service needs a title and description.",
      });
      return;
    }

    const payload = {
      ...content,
      hero: {
        ...content.hero,
        title: content.hero?.title?.trim() || "",
        subtitle: content.hero?.subtitle?.trim() || "",
        description: content.hero?.description?.trim() || "",
      },
      services: services.map((service) => ({
        ...service,
        title: service.title.trim(),
        description: service.description.trim(),
        icon: service.icon?.trim() || "stethoscope",
        image: service.image?.trim() || "",
        link: service.link?.trim() || "/doctors",
      })),
    };

    try {
      setSaving(true);

      await updateServicesContent(payload);

      setContent(payload);

      setToast({
        type: "success",
        message: "Services Page updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update Services Page.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Services Management">
      {loading ? (
        <div className="panel-loading">
          Loading Services Page...
        </div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: "10px" }}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : !content ? null : (
        <form onSubmit={handleSave}>
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Hero & Introduction
              </h2>

              <button
                type="submit"
                className="panel-btn panel-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Services Page"}
              </button>
            </div>

            <div className="panel-form-grid">
              <div className="panel-form-field">
                <label>Hero Title</label>
                <input
                  className="panel-input"
                  value={content.hero?.title || ""}
                  maxLength={180}
                  onChange={(event) =>
                    setHeroField("title", event.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Hero Subtitle</label>
                <input
                  className="panel-input"
                  value={content.hero?.subtitle || ""}
                  maxLength={180}
                  onChange={(event) =>
                    setHeroField("subtitle", event.target.value)
                  }
                />
              </div>

              <div className="panel-form-field full">
                <label>Hero Description</label>
                <textarea
                  className="panel-textarea"
                  rows={3}
                  value={content.hero?.description || ""}
                  onChange={(event) =>
                    setHeroField("description", event.target.value)
                  }
                />
              </div>

              <ImageUploadField
                label="Hero Image"
                value={content.hero?.image || ""}
                onChange={(url) => setHeroField("image", url)}
                onError={(message) =>
                  setToast({
                    type: "error",
                    message,
                  })
                }
              />
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Services List ({content.services?.length || 0})
              </h2>

              <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                onClick={addService}
                disabled={saving}
              >
                <FaPlus /> Add Service
              </button>
            </div>

            {(content.services || []).length === 0 ? (
              <div className="panel-empty">
                No services added yet. Click Add Service to create one.
              </div>
            ) : (
              (content.services || []).map((service, index) => (
                <div
                  key={service.id || service._id || index}
                  className="panel-card"
                  style={{
                    border: "1px solid #e2e8f0",
                    padding: "16px",
                    marginBottom: "12px",
                  }}
                >
                  <div className="panel-card-header">
                    <h3 className="panel-card-title">
                      Service {index + 1}
                    </h3>

                    <button
                      type="button"
                      className="panel-btn panel-btn-danger panel-btn-sm"
                      onClick={() => removeService(index)}
                      disabled={saving}
                    >
                      <FaTrash /> Remove
                    </button>
                  </div>

                  <div className="panel-form-grid">
                    <div className="panel-form-field">
                      <label>Service Name *</label>
                      <input
                        className="panel-input"
                        value={service.title || ""}
                        maxLength={150}
                        onChange={(event) =>
                          updateService(
                            index,
                            "title",
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>

                    <div className="panel-form-field">
                      <label>Icon Name</label>
                      <input
                        className="panel-input"
                        value={service.icon || ""}
                        placeholder="stethoscope"
                        onChange={(event) =>
                          updateService(
                            index,
                            "icon",
                            event.target.value
                          )
                        }
                      />
                    </div>

                    <div className="panel-form-field full">
                      <label>Description *</label>
                      <textarea
                        className="panel-textarea"
                        rows={3}
                        value={service.description || ""}
                        onChange={(event) =>
                          updateService(
                            index,
                            "description",
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>

                    <div className="panel-form-field full">
                      <label>CTA Link</label>
                      <input
                        className="panel-input"
                        value={service.link || ""}
                        placeholder="/doctors"
                        onChange={(event) =>
                          updateService(
                            index,
                            "link",
                            event.target.value
                          )
                        }
                      />
                    </div>

                    <ImageUploadField
                      label="Service Image"
                      value={service.image || ""}
                      onChange={(url) =>
                        updateService(index, "image", url)
                      }
                      onError={(message) =>
                        setToast({
                          type: "error",
                          message,
                        })
                      }
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "16px",
            }}
          >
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

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
