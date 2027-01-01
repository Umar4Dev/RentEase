import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  ChevronDown,
  Pencil,
  Archive,
  RotateCcw,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminTable from "../../../components/admin/AdminTable";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import { productsApi } from "../../../api/modules/products";
import { categoriesApi } from "../../../api/modules/categories";
import ManageCategoriesModal from "./ManageCategoriesModal";

function mapProduct(product) {
  return {
    ...product,
    id: product._id,
    name: product.name ?? "",
    categoryId: product.category?._id ?? product.category,
    category: product.category?.name ?? "—",
    images: Array.isArray(product.images) ? product.images : [],
    tenureOptions: Array.isArray(product.tenureOptions)
      ? product.tenureOptions
      : [],
    stock: product.stock ?? null,
    isActive: typeof product.isActive === "boolean" ? product.isActive : null,
    monthlyRent: product.monthlyRent ?? null,
    securityDeposit: product.securityDeposit ?? null,
  };
}

function FilterSelect({ value, onChange, options, allLabel }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 appearance-none rounded-lg border border-line bg-white py-1.5 pl-2.5 pr-8 text-[12px] text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">{allLabel}</option>
        {options.map((option) => {
          const optionValue =
            typeof option === "string" ? option : option.id ?? option._id;
          const optionLabel = typeof option === "string" ? option : option.name;
          return (
            <option key={optionValue} value={optionValue}>{optionLabel}</option>
          );
        })}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5b5f64]" />
    </div>
  );
}

async function fetchInventory() {
  const [activeData, archivedData, categoryData] = await Promise.all([
    productsApi.listMine({ status: "active" }),
    productsApi.listMine({ status: "archived" }),
    categoriesApi.list(),
  ]);
  return {
    activeProducts: activeData.products.map(mapProduct),
    archivedProducts: archivedData.products.map(mapProduct),
    categories: categoryData.categories,
  };
}

