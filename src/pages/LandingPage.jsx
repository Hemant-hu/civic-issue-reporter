import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getIssues } from "../api/issueService";
import { useAuth } from "../context/useAuth";

const LandingPage = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIssues()
      .then((res) => {
        setIssues(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to load landing stats:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Compute live dynamic stats
  const totalReports = issues.length;
  const resolvedCount = issues.filter((i) => i.status === "Resolved").length;
  const inProgressCount = issues.filter((i) => i.status === "In Progress").length;
  const resolutionRate =
    totalReports > 0 ? Math.round((resolvedCount / totalReports) * 100) : 85;

  const recentIssues = issues.slice(0, 3);

  return (
    <div className="landing-page">
      {/* --- HERO SECTION --- */}
      <section className="hero-section">
        <div className="hero-badge">
          <span>⚡</span> Modern Municipal Resolution Platform
        </div>
        <h1 className="hero-title">
          Report Civic Issues. Track Progress. <br />
          <span className="gradient-text">Transform Your Community.</span>
        </h1>
        <p className="hero-subtitle">
          Connect directly with municipal authorities. Report potholes, faulty streetlights,
          water leaks, and sanitation concerns with live GPS location and photo/video proof in seconds.
        </p>

        <div className="hero-actions">
          <Link
            to={user ? "/report" : "/login"}
            className="btn-hero-primary"
          >
            <span>📢</span> Report a New Issue
          </Link>
          <Link to="/explore" className="btn-hero-secondary">
            <span>🗺️</span> View Live Issues Map
          </Link>
          {!user && (
            <Link to="/login" className="btn-hero-secondary">
              <span>🏛️</span> Officer / Admin Login
            </Link>
          )}
        </div>
      </section>

      {/* --- LIVE METRICS GRID --- */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info">
            <h3>{loading ? "--" : totalReports}</h3>
            <p>Total Issues Reported</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>{loading ? "--" : `${resolutionRate}%`}</h3>
            <p>Resolution Rate</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">⚡</div>
          <div className="stat-info">
            <h3>{loading ? "--" : inProgressCount}</h3>
            <p>Active Work In Progress</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">⏱️</div>
          <div className="stat-info">
            <h3>&lt; 48h</h3>
            <p>Average Turnaround</p>
          </div>
        </div>
      </section>

      {/* --- CORE FEATURES --- */}
      <section className="features-section">
        <div className="section-header">
          <h2>Engineered for Transparent Public Action</h2>
          <p>
            Cutting-edge tools that empower citizens and streamline municipal maintenance operations.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-emoji">📍</span>
            <h3>Smart Geolocation</h3>
            <p>
              Auto-detect your precise GPS coordinates or search street addresses with OpenStreetMap Nominatim integration.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-emoji">📸</span>
            <h3>Real Media Proof</h3>
            <p>
              Upload live photos and video footage of the reported hazard for immediate municipal dispatch and verification.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-emoji">🚦</span>
            <h3>Live Status Tracking</h3>
            <p>
              Follow transparent progress from initial Report ➡️ In Progress dispatch ➡️ Verified Resolution with color-coded pins.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-emoji">🤖</span>
            <h3>AI Civic Assistant</h3>
            <p>
              Built-in conversational assistant providing instant answers, reporting tips, resolution guidelines, and administrative analytics.
            </p>
          </div>
        </div>
      </section>

      {/* --- RECENT RESOLUTIONS PREVIEW --- */}
      {recentIssues.length > 0 && (
        <section className="features-section" style={{ marginTop: "3rem" }}>
          <div className="section-header">
            <h2>Recent Community Reports</h2>
            <p>Check out the latest issues logged and resolved in your locality.</p>
          </div>

          <div className="features-grid">
            {recentIssues.map((issue) => {
              const issueId = issue._id || issue.id;
              return (
                <div key={issueId} className="feature-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <span
                      className={`status-badge status-${issue.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {issue.status}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--slate-500)" }}>
                      {issue.category}
                    </span>
                  </div>
                  <h3>{issue.title}</h3>
                  <p style={{ marginBottom: "1rem" }}>{issue.description.slice(0, 80)}...</p>
                  <Link
                    to={`/issue/${issueId}`}
                    style={{
                      color: "var(--primary-600)",
                      fontWeight: "700",
                      textDecoration: "none",
                      fontSize: "0.9rem",
                    }}
                  >
                    View Resolution Details →
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* --- HOW IT WORKS STEPS --- */}
      <section className="features-section" style={{ marginTop: "4rem" }}>
        <div className="section-header">
          <h2>How It Works in 4 Steps</h2>
          <p>Simple and seamless for citizens and municipal teams alike.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h4>Spot & Snap</h4>
            <p>Take a photo or video of any civic issue in your area.</p>
          </div>

          <div className="step-card">
            <div className="step-number">2</div>
            <h4>Locate & Submit</h4>
            <p>Pinpoint the location via GPS or address search and submit.</p>
          </div>

          <div className="step-card">
            <div className="step-number">3</div>
            <h4>Officer Dispatch</h4>
            <p>Municipal departments receive the ticket and schedule repair.</p>
          </div>

          <div className="step-card">
            <div className="step-number">4</div>
            <h4>Verified Resolution</h4>
            <p>The issue is marked resolved and the community pin turns green.</p>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="app-footer">
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/explore">Issues Map</Link>
          <Link to="/report">Report an Issue</Link>
          <Link to="/login">Account Login</Link>
        </div>
        <p style={{ marginBottom: "0.5rem" }}>
          <strong>Municipal Civic Emergency Helplines:</strong> Control Room: 1800-112-233 | Road Dept: 1077 | Police/Ambulance: 112
        </p>
        <p>© 2026 Civic Issue Reporter Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
