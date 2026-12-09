import axios from "axios";
import { API_URL } from "./constants";
import useAuthStore from "../store/authStore";

const api = axios.create({
  baseURL: API_URL.endsWith('/') ? `${API_URL}api` : `${API_URL}/api`,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect to login if user is accessing admin routes
      const currentPath = window.location.pathname;
      if (currentPath.startsWith("/admin")) {
        // Clear every copy of the session (including the persisted store),
        // otherwise the admin area still thinks we're logged in.
        useAuthStore.getState().logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
