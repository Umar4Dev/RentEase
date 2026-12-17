import api from "../axios";

const productsPath = "/products";
const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const runtimeOrigin =
  typeof window === "undefined" ? "http://localhost:5173" : window.location.origin;
const apiUrl = new URL(apiBaseUrl, runtimeOrigin);
const uploadsBaseUrl = `${apiUrl.origin}${apiUrl.pathname.replace(/\/api\/?$/, "")}`.replace(/\/$/, "");

const resolveImageUrl = (image) => {
  if (
    typeof image !== "string" ||
    !image ||
    /^(https?:|data:|blob:)/i.test(image)
  ) {
    return image;
  }
  return `${uploadsBaseUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

const mapProduct = (product) => ({
  ...product,
  images: Array.isArray(product.images)
    ? product.images.map(resolveImageUrl)
    : [],
});

const mapProductResponse = (data) => ({
  ...data,
  ...(data.product ? { product: mapProduct(data.product) } : {}),
  ...(Array.isArray(data.products)
    ? { products: data.products.map(mapProduct) }
    : {}),
});

export const productsApi = {
  list: (params) =>
    api.get(productsPath, { params }).then(({ data }) => mapProductResponse(data)),
  getById: (id) =>
    api
      .get(`${productsPath}/${encodeURIComponent(id)}`)
      .then(({ data }) => mapProductResponse(data)),
  listMine: (params) =>
    api
      .get(`${productsPath}/mine`, { params })
      .then(({ data }) => mapProductResponse(data)),
  getMineById: (id) =>
    api
      .get(`${productsPath}/mine/${encodeURIComponent(id)}`)
      .then(({ data }) => mapProductResponse(data)),
  create: (product) =>
    api.post(productsPath, product).then(({ data }) => mapProductResponse(data)),
  update: (id, changes) =>
    api
      .patch(`${productsPath}/${encodeURIComponent(id)}`, changes)
      .then(({ data }) => mapProductResponse(data)),
  updateAvailability: (id, availability) =>
    api
      .patch(
        `${productsPath}/${encodeURIComponent(id)}/availability`,
        availability,
      )
      .then(({ data }) => mapProductResponse(data)),
  setActive: (id, isActive) =>
    api
      .patch(`${productsPath}/${encodeURIComponent(id)}`, { isActive })
      .then(({ data }) => mapProductResponse(data)),
  remove: (id) =>
    api
      .delete(`${productsPath}/${encodeURIComponent(id)}`)
      .then(({ data }) => data),
};
