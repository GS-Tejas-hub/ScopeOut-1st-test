import axios from "axios";
import { refreshToken } from "./auth";

// Ensure base URL is correctly set
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:8000", // Fallback for local dev
    headers: {
        "Content-Type": "application/json",
    },
});

// Add an interceptor for requests (Handles Auth Token)
apiClient.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            const token = localStorage.getItem("token");
            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add an interceptor for responses (Handles Errors)
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        console.error("API Error:", error?.response?.data || error.message);

        // If the request is unauthorized (401) and it's not a retry
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const newAccessToken = await refreshToken();
                apiClient.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;
                originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
                
                // Retry the original request
                return apiClient(originalRequest);
            } catch (err) {
                console.error("Refresh token failed, logging out...");
                localStorage.removeItem("token");
                localStorage.removeItem("refreshToken");
                window.location.href = "/login"; // Redirect to login page
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;