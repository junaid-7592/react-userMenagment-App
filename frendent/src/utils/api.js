import axios from "axios";
import { store } from "../app/store";
import { setCredentials, logout } from "../features/authSlice";
import { showError } from "./toast";

const BASE_URL = "http://localhost:5000";

// Axios instance used throughout the app
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true  // Always send cookies (refresh token)
});

// ── Request interceptor: attach the current access token ──────────────────
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Track whether we are already trying to refresh (prevents infinite loops)
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ── Response interceptor: handle 401s ─────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const code   = error.response?.data?.code;
    const message = error.response?.data?.message || "";

    // ── Case 1: User account deleted — force logout immediately ──
    if (status === 401 && code === "USER_DELETED") {
      const logoutMsg = message || "Your account has been deleted by admin. You have been logged out.";
      
      // Store in localStorage as the primary reliable method across redirects
      localStorage.setItem("logoutReason", logoutMsg);
      
      // Clear session
      store.dispatch(logout());

      // Brief delay before hard redirect to allow state to settle
      setTimeout(() => {
        if (window.location.pathname !== "/") {
          window.location.href = "/";
        }
      }, 100);

      return Promise.reject(error);
    }

    // ── Case 2: Access token expired — attempt silent refresh ────
    if (status === 401 && code === "TOKEN_EXPIRED" && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue up the failed request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${BASE_URL}/api/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { token: newToken, user } = res.data;

        // Persist new access token
        store.dispatch(setCredentials({ token: newToken, user }));

        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        const refreshMsg = refreshError.response?.data?.message || "Session expired. Please log in again.";
        
        localStorage.setItem("logoutReason", refreshMsg);
        store.dispatch(logout());

        setTimeout(() => {
          if (window.location.pathname !== "/") {
            window.location.href = "/";
          }
        }, 100);

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
