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
  const [address, setAddress] = useState("Loading address...");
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

  if (loading) return <p>Loading issue details from MongoDB...</p>;
  if (!issue) return <p>Issue not found.</p>;

  // Render the real uploaded media (image or video)
  const renderMedia = () => {
    if (
      !issue.imageUrl ||
      issue.imageUrl.trim() === "" ||
      issue.imageUrl.includes("No+Media")
    ) {
      return (
        <p style={{ fontStyle: "italic", color: "var(--secondary-color)" }}>
          No media was uploaded for this issue.
        </p>
      );
    }

    const isVideo =
      issue.mediaType === "video" ||
      /\.(mp4|webm|ogg|mov|mkv)($|\?)/i.test(issue.imageUrl);

    if (isVideo) {
      return (
        <div className="media-preview-container">
          <video
            controls
            src={issue.imageUrl}
            className="media-preview"
            style={{ width: "100%", maxHeight: "400px", borderRadius: "8px" }}
          >
            Your browser does not support video playback.
          </video>
        </div>
      );
    }

    return (
      <div className="media-preview-container">
        <img
          src={issue.imageUrl}
          alt={issue.title}
          className="media-preview"
          style={{
            width: "100%",
            maxHeight: "400px",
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
      <Link to="/home" className="back-link">
        ← Back to Home
      </Link>
      <h1>{issue.title}</h1>

      <div className="uploaded-media-section">
        <h3>Uploaded Media</h3>
        {renderMedia()}
      </div>

      <div className="details-main-content">
        <div className="details-info">
          <p>
            <strong>Category:</strong> {issue.category}
          </p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`status-badge status-${issue.status
                .toLowerCase()
                .replace(" ", "-")}`}
            >
              {issue.status}
            </span>
          </p>
          <p>
            <strong>Description:</strong> {issue.description}
          </p>
          <p>
            <strong>Reported At:</strong>{" "}
            {issue.reportedAt
              ? new Date(issue.reportedAt).toLocaleString()
              : "N/A"}
          </p>
          <p>
            <strong>Address:</strong> {address}
          </p>
        </div>
        <div className="details-map">
          <SingleIssueMap location={issue.location} />
        </div>
      </div>

      {user && user.role === "admin" && (
        <div className="status-update-actions" style={{ marginTop: "2rem" }}>
          <label
            htmlFor="status-select"
            style={{ fontWeight: "bold", marginRight: "1rem" }}
          >
            Update Status:
          </label>
          <select
            id="status-select"
            value={issue.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "5px",
              border: "1px solid var(--border-color)",
            }}
          >
            <option value="Reported">Reported</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default IssueDetailsPage;
