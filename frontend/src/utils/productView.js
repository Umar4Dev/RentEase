const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const toProductView = (product) => {
  console.log("1. Original API Product:", product.images);
  const category =
    product.category && typeof product.category === "object"
      ? product.category
      : null;
  const images = Array.isArray(product.images) ? product.images : [];
  console.log("2. Images inside mapper:", images);
  console.log(product.images, "Images");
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
  console.log("3. Final mapped images:", result.images);
  return result;
};
