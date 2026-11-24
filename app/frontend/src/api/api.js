import axios from "axios";

const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:8000/api`;

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        Accept: "application/json",
    },
    timeout: 30000,
});

api.interceptors.request.use(
    (config) => {
        config.headers = config.headers || {};

        // 👇 HNA EL FIX: sessionStorage mch localStorage
        const token = sessionStorage.getItem("token");

        if (token && !config.skipAuth && !config.url?.includes("/login_check")) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
            delete config.headers["content-type"];
        } else {
            config.headers["Content-Type"] = "application/json";
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/login_check")
        ) {
            // 👇 sessionStorage
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("email");
            sessionStorage.clear();

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;