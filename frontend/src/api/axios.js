import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

let refreshRequest;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const authEndpoint =
      typeof request?.url === "string" &&
      [
        "/auth/login",
        "/auth/register",
        "/auth/logout",
        "/auth/refresh",
        "/auth/verify-email",
        "/auth/resend-verification",
        "/auth/forgot-password",
        "/auth/reset-password",
      ].some((path) => request.url.includes(path));

    if (
      error.response?.status !== 401 ||
      !request ||
      request._authRetried ||
      authEndpoint ||
      !localStorage.getItem("token")
    ) {
      return Promise.reject(error);
    }

    request._authRetried = true;
    refreshRequest ??= api
      .post("/auth/refresh")
      .then(({ data }) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.dispatchEvent(
          new CustomEvent("rentease:session-updated", {
            detail: { user: data.user },
          }),
        );
        return data.token;
      })
      .catch((refreshError) => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("rentease:session-expired"));
        throw refreshError;
      })
      .finally(() => {
        refreshRequest = null;
      });

    try {
      const token = await refreshRequest;
      request.headers.Authorization = `Bearer ${token}`;
      return api(request);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;