export default function ManageInventory({ basePath = "/admin/inventory", title = "Inventory" }) {
  const [activeProducts, setActiveProducts] = useState([]);
  const [archivedProducts, setArchivedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingProductId, setSavingProductId] = useState("");
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const loadInventory = async () => {
    const inventory = await fetchInventory();
    setActiveProducts(inventory.activeProducts);
    setArchivedProducts(inventory.archivedProducts);
    setCategories(inventory.categories);
  };

  useEffect(() => {
    let active = true;
    fetchInventory()
      .then((inventory) => {
        if (active) {
          setActiveProducts(inventory.activeProducts);
          setArchivedProducts(inventory.archivedProducts);
          setCategories(inventory.categories);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load inventory. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const products = activeTab === "active" ? activeProducts : archivedProducts;
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const status =
        typeof p.isActive === "boolean"
          ? p.isActive
            ? "Available"
            : "Unavailable"
          : "";
      return (
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!category || p.categoryId === category) &&
        (!statusFilter || status === statusFilter)
      );
    });
  }, [products, search, category, statusFilter]);

  const runProductAction = async ({ action, product }) => {
    setError("");
    setNotice("");
    setSavingProductId(product.id);
    let actionFailed = false;
    try {
      if (action === "archive") {
        await productsApi.setActive(product.id, false);
        toast.success("Product archived");
      } else if (action === "restore") {
        await productsApi.setActive(product.id, true);
        toast.success("Product restored");
        setNotice("Product restored successfully.");
      } else {
        await productsApi.remove(product.id);
        toast.success("Product deleted");
      }
    } catch (requestError) {
      actionFailed = true;
      const errorMsg = requestError.response?.data?.message || `Unable to ${action} this product.`;
      toast.error(errorMsg);
      setError(errorMsg);
    }

    try {
      await loadInventory();
    } catch (requestError) {
      if (!actionFailed) {
        const errorMsg = requestError.response?.data?.message || "Unable to refresh inventory. Please try again.";
        toast.error(errorMsg);
        setError(errorMsg);
      }
    }

    setConfirmation(null);
    setSavingProductId("");
  };

  const requestProductAction = (action, product) => {
    if (action === "restore") {
      void runProductAction({ action, product });
      return;
    }
    setConfirmation({ action, product });
  };

  const columns = [
    {
      key: "name",
      header: "Product",
      width: "220px",
      render: (product) => (
        <div className="flex items-center gap-2">
          {product.images[0] ? (
            <img src={product.images[0]} alt="" className="h-8 w-8 shrink-0 rounded-md object-cover" />
          ) : (
            <div className="h-8 w-8 shrink-0 rounded-md border border-[#e8e6e0]" />
          )}
          <span>{product.name || "—"}</span>
          {activeTab === "archived" && (
            <span className="rounded-full bg-[#f0efec] px-2 py-0.5 text-[10px] font-medium text-[#5b5f64]">
              Archived
            </span>
          )}
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      width: "120px",
      cellClassName: "text-[#5b5f64]",
      render: (product) => product.category,
    },
    {
      key: "rent",
      header: "Monthly rent",
      width: "140px",
      render: (product) =>
        product.monthlyRent === null
          ? "—"
          : `₹${Number(product.monthlyRent).toLocaleString("en-IN")}`,
    },
    {
      key: "deposit",
      header: "Deposit",
      width: "120px",
      render: (product) =>
        product.securityDeposit === null
          ? "—"
          : `₹${Number(product.securityDeposit).toLocaleString("en-IN")}`,
    },
    {
      key: "tenures",
      header: "Tenure options",
      width: "150px",
      cellClassName: "text-[#5b5f64]",
      render: (product) =>
        product.tenureOptions.length
          ? `${product.tenureOptions.join(", ")} mo`
          : "—",
    },
    {
      key: "stock",
      header: "Stock",
      width: "80px",
      render: (product) => product.stock ?? "—",
    },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (product) =>
        typeof product.isActive === "boolean" ? (
          <AdminStatusBadge
            status={product.isActive ? "Available" : "Unavailable"}
          />
        ) : (
          "—"
        ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "230px",
      sticky: "right",
      headerClassName: "text-right",
      render: (product) => (
        <div className="flex items-center justify-end gap-1">
          {activeTab === "active" ? (
            <>
              <Link
                to={`${basePath}/${product.id}/edit`}
                state={{ product }}
                aria-label={`Edit ${product.name}`}
                title={`Edit ${product.name}`}
                className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-primary hover:bg-sage"
              >
                <Pencil size={13} />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => requestProductAction("archive", product)}
                disabled={savingProductId === product.id}
                aria-label={`Archive ${product.name}`}
                className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[#5b5f64] hover:bg-[#f0efec] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Archive size={13} />
                Archive
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => requestProductAction("restore", product)}
              disabled={savingProductId === product.id}
              aria-label={`Restore ${product.name}`}
              className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-primary hover:bg-sage disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={13} />
              Restore
            </button>
          )}
          <button
            type="button"
            onClick={() => requestProductAction("delete", product)}
            disabled={savingProductId === product.id}
            aria-label={`Delete ${product.name}`}
            className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[#8b2822] hover:bg-[#fff4f2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={13} />
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold text-[#1f2328]">{title}</h1>
        <span className="rounded-full bg-[#e7eadf] px-2.5 py-1 text-xs font-medium text-[#414b32]">
          ({activeProducts.length + archivedProducts.length})
        </span>
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-[#cbd8c2] bg-[#f3f7ef] px-4 py-3 text-sm text-[#414b32]">
          {notice}
        </p>
      )}
      <div role="tablist" aria-label="Inventory status" className="flex gap-2 border-b border-[#e8e6e0]">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "active"}
          onClick={() => setActiveTab("active")}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium ${activeTab === "active" ? "border-primary text-primary" : "border-transparent text-muted"}`}
        >
          Active
          <span className="rounded-full bg-[#e7eadf] px-2 py-0.5 text-xs">{activeProducts.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "archived"}
          onClick={() => setActiveTab("archived")}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium ${activeTab === "archived" ? "border-primary text-primary" : "border-transparent text-muted"}`}
        >
          Archived
          <span className="rounded-full bg-[#f0efec] px-2 py-0.5 text-xs">{archivedProducts.length}</span>
        </button>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-xl border border-[#e8e6e0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6b7280]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name..."
              className="h-9 w-52 rounded-lg border border-line bg-sage pl-8 pr-2.5 text-[12px] text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={categories}
            allLabel="All categories"
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={["Available", "Unavailable"]}
            allLabel="All statuses"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCategoriesOpen(true)}
            className="inline-flex items-center rounded-lg border border-[#e8e6e0] px-3 py-2 text-[12px] font-medium text-[#414b32] hover:bg-[#f8f7f4]"
          >
            Manage categories
          </button>
          <Link
            to={`${basePath}/new`}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[12px] font-medium text-white hover:bg-primary-hover"
          >
            <Plus size={16} />
            Add product
          </Link>
        </div>
      </div>

      {isCategoriesOpen && (
        <ManageCategoriesModal
          categories={categories}
          onClose={() => setIsCategoriesOpen(false)}
          onCategoriesUpdated={loadInventory}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filtered}
          getRowKey={(product) => product.id}
          emptyMessage={
            isLoading
              ? "Loading inventory…"
              : `No ${activeTab} products match these filters.`
          }
        />
      </div>
      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="product-action-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
          >
            <h2 id="product-action-title" className="text-base font-semibold text-[#1f2328]">
              {confirmation.action === "archive"
                ? "Archive this product? It will be hidden from Shop."
                : "Delete this product permanently? This cannot be undone."}
            </h2>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="rounded-lg border border-[#e8e6e0] px-3 py-2 text-sm text-[#414b32] hover:bg-[#f8f7f4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void runProductAction(confirmation)}
                disabled={savingProductId === confirmation.product.id}
                className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {confirmation.action === "archive" ? "Archive" : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
