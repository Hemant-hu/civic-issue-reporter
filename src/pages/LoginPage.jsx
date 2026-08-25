import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { loginUser, registerUser } from "../api/issueService";

const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("public");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      navigate(user.role === "admin" ? "/admin" : "/explore");
    }
  }, [user, navigate]);

  const handleAutofill = (demoRole) => {
    setError("");
    if (demoRole === "admin") {
      setEmail("hemantlad48@gmail.com");
      setPassword("Hemant@555");
      setIsRegistering(false);
    } else {
      setEmail("user@example.com");
      setPassword("password123");
      setIsRegistering(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        const response = await registerUser({ username, email, password, role });
        const loggedInUser = response.data;
        login(loggedInUser);
        navigate(loggedInUser.role === "admin" ? "/admin" : "/explore");
      } else {
        const response = await loginUser({ email, password });
        const loggedInUser = response.data;
        login(loggedInUser);
        navigate(loggedInUser.role === "admin" ? "/admin" : "/explore");
      }
    } catch (err) {
      console.error("Auth failed:", err);
      const serverMessage =
        err.response?.data?.message ||
        "An error occurred. Please check your credentials and try again.";
      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container" style={{ maxWidth: "460px", margin: "2.5rem auto" }}>
      <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
        {isRegistering ? "📝" : "🔐"}
      </div>
      <h2 style={{ fontSize: "1.75rem", fontWeight: "800", color: "var(--slate-900)" }}>
        {isRegistering ? "Join CivicReporter" : "Welcome Back"}
      </h2>
      <p style={{ color: "var(--slate-500)", marginBottom: "1.5rem", fontSize: "0.95rem" }}>
        {isRegistering
          ? "Create an account to report civic issues and track resolutions"
          : "Sign in to access your civic issue dashboard and reports"}
      </p>

      {/* Quick 1-Click Autofill Helpers */}
      {!isRegistering && (
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <button
            type="button"
            onClick={() => handleAutofill("admin")}
            style={{
              flex: 1,
              padding: "0.5rem",
              fontSize: "0.8rem",
              background: "var(--primary-50)",
              color: "var(--primary-700)",
              border: "1px solid var(--primary-200)",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            ⚡ Auto-fill Admin
          </button>
          <button
            type="button"
            onClick={() => handleAutofill("citizen")}
            style={{
              flex: 1,
              padding: "0.5rem",
              fontSize: "0.8rem",
              background: "#ecfdf5",
              color: "#047857",
              border: "1px solid #a7f3d0",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            ⚡ Auto-fill Citizen
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="login-form">
        {isRegistering && (
          <>
            <div className="form-group">
              <label htmlFor="username">Full Name / Username</label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Jane Doe"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="role">Account Type</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="public">Public Citizen</option>
                <option value="admin">Municipal Administrator</option>
              </select>
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "0.5rem",
            padding: "0.85rem",
            borderRadius: "8px",
            background: "linear-gradient(135deg, var(--primary-600), var(--primary-700))",
            color: "white",
            fontWeight: "700",
            boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
          }}
        >
          {loading
            ? "Processing..."
            : isRegistering
            ? "Create Account"
            : "Sign In"}
        </button>
      </form>

      <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
        <button
          type="button"
          onClick={() => {
            setIsRegistering(!isRegistering);
            setError("");
          }}
          style={{
            background: "none",
            border: "none",
            color: "var(--primary-600)",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "0.95rem",
          }}
        >
          {isRegistering
            ? "Already have an account? Sign in here →"
            : "Don't have an account? Register here →"}
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
