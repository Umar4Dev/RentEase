import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, ChevronDown, Pencil, Trash2 } from "lucide-react";
import AdminTable from "../../../components/admin/AdminTable";
import { productsApi } from "../../../api/modules/products";
import { categoriesApi } from "../../../api/modules/categories";

function getStockStatus(stock, isActive = true) {
  if (!isActive) return { label: "Inactive", className: "bg-[#f0efec] text-[#5b5f64]" };
  if (stock === 0) return { label: "Out of stock", className: "bg-[#ffedea] text-[#690005]" };
  if (stock <= 3) return { label: "Low stock", className: "bg-[#e8e6e0] text-[#1f2328]" };
  return { label: "In stock", className: "bg-[#dcebdd] text-[#1f2328]" };
}

function mapProduct(product) {
  return {
    ...product,
    id: product._id,
    categoryId: product.category?._id ?? product.category,
    category: product.category?.name ?? "",
  };
}

function FilterSelect({ value, onChange, options, allLabel }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 appearance-none rounded-lg border border-[#e8e6e0] bg-white py-1.5 pl-2.5 pr-8 text-[12px] text-[#1f2328] focus:outline-none focus:ring-2 focus:ring-[#526b45]/30"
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

export default function ManageInventory({ basePath = "/admin/inventory", title = "Inventory" }) {
  const isVendor = basePath.startsWith("/vendor");
  const availabilityPath = isVendor ? "/vendor/availability" : "/admin/availability";
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingProductId, setSavingProductId] = useState("");

  const loadInventory = async () => {
    const [productData, categoryData] = await Promise.all([
      productsApi.listMine(),
      categoriesApi.list(),
    ]);
    setProducts(productData.products.map(mapProduct));
    setCategories(categoryData.categories);
  };

  useEffect(() => {
    let active = true;
    Promise.all([productsApi.listMine(), categoriesApi.list()])
      .then(([productData, categoryData]) => {
        if (active) {
          setProducts(productData.products.map(mapProduct));
          setCategories(categoryData.categories);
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

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const status = getStockStatus(p.stock, p.isActive).label;
      return (
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!category || p.categoryId === category) &&
        (!city || p.city === city) &&
        (!stockFilter || status === stockFilter)
      );
    });
  }, [products, search, category, city, stockFilter]);

  const handleDelete = async (id) => {
    setError("");
    setSavingProductId(id);
    try {
      await productsApi.archive(id);
      await loadInventory();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to archive this product.",
      );
    } finally {
      setSavingProductId("");
    }
  };

  const cityOptions = [...new Set(products.map((product) => product.city))];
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
          <span>{product.name}</span>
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
    { key: "city", header: "City", width: "130px" },
    {
      key: "rent",
      header: "Monthly rent",
      width: "140px",
      render: (product) => `₹${product.monthlyRent.toLocaleString("en-IN")}`,
    },
    {
      key: "deposit",
      header: "Deposit",
      width: "120px",
      render: (product) => `₹${product.securityDeposit.toLocaleString("en-IN")}`,
    },
    {
      key: "tenures",
      header: "Tenure options",
      width: "150px",
      cellClassName: "text-[#5b5f64]",
      render: (product) => `${product.tenureOptions.join(", ")} mo`,
    },
    { key: "stock", header: "Stock", width: "80px" },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (product) => {
        const status = getStockStatus(product.stock, product.isActive);
        return (
          <span className={`inline-flex rounded-full px-2 py-[1.5px] text-[11px] font-normal ${status.className}`}>
            {status.label}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      width: "76px",
      sticky: "right",
      headerClassName: "text-right",
      render: (product) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`${basePath}/${product.id}/edit`}
            state={{ product }}
            aria-label={`Edit ${product.name}`}
            title={`Edit ${product.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#526b45] hover:bg-[#e7eadf]"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            onClick={() => handleDelete(product.id)}
            disabled={savingProductId === product.id}
            aria-label={`Delete ${product.name}`}
            title={`Delete ${product.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#ba1a1a] hover:bg-[#ffedea]"
          >
            <Trash2 size={14} />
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
          ({products.length})
        </span>
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-[#e8e6e0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6b7280]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name..."
              className="h-9 w-52 rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-8 pr-2.5 text-[12px] text-[#1f2328] placeholder:text-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#526b45]/30"
            />
          </label>
          <FilterSelect value={category} onChange={setCategory} options={categories} allLabel="All categories" />
          <FilterSelect value={city} onChange={setCity} options={cityOptions} allLabel="All cities" />
          <FilterSelect value={stockFilter} onChange={setStockFilter} options={["In stock", "Low stock", "Out of stock", "Inactive"]} allLabel="All stock" />
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={availabilityPath}
            className="inline-flex items-center rounded-lg border border-[#e8e6e0] px-3 py-2 text-[12px] font-medium text-[#414b32] hover:bg-[#f8f7f4]"
          >
            Manage availability
          </Link>
          <Link
            to={`${basePath}/new`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#526b45] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#465b3b]"
          >
            <Plus size={16} />
            Add product
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filtered}
          getRowKey={(product) => product.id}
          emptyMessage={isLoading ? "Loading inventory…" : "No products match these filters."}
        />
      </div>
    </div>
  );
}
