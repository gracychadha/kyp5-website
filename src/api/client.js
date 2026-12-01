import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:7777/api/";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

apiClient.interceptors.request.use(
  (config) => {
    const studentToken = localStorage.getItem("studentToken");
    if (studentToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${studentToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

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

apiClient.interceptors.response.use(
  (response) => {
    // Return standard payload if wrapped in ApiResponse
    if (response.data && response.data.data !== undefined) {
      return response.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const errorMsg =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "";

    const isAuthRoute =
      originalRequest?.url?.includes("student/auth/login") ||
      originalRequest?.url?.includes("student/auth/register") ||
      originalRequest?.url?.includes("student/auth/refresh");

    // Handle 401 Unauthorized
    if (status === 401 && !isAuthRoute) {
      const currentToken = localStorage.getItem("studentToken");

      if (currentToken && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return apiClient(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Attempt automatic token renewal via refresh endpoint
          const res = await axios.post(
            `${API_BASE_URL}student/auth/refresh`,
            { token: currentToken },
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${currentToken}`,
              },
            }
          );

          const newToken = res.data?.data?.accessToken;
          const user = res.data?.data?.user;

          if (newToken) {
            localStorage.setItem("studentToken", newToken);
            if (user) {
              localStorage.setItem("studentData", JSON.stringify(user));
            }
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            processQueue(null, newToken);
            isRefreshing = false;
            return apiClient(originalRequest);
          }
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          isRefreshing = false;
        }
      }

      // If token refresh failed or token is invalid, clear stale credentials
      console.warn("Session expired or invalid token. Clearing student session.");
      localStorage.removeItem("studentToken");
      localStorage.removeItem("studentData");
      localStorage.removeItem("attemptId");

      // Notify AuthContext so UI clears phantom login state
      window.dispatchEvent(
        new CustomEvent("kyp5:auth:expired", {
          detail: { message: "Your session has expired. Please log in again." },
        })
      );
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred.";
    const customError = new Error(message);
    customError.response = error.response;
    customError.status = status;
    customError.data = error.response?.data;
    return Promise.reject(customError);
  }
);

export default apiClient;
