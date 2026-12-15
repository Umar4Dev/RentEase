import api from "../axios";

const productsPath = "/products";

export const productsApi = {
  list: (params) => api.get(productsPath, { params }).then(({ data }) => data),
  getById: (id) =>
    api.get(`${productsPath}/${encodeURIComponent(id)}`).then(({ data }) => data),
  listMine: () => api.get(`${productsPath}/mine`).then(({ data }) => data),
  getMineById: (id) =>
    api
      .get(`${productsPath}/mine/${encodeURIComponent(id)}`)
      .then(({ data }) => data),
  create: (product) =>
    api.post(productsPath, product).then(({ data }) => data),
  update: (id, changes) =>
    api.patch(`${productsPath}/${encodeURIComponent(id)}`, changes).then(({ data }) => data),
  updateAvailability: (id, availability) =>
    api
      .patch(
        `${productsPath}/${encodeURIComponent(id)}/availability`,
        availability,
      )
      .then(({ data }) => data),
  archive: (id) =>
    api
      .delete(`${productsPath}/${encodeURIComponent(id)}`)
      .then(({ data }) => data),
};
