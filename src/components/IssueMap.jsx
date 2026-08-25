import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// --- Marker Icon Setup ---
const shadowUrl =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png";
const iconDefaults = {
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
};

// Blue for "Reported" (default)
const reportedIcon = new L.Icon({
  ...iconDefaults,
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
});

// Green for "Resolved"
const resolvedIcon = new L.Icon({
  ...iconDefaults,
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
});

// Orange for "In Progress"
const inProgressIcon = new L.Icon({
  ...iconDefaults,
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
});

// Red for "Highlighted" (newly created)
const highlightedIcon = new L.Icon({
  ...iconDefaults,
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
});

// --- Helper Component to fly to highlighted issue ---
function MapEffect({ issues, highlightedIssueId }) {
  const map = useMap();
  useEffect(() => {
    if (highlightedIssueId) {
      const highlightedIssue = issues.find(
        (issue) => issue.id === highlightedIssueId || issue._id === highlightedIssueId
      );
      if (highlightedIssue && highlightedIssue.location) {
        const { lat, lng } = highlightedIssue.location;
        map.flyTo([lat, lng], 16, { animate: true, duration: 1.5 });
      }
    }
  }, [map, highlightedIssueId, issues]);
  return null;
}

const IssueMap = ({ issues, highlightedIssueId }) => {
  const defaultPosition = [21.0991, 78.9771]; // Wanadongri, Maharashtra

  // Helper function to determine which icon to use
  const getIconForIssue = (issue) => {
    const issueId = issue._id || issue.id;
    if (issueId === highlightedIssueId) {
      return highlightedIcon;
    }
    switch (issue.status) {
      case "Resolved":
        return resolvedIcon;
      case "In Progress":
        return inProgressIcon;
      case "Reported":
      default:
        return reportedIcon;
    }
  };

  return (
    <MapContainer
      center={defaultPosition}
      zoom={13}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {issues
        .filter((issue) => issue.location && issue.location.lat && issue.location.lng)
        .map((issue) => {
          const issueId = issue._id || issue.id;
          return (
            <Marker
              key={issueId}
              position={[issue.location.lat, issue.location.lng]}
              icon={getIconForIssue(issue)}
            >
              <Popup>
                <b>{issue.title}</b>
                <br />
                <strong>Category:</strong> {issue.category}
                <br />
                <strong>Status:</strong> {issue.status}
              </Popup>
            </Marker>
          );
        })}
      <MapEffect issues={issues} highlightedIssueId={highlightedIssueId} />
    </MapContainer>
  );
};

export default IssueMap;
