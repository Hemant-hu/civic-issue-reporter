import React from "react";
import { Link } from "react-router-dom";

const categoryIcons = {
  Roads: "🛣️",
  Streetlights: "💡",
  "Waste Management": "🗑️",
  "Water Supply": "💧",
  Other: "📌",
};

const IssueList = ({ issues }) => {
  if (!issues || issues.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "2rem", color: "var(--slate-500)" }}>
        <p style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📭</p>
        <p>No civic issues reported yet for this category.</p>
      </div>
    );
  }

  return (
    <ul className="issue-list">
      {issues.map((issue) => {
        const issueId = issue._id || issue.id;
        const icon = categoryIcons[issue.category] || "📌";

        return (
          <li key={issueId} className="issue-list-item">
            <Link to={`/issue/${issueId}`} className="issue-card-link">
              <div className="issue-card-header">
                <span className="issue-card-title">{issue.title}</span>
                <span
                  className={`status-badge status-${issue.status
                    .toLowerCase()
                    .replace(" ", "-")}`}
                >
                  {issue.status}
                </span>
              </div>
              <div className="issue-card-meta">
                <span>{icon} {issue.category}</span>
                <span>•</span>
                <span>
                  {issue.reportedAt
                    ? new Date(issue.reportedAt).toLocaleDateString()
                    : "Recent"}
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default IssueList;
