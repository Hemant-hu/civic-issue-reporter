import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createIssue, uploadMedia, geocodeAddress } from "../api/issueService";
import { useAuth } from "../context/useAuth";

const categories = [
  { id: "Roads", label: "Roads & Potholes", icon: "🛣️" },
  { id: "Streetlights", label: "Streetlights", icon: "💡" },
  { id: "Waste Management", label: "Waste & Garbage", icon: "🗑️" },
  { id: "Water Supply", label: "Water Supply & Leakage", icon: "💧" },
  { id: "Other", label: "Other Civic Issues", icon: "📌" },
];

const IssueForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form field states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Roads");

  // Location-related states
  const [locationMethod, setLocationMethod] = useState("live");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [address, setAddress] = useState("");
  const [locationStatus, setLocationStatus] = useState("");

  // Media (photo or video) states
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleGetLiveLocation = () => {
    setLocationStatus("📡 Fetching precise GPS location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationStatus("✅ GPS Location locked!");
      },
      (error) => {
        setLocationStatus(`❌ Error: ${error.message}`);
      }
    );
  };

  const handleGeocodeAddress = async () => {
    if (!address) {
      setLocationStatus("⚠️ Please enter a street address.");
      return;
    }
    setLocationStatus("🔍 Searching OpenStreetMap coordinates...");
    try {
      const coords = await geocodeAddress(address);
      if (coords) {
        setLatitude(coords.lat.toFixed(6));
        setLongitude(coords.lng.toFixed(6));
        setLocationStatus("✅ Address coordinates located!");
      } else {
        setLocationStatus("❌ Could not find coordinates for this address.");
      }
    } catch {
      setLocationStatus("❌ An error occurred while searching the address.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
      setMediaPreview(URL.createObjectURL(file));
      if (file.type.startsWith("image/")) {
        setMediaType("image");
      } else if (file.type.startsWith("video/")) {
        setMediaType("video");
      } else {
        setMediaType("image");
      }
    } else {
      setMediaFile(null);
      setMediaPreview("");
      setMediaType("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!latitude || !longitude) {
      alert("Please specify a location (via GPS, Address, or Manual Coordinates) before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      let uploadedUrl = "";
      let detectedMediaType = "none";

      if (mediaFile) {
        const uploadRes = await uploadMedia(mediaFile);
        uploadedUrl = uploadRes.data.url;
        detectedMediaType = uploadRes.data.mediaType || mediaType || "image";
      }

      const newIssue = {
        title,
        description,
        category,
        location: { lat: parseFloat(latitude), lng: parseFloat(longitude) },
        status: "Reported",
        reportedAt: new Date().toISOString(),
        userId: user ? (user.id || user._id) : "1",
        imageUrl: uploadedUrl,
        mediaType: detectedMediaType,
      };

      const response = await createIssue(newIssue);
      const createdIssue = response.data;
      alert("🎉 Civic Issue successfully reported and registered in MongoDB!");
      const targetId = createdIssue._id || createdIssue.id;
      navigate("/explore", { state: { newIssueId: targetId } });
    } catch (error) {
      console.error("Failed to report issue:", error);
      const msg = error.response?.data?.message || "Error reporting issue. Please try again.";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="issue-form">
      {/* Title */}
      <div className="form-group">
        <label>Issue Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Hazardous pothole near crosswalk"
          required
        />
      </div>

      {/* Category Card Pills */}
      <div className="form-group">
        <label>Category *</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.6rem" }}>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem 1rem",
                borderRadius: "8px",
                border: category === cat.id ? "2px solid var(--primary-600)" : "1px solid var(--slate-300)",
                background: category === cat.id ? "var(--primary-50)" : "white",
                color: category === cat.id ? "var(--primary-700)" : "var(--slate-700)",
                fontWeight: category === cat.id ? "700" : "500",
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.2s",
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>{cat.icon}</span>
              <span style={{ fontSize: "0.9rem" }}>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="form-group">
        <label>Detailed Description *</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide context, street landmark, severity, or any hazards to help municipal teams identify and resolve it quickly..."
          rows={4}
          required
        />
      </div>

      {/* Location Selector */}
      <div className="form-group">
        <label>Location & Coordinates *</label>
        <div className="location-method-switcher">
          <button
            type="button"
            onClick={() => setLocationMethod("live")}
            className={locationMethod === "live" ? "active" : ""}
          >
            📍 GPS Live Location
          </button>
          <button
            type="button"
            onClick={() => setLocationMethod("address")}
            className={locationMethod === "address" ? "active" : ""}
          >
            🔍 Street Address Search
          </button>
          <button
            type="button"
            onClick={() => setLocationMethod("manual")}
            className={locationMethod === "manual" ? "active" : ""}
          >
            ✏️ Manual Coordinates
          </button>
        </div>

        <div className="location-inputs">
          {locationMethod === "live" && (
            <div className="location-input-group">
              <button
                type="button"
                onClick={handleGetLiveLocation}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "linear-gradient(135deg, var(--primary-600), var(--primary-700))",
                  color: "white",
                  borderRadius: "6px",
                  border: "none",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                📡 Detect My Current GPS Location
              </button>
            </div>
          )}

          {locationMethod === "address" && (
            <div className="location-input-group">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Hingna Road, Wanadongri, Nagpur"
              />
              <button
                type="button"
                onClick={handleGeocodeAddress}
                style={{
                  padding: "0.75rem 1.25rem",
                  background: "var(--slate-800)",
                  color: "white",
                  borderRadius: "6px",
                  border: "none",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Locate
              </button>
            </div>
          )}

          {locationMethod === "manual" && (
            <div className="form-group-inline">
              <div className="form-group">
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="Latitude (e.g. 21.0991)"
                />
              </div>
              <div className="form-group">
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="Longitude (e.g. 78.9771)"
                />
              </div>
            </div>
          )}

          {latitude && longitude && (
            <p style={{ fontSize: "0.85rem", color: "var(--success-text)", fontWeight: "600", marginTop: "0.4rem" }}>
              📍 Selected Coordinates: {latitude}, {longitude}
            </p>
          )}

          {locationStatus && (
            <p className="location-status">{locationStatus}</p>
          )}
        </div>
      </div>

      {/* Media Upload Dropzone */}
      <div className="form-group">
        <label htmlFor="issue-media">Attach Photo or Video Proof (Optional)</label>
        <input
          type="file"
          id="issue-media"
          accept="image/*,video/*"
          onChange={handleFileChange}
        />
        {mediaPreview && (
          <div className="media-preview-container" style={{ marginTop: "1rem" }}>
            {mediaType === "image" && (
              <img
                src={mediaPreview}
                alt="Issue Preview"
                className="media-preview"
                style={{ maxHeight: "250px", objectFit: "cover" }}
              />
            )}
            {mediaType === "video" && (
              <video
                src={mediaPreview}
                controls
                className="media-preview"
                style={{ maxHeight: "250px" }}
              />
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        style={{
          marginTop: "1rem",
          padding: "0.9rem",
          borderRadius: "8px",
          background: "linear-gradient(135deg, var(--primary-600), var(--primary-700))",
          color: "white",
          fontSize: "1.05rem",
          fontWeight: "700",
          boxShadow: "0 4px 15px rgba(79, 70, 229, 0.35)",
        }}
      >
        {submitting ? "Uploading Media & Registering..." : "Submit Civic Report 📢"}
      </button>
    </form>
  );
};

export default IssueForm;
