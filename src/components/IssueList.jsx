import React from "react";
import { Link } from "react-router-dom";

const IssueList = ({ issues }) => {
  if (!issues || issues.length === 0) {
    return <p>No issues reported yet.</p>;
  }

  return (
    <ul className="issue-list">
      {issues.map((issue) => {
        const issueId = issue._id || issue.id;
        return (
          <li key={issueId} className="issue-list-item">
            <Link to={`/issue/${issueId}`}>
              <h3>{issue.title}</h3>
              <p><strong>Category:</strong> {issue.category}</p>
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
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default IssueList;
