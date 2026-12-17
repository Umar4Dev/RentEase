import { useMemo, useState } from "react";
import { X } from "lucide-react";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { categoriesApi } from "../../../api/modules/categories";

const starterCategories = [
  { name: "Bed", type: "furniture" },
  { name: "Sofa", type: "furniture" },
  { name: "Table", type: "furniture" },
  { name: "Fridge", type: "appliance" },
  { name: "Washing machine", type: "appliance" },
  { name: "TV", type: "appliance" },
];

const inputClassName =
  "h-10 w-full rounded-lg border border-[#e8e6e0] bg-white px-3 text-sm text-[#1f2328] outline-none focus:border-[#526b45] focus:ring-2 focus:ring-[#526b45]/15";

export default function ManageCategoriesModal({
  categories,
  onClose,
  onCategoriesUpdated,
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState("furniture");
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [editingName, setEditingName] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const missingStarterCategories = useMemo(() => {
    const existingNames = new Set(
      categories.map((item) => item.name.trim().toLowerCase()),
    );
    return starterCategories.filter(
      (item) => !existingNames.has(item.name.toLowerCase()),
    );
  }, [categories]);

  const refreshCategories = async () => {
    await onCategoriesUpdated();
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");

    if (!isActive) {
      setError(
        "The categories API cannot save an inactive status. This category was not created.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await categoriesApi.create({ name: name.trim(), type });
      setName("");
      await refreshCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create the category. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddStarterCategories = async () => {
    if (!missingStarterCategories.length || isSaving) return;

    setError("");
    setIsSaving(true);
    try {
      await categoriesApi.create(missingStarterCategories);
      await refreshCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to add the starter categories. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRename = async (categoryId) => {
    const nextName = editingName.trim();
    if (!nextName) {
      setError("Enter a category name.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      await categoriesApi.update(categoryId, { name: nextName });
      setEditingId("");
      setEditingName("");
      await refreshCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to rename the category. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisable = () => {
    setError(
      "The categories API has no active-status field. Disable was not saved; the DELETE endpoint is intentionally not used because it removes the category.",
    );
  };

  const columns = [
    {
      key: "type",
      header: "Group",
      width: "140px",
      render: (category) =>
        category.type === "appliance" ? "Appliances" : "Furniture",
    },
    {
      key: "name",
      header: "Category name",
      render: (category) =>
        editingId === category._id ? (
          <input
            aria-label={`Rename ${category.name}`}
            autoFocus
            value={editingName}
            onChange={(event) => setEditingName(event.target.value)}
            className="h-8 w-full min-w-36 rounded-md border border-[#e8e6e0] px-2 text-xs outline-none focus:border-[#526b45]"
          />
        ) : (
          category.name
        ),
    },
    {
      key: "status",
      header: "Status",
      width: "110px",
      render: (category) => (
        <AdminStatusBadge
          status={category.isActive === false ? "Inactive" : "Active"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "150px",
      headerClassName: "text-right",
      render: (category) =>
        editingId === category._id ? (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => handleRename(category._id)}
              disabled={isSaving}
              className="text-xs font-medium text-[#526b45] hover:underline disabled:opacity-50"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId("");
                setEditingName("");
                setError("");
              }}
              className="text-xs text-[#5b5f64] hover:underline"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingId(category._id);
                setEditingName(category.name);
                setError("");
              }}
              className="text-xs font-medium text-[#526b45] hover:underline"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDisable}
              className="text-xs font-medium text-[#8b2822] hover:underline"
            >
              Disable
            </button>
          </div>
        ),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-categories-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#e8e6e0] bg-white shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-[#e8e6e0] px-5 py-4">
          <div>
            <h2 id="manage-categories-title" className="text-lg font-semibold text-[#1f2328]">
              Manage categories
            </h2>
            <p className="mt-1 text-xs text-[#5b5f64]">
              Add or rename categories. Category status is not supported by the current API.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close category management"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#5b5f64] hover:bg-[#f0efec]"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-3 py-2 text-sm text-[#8b2822]"
            >
              {error}
            </p>
          )}

          <form
            onSubmit={handleCreate}
            className="grid gap-3 rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] p-4 sm:grid-cols-[1fr_1.4fr_auto]"
          >
            <label className="text-xs font-medium text-[#41443d]">
              Group
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className={`${inputClassName} mt-1.5`}
              >
                <option value="furniture">Furniture</option>
                <option value="appliance">Appliances</option>
              </select>
            </label>
            <label className="text-xs font-medium text-[#41443d]">
              Category name
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={`${inputClassName} mt-1.5`}
                placeholder="Enter a category name"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isSaving}
                className="h-10 w-full rounded-lg bg-[#526b45] px-4 text-sm font-medium text-white hover:bg-[#465b3b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Add category
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#41443d] sm:col-span-3">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => {
                  setIsActive(event.target.checked);
                  setError("");
                }}
                className="h-4 w-4 accent-[#526b45]"
              />
              Active
              <span className="text-[#77776d]">
                (status is not saved by the current API)
              </span>
            </label>
          </form>

          {missingStarterCategories.length > 0 && (
            <div className="flex flex-col gap-3 rounded-lg border border-[#e8e6e0] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-[#5b5f64]">
                Starter categories: Furniture — Bed, Sofa, Table; Appliances —
                Fridge, Washing machine, TV.
              </p>
              <button
                type="button"
                onClick={handleAddStarterCategories}
                disabled={isSaving}
                className="shrink-0 rounded-lg border border-[#e8e6e0] px-3 py-2 text-xs font-medium text-[#414b32] hover:bg-[#f8f7f4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add missing starter categories
              </button>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-[#e8e6e0] bg-white">
            <AdminTable
              columns={columns}
              data={categories}
              getRowKey={(category) => category._id}
              emptyMessage="No categories yet."
              pageSize={8}
            />
          </div>
          <p className="text-xs leading-5 text-[#77776d]">
            Status is shown as Active when the API omits it. Disable is a
            non-destructive placeholder: the API has no status update, and its
            delete endpoint permanently removes categories.
          </p>
        </div>
      </section>
    </div>
  );
}
