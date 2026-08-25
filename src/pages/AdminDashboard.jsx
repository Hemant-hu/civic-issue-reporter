import React, { useState, useEffect } from "react";
import { getIssues, updateIssueStatus } from "../api/issueService";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await getIssues();
      const sortedIssues = response.data.sort(
        (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)
      );
      setIssues(sortedIssues);
    } catch (error) {
      console.error("Failed to fetch issues:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateIssueStatus(id, newStatus);
      fetchIssues();
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Could not update status.");
    }
  };

  // KPI Calculations
  const totalCount = issues.length;
  const reportedCount = issues.filter((i) => i.status === "Reported").length;
  const inProgressCount = issues.filter((i) => i.status === "In Progress").length;
  const resolvedCount = issues.filter((i) => i.status === "Resolved").length;

  // Filtered Issues
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || issue.status === statusFilter;
    const matchesCategory =
      categoryFilter === "All" || issue.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = [
    "All",
    "Roads",
    "Streetlights",
    "Waste Management",
    "Water Supply",
    "Other",
  ];
  const statuses = ["All", "Reported", "In Progress", "Resolved"];

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Municipal Admin Portal 🏛️</h1>
        <p style={{ color: "var(--slate-600)", marginTop: "0.4rem" }}>
          Monitor, filter, and resolve civic complaints in real-time across your municipal jurisdiction.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: "2rem" }}>
        <div className="stat-card">
          <div className="stat-icon blue">📊</div>
          <div className="stat-info">
            <h3>{totalCount}</h3>
            <p>Total Complaints</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">📥</div>
          <div className="stat-info">
            <h3>{reportedCount}</h3>
            <p>Newly Reported</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">⚡</div>
          <div className="stat-info">
            <h3>{inProgressCount}</h3>
            <p>Work In Progress</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>{resolvedCount}</h3>
            <p>Resolved Issues</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="admin-filters">
        <input
          type="text"
          className="admin-search-input"
          placeholder="🔍 Search issues by title, category, keyword..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="filter-chip-group">
          {statuses.map((st) => (
            <button
              key={st}
              className={`filter-chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="filter-chip-group">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${categoryFilter === cat ? "active" : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && <p>Loading issues from database...</p>}

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table className="issues-table">
          <thead>
            <tr>
              <th>Issue Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Reported At</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "2rem", color: "var(--slate-500)" }}>
                  No civic issues match your current filters.
                </td>
              </tr>
            ) : (
              filteredIssues.map((issue) => {
                const issueId = issue._id || issue.id;
                return (
                  <tr key={issueId}>
                    <td>
                      <Link to={`/issue/${issueId}`}>{issue.title}</Link>
                    </td>
                    <td>
                      <span
                        style={{
                          background: "var(--slate-100)",
                          padding: "0.2rem 0.6rem",
                          borderRadius: "4px",
                          fontSize: "0.85rem",
                          fontWeight: "600",
                          color: "var(--slate-700)",
                        }}
                      >
                        {issue.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge status-${issue.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {issue.status}
                      </span>
                    </td>
                    <td>{new Date(issue.reportedAt).toLocaleString()}</td>
                    <td>
                      <select
                        className="status-dropdown"
                        value={issue.status}
                        onChange={(e) => handleStatusChange(issueId, e.target.value)}
                      >
                        <option value="Reported">Reported</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
