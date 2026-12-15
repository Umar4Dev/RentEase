import api from "../axios";

const rentalsPath = "/rentals";

export const rentalsApi = {
  create: (rental) => api.post(rentalsPath, rental).then(({ data }) => data),
  listMine: (params) =>
    api.get(`${rentalsPath}/my`, { params }).then(({ data }) => data),
  listAll: (params) =>
    api.get(rentalsPath, { params }).then(({ data }) => data),
  getById: (id) =>
    api.get(`${rentalsPath}/${encodeURIComponent(id)}`).then(({ data }) => data),
  cancel: (id) =>
    api
      .patch(`${rentalsPath}/${encodeURIComponent(id)}/cancel`)
      .then(({ data }) => data),
  extend: (id, extension) =>
    api
      .patch(`${rentalsPath}/${encodeURIComponent(id)}/extend`, extension)
      .then(({ data }) => data),
  updateStatus: (id, status) =>
    api
      .patch(`${rentalsPath}/${encodeURIComponent(id)}/status`, status)
      .then(({ data }) => data),
};
