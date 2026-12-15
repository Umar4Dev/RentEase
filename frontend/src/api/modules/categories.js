import api from "../axios";

const categoriesPath = "/categories";

export const categoriesApi = {
  list: (params) => api.get(categoriesPath, { params }).then(({ data }) => data),
  create: (category) =>
    api.post(categoriesPath, category).then(({ data }) => data),
  update: (id, changes) =>
    api.patch(`${categoriesPath}/${encodeURIComponent(id)}`, changes).then(({ data }) => data),
  remove: (id) =>
    api
      .delete(`${categoriesPath}/${encodeURIComponent(id)}`)
      .then(({ data }) => data),
};
