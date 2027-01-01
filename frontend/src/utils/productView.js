const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const toProductView = (product) => {
  const category =
    product.category && typeof product.category === "object"
      ? product.category
      : null;
  const images = Array.isArray(product.images) ? product.images : [];
  const result = {
    ...product,
    id: product._id ?? product.id,
    categoryId: category?._id ?? product.category,
    categoryLabel: category?.name ?? "",
    categoryType: category?.type ?? "",
    categorySlug: slugify(category?.name),
    price: product.monthlyRent,
    deposit: product.securityDeposit,
    image: images[0] ?? "",
    images,
    inStock: product.stock > 0,
  };
  return result;
};
