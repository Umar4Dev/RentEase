import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { categories, demoVendorName, getProductById, saveProduct } from "../../../data/adminData";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const emptyForm = {
  name: "",
  description: "",
  categoryId: "",
  city: "",
  monthlyRent: "",
  securityDeposit: "",
  tenureOptions: "3, 6, 12",
  stock: "0",
  images: [],
  isActive: true,
};

const inputClassName =
  "mt-1.5 w-full rounded-lg border border-[#e8e6e0] bg-white px-3 py-2 text-sm text-[#1f2328] outline-none focus:border-[#526b45] focus:ring-2 focus:ring-[#526b45]/15";

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`Unable to preview ${file.name}.`));
      }
    };
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function getFormValues(product) {
  if (!product) return emptyForm;

  return {
    name: product.name ?? "",
    description: product.description ?? "",
    categoryId: product.categoryId ?? "",
    city: product.city ?? "",
    monthlyRent: String(product.monthlyRent ?? ""),
    securityDeposit: String(product.securityDeposit ?? ""),
    tenureOptions: (product.tenureOptions ?? [3, 6, 12]).join(", "),
    stock: String(product.stock ?? 0),
    images: [...(product.images ?? [])],
    isActive: product.isActive ?? true,
  };
}

export default function ProductForm({ basePath = "/admin/inventory" }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isVendor = basePath.startsWith("/vendor");
  const isEditing = Boolean(productId);
  const loadedProduct = isEditing ? getProductById(productId) : null;
  const existingProduct = loadedProduct && (!isVendor || loadedProduct.vendor === demoVendorName)
    ? loadedProduct
    : null;
  const backLabel = isVendor ? "Back to my products" : "Back to inventory";
  const [form, setForm] = useState(() => getFormValues(existingProduct));
  const [error, setError] = useState(
    isEditing && !existingProduct ? "Product not found." : ""
  );

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length === 0) return;
    if (form.images.length + files.length > MAX_IMAGES) {
      setError(`You can upload up to ${MAX_IMAGES} images.`);
      return;
    }
    if (files.some((file) => !file.type.startsWith("image/"))) {
      setError("Choose image files only.");
      return;
    }
    if (files.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setError("Each image must be 5 MB or smaller.");
      return;
    }

    setError("");
    try {
      const selectedImages = await Promise.all(files.map(readImageFile));
      setForm((current) => ({
        ...current,
        images: [...current.images, ...selectedImages],
      }));
    } catch (uploadError) {
      setError(uploadError.message || "Unable to preview the selected images.");
    }
  };

  const removeImage = (imageIndex) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, index) => index !== imageIndex),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const tenureOptions = form.tenureOptions
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isInteger(value) && value > 0);

    if (tenureOptions.length === 0) {
      setError("Enter at least one valid tenure in months.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      city: form.city.trim(),
      monthlyRent: Number(form.monthlyRent),
      securityDeposit: Number(form.securityDeposit),
      tenureOptions,
      stock: Number(form.stock),
      images: form.images,
      isActive: form.isActive,
    };

    try {
      saveProduct(
        productData,
        productId,
        isVendor ? demoVendorName : undefined
      );
      navigate(basePath);
    } catch (saveError) {
      setError(saveError.message || "Unable to save product.");
    }
  };

  if (isEditing && !existingProduct) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold text-[#1f2328]">Product not found</h1>
        <p className="text-sm text-[#5b5f64]">
          This product is not available in the local demo data.
        </p>
        <Link to={basePath} className="text-sm font-medium text-[#526b45] hover:underline">
          {backLabel}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
      <div>
        <Link
          to={basePath}
          className="text-xs font-medium text-[#526b45] hover:underline"
        >
          ← {backLabel}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#1f2328]">
          {isEditing ? "Edit product" : "Add product"}
        </h1>
        <p className="mt-1 text-sm text-[#5b5f64]">
          {isEditing
            ? "Update the product details below."
            : "Enter the details for the product you want to list."}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]"
        >
          {error}
        </div>
      )}

      <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 rounded-xl border border-[#e8e6e0] bg-white p-5 sm:p-6"
        >
          <section className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-[#1f2328] sm:col-span-2" htmlFor="name">
              Product name
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={updateField}
                className={inputClassName}
                placeholder="e.g. 3-Seater Linen Sofa"
                required
              />
            </label>

            <label className="text-sm font-medium text-[#1f2328] sm:col-span-2" htmlFor="description">
              Description
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={updateField}
                className={`${inputClassName} min-h-24 resize-y`}
                placeholder="Describe the product"
                rows={3}
              />
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="category">
              Category
              <select
                id="category"
                name="categoryId"
                value={form.categoryId}
                onChange={updateField}
                className={inputClassName}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="city">
              Service city
              <input
                id="city"
                name="city"
                value={form.city}
                onChange={updateField}
                className={inputClassName}
                placeholder="e.g. Bengaluru"
                required
              />
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="monthlyRent">
              Monthly rent (₹)
              <input
                id="monthlyRent"
                name="monthlyRent"
                type="number"
                min="0"
                step="0.01"
                value={form.monthlyRent}
                onChange={updateField}
                className={inputClassName}
                required
              />
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="securityDeposit">
              Security deposit (₹)
              <input
                id="securityDeposit"
                name="securityDeposit"
                type="number"
                min="0"
                step="0.01"
                value={form.securityDeposit}
                onChange={updateField}
                className={inputClassName}
                required
              />
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="tenureOptions">
              Tenure options (months)
              <input
                id="tenureOptions"
                name="tenureOptions"
                value={form.tenureOptions}
                onChange={updateField}
                className={inputClassName}
                placeholder="3, 6, 12"
                required
              />
              <span className="mt-1 block text-xs font-normal text-[#77776d]">
                Separate each option with a comma.
              </span>
            </label>

            <label className="text-sm font-medium text-[#1f2328]" htmlFor="stock">
              Available stock
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={updateField}
                className={inputClassName}
                required
              />
            </label>

            <div className="sm:col-span-2">
              <p className="text-sm font-medium text-[#1f2328]">Product images</p>
              <label
                htmlFor="product-images"
                className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c9c7bd] bg-[#f8f7f4] px-5 py-7 text-center transition-colors hover:border-[#526b45] hover:bg-[#f3f4ef]"
              >
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#526b45]">
                  <ImagePlus size={20} />
                </span>
                <span className="text-sm font-medium text-[#1f2328]">
                  Choose images from your device
                </span>
                <span className="mt-1 text-xs text-[#77776d]">
                  PNG, JPG, or WebP · up to 5 MB each · maximum 5 images
                </span>
                <input
                  id="product-images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>

              {form.images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {form.images.map((image, index) => (
                    <div
                      key={`${index}-${image.slice(0, 24)}`}
                      className="group relative aspect-square overflow-hidden rounded-lg border border-[#e8e6e0] bg-[#f8f7f4]"
                    >
                      <img
                        src={image}
                        alt={`Selected product image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove selected image ${index + 1}`}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#5b5f64] shadow-sm hover:text-[#ba1a1a]"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-[#1f2328] sm:col-span-2">
              <input
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={updateField}
                className="h-4 w-4 accent-[#526b45]"
              />
              Product is active and available to rent
            </label>
          </section>

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#e8e6e0] pt-4 sm:flex-row">
            <Link
              to={basePath}
              className="rounded-lg border border-[#e8e6e0] px-4 py-2.5 text-center text-sm font-medium text-[#1f2328] hover:bg-[#f8f7f4]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-[#526b45] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#465b3b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEditing ? "Save changes" : "Create product"}
            </button>
          </div>
      </form>
    </div>
  );
}
