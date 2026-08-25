import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getIssueById,
  updateIssueStatus,
  reverseGeocode,
} from "../api/issueService";
import { useAuth } from "../context/useAuth";
import SingleIssueMap from "../components/SingleIssueMap";

const IssueDetailsPage = () => {
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("Resolving physical address...");
  const { id } = useParams();

  useEffect(() => {
    getIssueById(id)
      .then((response) => {
        setIssue(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching issue details:", error);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (issue && issue.location) {
      const fetchAddress = async () => {
        const formattedAddress = await reverseGeocode(
          issue.location.lat,
          issue.location.lng
        );
        setAddress(formattedAddress);
      };
      fetchAddress();
    }
  }, [issue]);

  const handleStatusChange = async (newStatus) => {
    try {
      const issueId = issue._id || issue.id;
      await updateIssueStatus(issueId, newStatus);
      setIssue((currentIssue) => ({
        ...currentIssue,
        status: newStatus,
      }));
    } catch (error) {
      console.error("Failed to update issue status:", error);
      alert("Could not update status.");
    }
  };

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <p style={{ fontSize: "1.2rem", fontWeight: "600", color: "var(--slate-600)" }}>
          🔄 Loading issue details from MongoDB...
        </p>
      </div>
    );

  if (!issue)
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <p style={{ fontSize: "1.2rem", color: "var(--danger)", fontWeight: "600" }}>
          Issue not found.
        </p>
        <Link to="/explore" style={{ color: "var(--primary-600)", fontWeight: "700" }}>
          ← Return to Issues Map
        </Link>
      </div>
    );

  // Status progress steps
  const steps = ["Reported", "In Progress", "Resolved"];
  const currentStepIdx = steps.indexOf(issue.status);

  // Render the real uploaded media (image or video)
  const renderMedia = () => {
    if (
      !issue.imageUrl ||
      issue.imageUrl.trim() === "" ||
      issue.imageUrl.includes("No+Media")
    ) {
      return (
        <p style={{ fontStyle: "italic", color: "var(--slate-400)", padding: "1rem" }}>
          No multimedia file was attached for this report.
        </p>
      );
    }

    const isVideo =
      issue.mediaType === "video" ||
      /\.(mp4|webm|ogg|mov|mkv)($|\?)/i.test(issue.imageUrl);

    if (isVideo) {
      return (
        <div className="media-preview-container" style={{ maxWidth: "100%", margin: "0" }}>
          <video
            controls
            src={issue.imageUrl}
            className="media-preview"
            style={{ width: "100%", maxHeight: "380px", borderRadius: "8px" }}
          >
            Your browser does not support video playback.
          </video>
        </div>
      );
    }

    return (
      <div className="media-preview-container" style={{ maxWidth: "100%", margin: "0" }}>
        <img
          src={issue.imageUrl}
          alt={issue.title}
          className="media-preview"
          style={{
            width: "100%",
            maxHeight: "380px",
            objectFit: "cover",
            borderRadius: "8px",
          }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://placehold.co/600x400/EEE/31343C?text=Image+Unavailable";
          }}
        />
      </div>
    );
  };

  return (
    <div className="issue-details-container">
      <Link
        to="/explore"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          color: "var(--primary-600)",
          textDecoration: "none",
          fontWeight: "700",
          marginBottom: "1.5rem",
        }}
      >
        ← Back to Live Map & Feed
      </Link>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span
            style={{
              background: "var(--primary-50)",
              color: "var(--primary-700)",
              padding: "0.3rem 0.8rem",
              borderRadius: "9999px",
              fontWeight: "700",
              fontSize: "0.85rem",
              border: "1px solid var(--primary-200)",
            }}
          >
            {issue.category}
          </span>
          <h1 style={{ fontSize: "2.2rem", fontWeight: "800", marginTop: "0.6rem", color: "var(--slate-900)" }}>
            {issue.title}
          </h1>
        </div>

        <span
          className={`status-badge status-${issue.status
            .toLowerCase()
            .replace(" ", "-")}`}
          style={{ fontSize: "0.95rem", padding: "0.4rem 1rem" }}
        >
          {issue.status}
        </span>
      </div>

      {/* Visual Resolution Timeline */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "var(--slate-50)",
          padding: "1.5rem 2rem",
          borderRadius: "12px",
          border: "1px solid var(--slate-200)",
          marginBottom: "2rem",
          position: "relative",
        }}
      >
        {steps.map((st, idx) => {
          const isDone = idx <= currentStepIdx;
          const isCurrent = idx === currentStepIdx;

          return (
            <div
              key={st}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.4rem",
                zIndex: 2,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: isDone
                    ? st === "Resolved"
                      ? "var(--success)"
                      : st === "In Progress"
                      ? "var(--warning)"
                      : "var(--primary-600)"
                    : "var(--slate-300)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "800",
                  fontSize: "0.9rem",
                  boxShadow: isCurrent ? "0 0 0 4px rgba(99, 102, 241, 0.2)" : "none",
                }}
              >
                {isDone ? "✓" : idx + 1}
              </div>
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: isCurrent ? "700" : "600",
                  color: isDone ? "var(--slate-900)" : "var(--slate-400)",
                }}
              >
                {st}
              </span>
            </div>
          );
        })}
      </div>

      <div className="details-main-content">
        <div>
          <div className="details-info">
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "1rem" }}>
              Incident Summary
            </h3>
            <p>
              <strong>Description:</strong> <br />
              <span style={{ color: "var(--slate-700)" }}>{issue.description}</span>
            </p>
            <p>
              <strong>Reported Date:</strong>{" "}
              {issue.reportedAt
                ? new Date(issue.reportedAt).toLocaleString()
                : "N/A"}
            </p>
            <p>
              <strong>Address:</strong>{" "}
              <span style={{ color: "var(--slate-700)" }}>{address}</span>
            </p>
            <p>
              <strong>Coordinates:</strong>{" "}
              <code>
                {issue.location?.lat?.toFixed(5)}, {issue.location?.lng?.toFixed(5)}
              </code>
            </p>
          </div>

          <div style={{ marginTop: "1.5rem" }}>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.8rem" }}>
              Attached Media Proof
            </h3>
            {renderMedia()}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.8rem" }}>
            Pinpoint Location
          </h3>
          <div className="details-map">
            <SingleIssueMap location={issue.location} />
          </div>

          {user && user.role === "admin" && (
            <div
              style={{
                marginTop: "1.5rem",
                padding: "1.25rem",
                background: "#fdf2f8",
                border: "1px solid #fbcfe8",
                borderRadius: "10px",
              }}
            >
              <h4 style={{ color: "#be185d", marginBottom: "0.5rem", fontSize: "1rem" }}>
                🏛️ Administrative Control
              </h4>
              <p style={{ fontSize: "0.85rem", color: "#9d174d", marginBottom: "0.8rem" }}>
                Update the official status of this civic report:
              </p>
              <select
                id="status-select"
                value={issue.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.6rem 1rem",
                  borderRadius: "6px",
                  border: "1px solid #f472b6",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  background: "white",
                }}
              >
                <option value="Reported">Reported</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueDetailsPage;
