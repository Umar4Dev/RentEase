import api from "../axios";

const maintenancePath = "/maintenance";

export const maintenanceApi = {
  create: (request) =>
    api.post(maintenancePath, request).then(({ data }) => data),
  listMine: () =>
    api.get(`${maintenancePath}/my`).then(({ data }) => data),
  list: (params) =>
    api.get(maintenancePath, { params }).then(({ data }) => data),
  updateStatus: (id, status) =>
    api
      .patch(`${maintenancePath}/${encodeURIComponent(id)}`, status)
      .then(({ data }) => data),
};
