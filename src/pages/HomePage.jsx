import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import IssueList from "../components/IssueList";
import IssueMap from "../components/IssueMap";
import { getIssues } from "../api/issueService";
import { useAuth } from "../context/useAuth";

const HomePage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const highlightedIssueId = location.state?.newIssueId;

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const response = await getIssues();
        const sortedIssues = response.data.sort(
          (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)
        );
        setIssues(sortedIssues);
      } catch (err) {
        setError("Failed to fetch issues. Please try again later.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const categories = [
    "All",
    "Roads",
    "Streetlights",
    "Waste Management",
    "Water Supply",
    "Other",
  ];

  const filteredIssues =
    activeCategory === "All"
      ? issues
      : issues.filter((i) => i.category === activeCategory);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <p style={{ fontSize: "1.2rem", fontWeight: "600", color: "var(--slate-600)" }}>
          🔄 Loading live civic map and reported issues...
        </p>
      </div>
    );

  if (error)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <p style={{ color: "var(--danger)", fontWeight: "600" }}>{error}</p>
      </div>
    );

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.85rem", fontWeight: "800", color: "var(--slate-900)" }}>
            Live Community Map & Feed 🗺️
          </h1>
          <p style={{ color: "var(--slate-500)", fontSize: "0.95rem" }}>
            Explore verified civic reports, active repair locations, and resolution statuses.
          </p>
        </div>

        {user ? (
          <Link to="/report" className="btn-hero-primary" style={{ padding: "0.6rem 1.4rem", fontSize: "0.95rem" }}>
            <span>➕</span> Report New Issue
          </Link>
        ) : (
          <Link to="/login" className="btn-hero-secondary" style={{ padding: "0.6rem 1.4rem", fontSize: "0.95rem" }}>
            <span>🔐</span> Sign In to Report
          </Link>
        )}
      </div>

      {/* Category Filter Chips */}
      <div className="filter-chip-group" style={{ marginBottom: "1.5rem" }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-chip ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat} ({cat === "All" ? issues.length : issues.filter((i) => i.category === cat).length})
          </button>
        ))}
      </div>

      <div className="home-page">
        <div className="map-container">
          <h2>
            <span>Interactive Map View</span>
            <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--slate-500)" }}>
              {filteredIssues.length} Pins
            </span>
          </h2>
          <IssueMap issues={filteredIssues} highlightedIssueId={highlightedIssueId} />
        </div>

        <div className="list-container">
          <h2>
            <span>Report Feed</span>
            <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--slate-500)" }}>
              Newest First
            </span>
          </h2>
          <IssueList issues={filteredIssues} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
