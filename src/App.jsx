import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import CivicChatbot from "./components/CivicChatbot";
import LandingPage from "./pages/LandingPage";
import HomePage from "./pages/HomePage";
import ReportIssuePage from "./pages/ReportIssuePage";
import IssueDetailsPage from "./pages/IssueDetailsPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Header />
        <main className="container">
          <Routes>
            {/* Public Landing Homepage */}
            <Route path="/" element={<LandingPage />} />

            {/* Public Map & Issue Explorer */}
            <Route path="/explore" element={<HomePage />} />
            <Route path="/home" element={<HomePage />} />

            {/* Public Authentication */}
            <Route path="/login" element={<LoginPage />} />

            {/* Issue Details Tracker */}
            <Route path="/issue/:id" element={<IssueDetailsPage />} />

            {/* Protected Citizen Route: Report Issue */}
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <ReportIssuePage />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Route: Municipal Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        {/* Floating AI Civic & Admin Chatbot */}
        <CivicChatbot />
      </Router>
    </AuthProvider>
  );
}

export default App;
