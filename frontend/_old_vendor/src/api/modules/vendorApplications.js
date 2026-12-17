import api from "../axios";

const vendorApplicationsPath = "/vendor-applications";

export const vendorApplicationsApi = {
  submit: (application) =>
    api.post(vendorApplicationsPath, application).then(({ data }) => data),
  getMine: () =>
    api.get(`${vendorApplicationsPath}/me`).then(({ data }) => data),
  list: (params) =>
    api.get(vendorApplicationsPath, { params }).then(({ data }) => data),
  review: (id, decision) =>
    api
      .patch(`${vendorApplicationsPath}/${encodeURIComponent(id)}`, decision)
      .then(({ data }) => data),
};
