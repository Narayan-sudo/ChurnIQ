
import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT to every API request.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle expired or invalid authentication sessions.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url;

        // Let login and initial session validation handle their own errors.
        const isAuthRequest =
            requestUrl?.includes("/auth/login") ||
            requestUrl?.includes("/auth/me");

        if (
            status === 401 &&
            !isAuthRequest &&
            localStorage.getItem("token")
        ) {
            localStorage.removeItem("token");

            // Return the user to login and reset the React application.
            if (window.location.pathname !== "/login") {
                window.location.replace("/login");
            }
        }

        return Promise.reject(error);
    }
);

export default api;
