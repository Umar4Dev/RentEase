import api from "../axios";

const path = "/disputes";

export const disputesApi = {
  create: (dispute) => api.post(path, dispute).then(({ data }) => data),
  listMine: () => api.get(`${path}/my`).then(({ data }) => data),
  listAll: () => api.get(path).then(({ data }) => data),
  update: (id, changes) =>
    api.patch(`${path}/${encodeURIComponent(id)}`, changes).then(({ data }) => data),
};