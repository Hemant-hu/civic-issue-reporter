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
      navigate(user.role === "admin" ? "/admin" : "/home");
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        // Register new account
        const response = await registerUser({ username, email, password, role });
        const loggedInUser = response.data;
        login(loggedInUser);
        navigate(loggedInUser.role === "admin" ? "/admin" : "/home");
      } else {
        // Login existing account
        const response = await loginUser({ email, password });
        const loggedInUser = response.data;
        login(loggedInUser);
        navigate(loggedInUser.role === "admin" ? "/admin" : "/home");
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
    <div className="login-container">
      <h2>{isRegistering ? "Create an Account" : "Login"}</h2>
      <p style={{ color: "var(--secondary-color)", marginBottom: "1.5rem" }}>
        {isRegistering
          ? "Register to start reporting civic issues in your area"
          : "Sign in to access your civic issue dashboard"}
      </p>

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
                placeholder="e.g. John Doe"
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
                <option value="admin">Administrator / Municipal Officer</option>
              </select>
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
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
            placeholder="Enter password"
            required
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading
            ? "Processing..."
            : isRegistering
            ? "Register Account"
            : "Login"}
        </button>
      </form>

      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <button
          type="button"
          onClick={() => {
            setIsRegistering(!isRegistering);
            setError("");
          }}
          style={{
            background: "none",
            border: "none",
            color: "var(--primary-color)",
            cursor: "pointer",
            textDecoration: "underline",
            padding: 0,
            fontSize: "0.95rem",
          }}
        >
          {isRegistering
            ? "Already have an account? Sign in here"
            : "Don't have an account? Register here"}
        </button>
      </div>

      <div className="login-info" style={{ marginTop: "1.5rem" }}>
        <p>
          <strong>Demo Admin Account:</strong>
          <br />
          <code>hemantlad48@gmail.com</code> / <code>Hemant@555</code>
        </p>
        <p>
          <strong>Demo Citizen Account:</strong>
          <br />
          <code>user@example.com</code> / <code>password123</code>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
