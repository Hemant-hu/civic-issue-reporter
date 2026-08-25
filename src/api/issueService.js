import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Issues API
export const getIssues = () => {
  return axios.get(`${API_URL}/issues`); 
};

export const getIssueById = (id) => {
  return axios.get(`${API_URL}/issues/${id}`); 
};

export const createIssue = (issueData) => {
  return axios.post(`${API_URL}/issues`, issueData);
};

export const updateIssueStatus = (id, status) => {
  return axios.patch(`${API_URL}/issues/${id}`, { status });
};

export const deleteIssue = (id) => {
  return axios.delete(`${API_URL}/issues/${id}`);
};

// Media Upload API
export const uploadMedia = (file) => {
  const formData = new FormData();
  formData.append('media', file);
  return axios.post(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Auth & Users API
export const loginUser = (credentials) => {
  return axios.post(`${API_URL}/auth/login`, credentials);
};

export const registerUser = (userData) => {
  return axios.post(`${API_URL}/auth/register`, userData);
};

export const getUsers = () => {
  return axios.get(`${API_URL}/users`);
};

// Geocoding Helpers
// This function converts a street address into coordinates using Nominatim API
export const geocodeAddress = async (address) => {
  try {
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    );
    if (response.data && response.data.length > 0) {
      return {
        lat: parseFloat(response.data[0].lat),
        lng: parseFloat(response.data[0].lon),
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    throw error;
  }
};

// This function converts coordinates into a street address
export const reverseGeocode = async (lat, lng) => {
  try {
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    if (response.data && response.data.display_name) {
      return response.data.display_name;
    }
    return "Address not found.";
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return "Could not fetch address.";
  }
};