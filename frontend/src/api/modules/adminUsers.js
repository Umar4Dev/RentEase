import api from "../axios";

const adminUsersPath = "/admin/users";

export const adminUsersApi = {
  list: () => api.get(adminUsersPath).then(({ data }) => data),
  updateStatus: (id, status) =>
    api
      .patch(`${adminUsersPath}/${encodeURIComponent(id)}/status`, status)
      .then(({ data }) => data),
  updateRoles: (id, roles) =>
    api
      .patch(`${adminUsersPath}/${encodeURIComponent(id)}/roles`, roles)
      .then(({ data }) => data),
};
