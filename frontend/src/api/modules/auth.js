import api from "../axios";

const authPath = "/auth";

export const authApi = {
  register: (form) => api.post(`${authPath}/register`, form).then(({ data }) => data),
  login: (credentials) =>
    api.post(`${authPath}/login`, credentials).then(({ data }) => data),
  logout: (token) =>
    api
      .post(
        `${authPath}/logout`,
        {},
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
      )
      .then(({ data }) => data),
  refresh: () => api.post(`${authPath}/refresh`).then(({ data }) => data),
  getCurrentUser: () => api.get(`${authPath}/me`).then(({ data }) => data),
  requestPasswordReset: (email) =>
    api
      .post(`${authPath}/forgot-password`, { email })
      .then(({ data }) => data),
  resetPassword: (token, password) =>
    api
      .post(`${authPath}/reset-password`, { token, password })
      .then(({ data }) => data),
};
