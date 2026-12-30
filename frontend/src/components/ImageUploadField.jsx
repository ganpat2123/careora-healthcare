import { useState } from "react";
import { FaUpload } from "react-icons/fa6";
import { uploadContentImage } from "../services/adminService.js";
import { resolveBannerImageUrl } from "../services/heroBannerService.js";

export default function ImageUploadField({
  label = "Image",
  value = "",
  onChange,
  onError,
  placeholder = "Paste image URL or upload",
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setProgress(0);
      const uploaded = await uploadContentImage(file, setProgress);
      onChange(uploaded.imageUrl);
    } catch (err) {
      if (onError) {
        onError(err.response?.data?.message || "Image upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="panel-form-field full">
      <label>{label}</label>
      <div
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <label
          className="panel-btn panel-btn-secondary"
          style={{ cursor: "pointer" }}
        >
          <FaUpload />
          <span>{uploading ? `Uploading ${progress}%` : "Upload Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            style={{ display: "none" }}
          />
        </label>
        <input
          className="panel-input"
          style={{ flex: 1, minWidth: "200px" }}
          placeholder={placeholder}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {value && (
        <img
          src={resolveBannerImageUrl(value)}
          alt={label}
          style={{
            marginTop: "8px",
            width: "100%",
            maxHeight: "160px",
            objectFit: "cover",
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
          }}
        />
      )}
    </div>
  );
}
