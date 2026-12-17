import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { categoriesApi } from "../../../api/modules/categories";
import { productsApi } from "../../../api/modules/products";

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);
const TENURE_OPTIONS = [3, 6, 12];

const emptyForm = {
  name: "",
  description: "",
  categoryId: "",
  monthlyRent: "",
  securityDeposit: "",
  tenureOptions: TENURE_OPTIONS,
  stock: "",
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
  if (!product) {
    return {
      ...emptyForm,
      tenureOptions: [...emptyForm.tenureOptions],
      images: [],
    };
  }

  return {
    name: product.name ?? "",
    description: product.description ?? "",
    categoryId:
      typeof product.category === "object"
        ? product.category?._id ?? ""
        : product.categoryId ?? product.category ?? "",
    monthlyRent: String(product.monthlyRent ?? ""),
    securityDeposit: String(product.securityDeposit ?? ""),
    tenureOptions: Array.isArray(product.tenureOptions)
      ? product.tenureOptions.filter((option) => TENURE_OPTIONS.includes(option))
      : [],
    stock: product.stock == null ? "" : String(product.stock),
    images: Array.isArray(product.images)
      ? product.images.slice(0, MAX_IMAGES).map((url, index) => ({
          key: `existing-${index}-${url}`,
          type: "existing",
          url,
          preview: url,
        }))
      : [],
    isActive:
      typeof product.isActive === "boolean" ? product.isActive : true,
  };
}

function buildProductFormData(form) {
  const formData = new FormData();
  formData.append("name", form.name.trim());
  formData.append("description", form.description.trim());
  formData.append("category", form.categoryId);
  formData.append("monthlyRent", form.monthlyRent);
  formData.append("securityDeposit", form.securityDeposit);
  formData.append("tenureOptions", JSON.stringify(form.tenureOptions));
  formData.append("stock", form.stock);
  formData.append("isActive", String(form.isActive));

  let fileIndex = 0;
  const imageOrder = form.images.map((image) => {
    if (image.type === "existing") {
      return { type: "existing", url: image.url };
    }

    formData.append("images", image.file, image.file.name);
    return { type: "new", index: fileIndex++ };
  });
  formData.append("imageOrder", JSON.stringify(imageOrder));
  return formData;
}

export default function ProductForm({ basePath = "/admin/inventory" }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(productId);
  const backLabel = "Back to inventory";
  const [form, setForm] = useState(() => getFormValues(null));
  const [categories, setCategories] = useState([]);
  const [loadedProduct, setLoadedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const imageInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    const productRequest = isEditing
      ? productsApi.getMineById(productId)
      : Promise.resolve(null);

    Promise.all([categoriesApi.list(), productRequest])
      .then(([categoryData, productData]) => {
        if (!active) return;
        const product = productData?.product ?? null;
        setCategories(categoryData.categories);
        setLoadedProduct(product);
        setForm(getFormValues(product));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load product form data.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isEditing, productId]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleTenure = (tenure) => {
    setForm((current) => ({
      ...current,
      tenureOptions: current.tenureOptions.includes(tenure)
        ? current.tenureOptions.filter((option) => option !== tenure)
        : [...current.tenureOptions, tenure].sort((a, b) => a - b),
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
    if (
      files.some((file) => {
        const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
        return ALLOWED_IMAGE_TYPES.get(extension) !== file.type.toLowerCase();
      })
    ) {
      setError("Choose JPG, PNG, or WebP image files only.");
      return;
    }
    if (files.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setError("Each image must be 2 MB or smaller.");
      return;
    }

    setError("");
    try {
      const selectedImages = await Promise.all(
        files.map(async (file) => ({
          key: `${file.name}-${file.lastModified}-${Math.random()}`,
          type: "new",
          file,
          preview: await readImageFile(file),
        })),
      );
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.tenureOptions.length === 0) {
      setError("Select at least one rental tenure.");
      return;
    }
    if (form.images.length === 0) {
      setError("Add at least one product image.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildProductFormData(form);
      if (isEditing) {
        await productsApi.update(productId, payload);
      } else {
        await productsApi.create(payload);
      }
      navigate(basePath);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to save product.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p role="status" className="p-6 text-sm text-[#5b5f64]">Loading product form…</p>;
  }

  if (isEditing && !loadedProduct) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold text-[#1f2328]">Product not found</h1>
        <p className="text-sm text-[#5b5f64]">
          {error || "This product is not available to your account."}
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
          <label
            className="text-sm font-medium text-[#1f2328] sm:col-span-2"
            htmlFor="name"
          >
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

          <label
            className="text-sm font-medium text-[#1f2328] sm:col-span-2"
            htmlFor="description"
          >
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
              {categories
                .filter((item) => item.isActive !== false)
                .map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
            </select>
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

          <label
            className="text-sm font-medium text-[#1f2328]"
            htmlFor="securityDeposit"
          >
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

          <fieldset className="text-sm font-medium text-[#1f2328]">
            <legend>Rental tenure options</legend>
            <div className="mt-3 flex flex-wrap gap-4">
              {TENURE_OPTIONS.map((tenure) => (
                <label key={tenure} className="flex items-center gap-2 text-sm font-normal">
                  <input
                    type="checkbox"
                    checked={form.tenureOptions.includes(tenure)}
                    onChange={() => toggleTenure(tenure)}
                    className="h-4 w-4 accent-[#526b45]"
                  />
                  {tenure} months
                </label>
              ))}
            </div>
          </fieldset>

          <label className="text-sm font-medium text-[#1f2328]" htmlFor="stock">
            Stock quantity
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
            <p className="text-sm font-medium text-[#1f2328]">
              Images (1 to 3)
            </p>
            <p className="mt-1 text-xs text-[#77776d]">
              The first image is the main product image.
            </p>
            <div>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={form.images.length >= MAX_IMAGES}
              className={`mt-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#c9c7bd] bg-[#f8f7f4] px-5 py-7 text-center transition-colors ${
                form.images.length >= MAX_IMAGES
                  ? "w-full cursor-not-allowed opacity-60"
                  : "w-full cursor-pointer hover:border-[#526b45] hover:bg-[#f3f4ef]"
              }`}
            >
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#526b45]">
                  <ImagePlus size={20} />
                </span>
                <span className="text-sm font-medium text-[#1f2328]">
                  Choose images from your device
                </span>
              <span className="mt-1 text-xs text-[#77776d]">
                JPG, PNG, or WebP · up to 2 MB each · max 3 images total
              </span>
            </button>
              <input
                ref={imageInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                multiple
                onChange={handleImageUpload}
                disabled={form.images.length >= MAX_IMAGES}
                className="sr-only"
              />
            </div>

            {form.images.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.images.map((image, index) => (
                  <div
                    key={image.key}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-[#e8e6e0] bg-[#f8f7f4]"
                  >
                    <img
                      src={image.preview}
                      alt={`Product image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] font-medium text-white">
                        Main image
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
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
            Status: {form.isActive ? "Available" : "Unavailable"}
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
            disabled={
              isSubmitting ||
              !categories.length ||
              !isEditing
            }
            className="rounded-lg bg-[#526b45] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#465b3b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Saving…"
              : isEditing
                ? "Save changes"
                : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
}
