import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Power, Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import { productsApi } from "../../api/modules/products";

function mapProduct(product) {
  return {
    ...product,
    id: product._id,
    category: product.category?.name ?? "",
  };
}

async function fetchProducts() {
  const [activeData, pausedData] = await Promise.all([
    productsApi.listMine({ status: "active" }),
    productsApi.listMine({ status: "archived" }),
  ]);
  return [...activeData.products, ...pausedData.products].map(mapProduct);
}

function getAvailability(product) {
  if (!product.isActive) return "Paused";
  return product.stock > 0 ? "Available" : "Out of stock";
}

export default function ProductAvailability() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingProductId, setSavingProductId] = useState("");

  const loadProducts = async () => {
    setProducts(await fetchProducts());
  };

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((loadedProducts) => {
        if (active) setProducts(loadedProducts);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load product availability.",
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

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) =>
      [product.name, product.category, product.city].some((value) => value.toLowerCase().includes(query))
    );
  }, [products, search]);

  const updateProduct = async (id, changes) => {
    setError("");
    setSavingProductId(id);
    try {
      await productsApi.updateAvailability(id, changes);
      await loadProducts();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update product availability.",
      );
    } finally {
      setSavingProductId("");
    }
  };

  const columns = [
    {
      key: "product",
      header: "Product",
      width: "235px",
      render: (product) => (
        <div className="flex items-center gap-2">
          {product.images[0]
            ? <img src={product.images[0]} alt="" className="h-8 w-8 shrink-0 rounded-md object-cover" />
            : <div className="h-8 w-8 shrink-0 rounded-md border border-[#e8e6e0]" />}
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="mt-0.5 text-[11px] text-[#6b6f65]">{product.category}</p>
          </div>
        </div>
      ),
    },
    { key: "city", header: "Service city", width: "140px" },
    {
      key: "stock",
      header: "Available units",
      width: "145px",
      render: (product) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateProduct(product.id, { stock: Math.max(0, product.stock - 1) })}
            disabled={product.stock <= 0 || savingProductId === product.id}
            aria-label={`Decrease ${product.name} stock`}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e8e6e0] disabled:opacity-40"
          >
            <Minus size={13} />
          </button>
          <span className="min-w-5 text-center font-medium">{product.stock}</span>
          <button
            type="button"
            onClick={() => updateProduct(product.id, { stock: product.stock + 1 })}
            disabled={savingProductId === product.id}
            aria-label={`Increase ${product.name} stock`}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e8e6e0]"
          >
            <Plus size={13} />
          </button>
        </div>
      ),
    },
    {
      key: "availability",
      header: "Availability",
      width: "140px",
      render: (product) => <AdminStatusBadge status={getAvailability(product)} />,
    },
    {
      key: "actions",
      header: "Listing",
      width: "80px",
      render: (product) => (
        <button
          type="button"
          onClick={() => updateProduct(product.id, { isActive: !product.isActive })}
          disabled={savingProductId === product.id}
          aria-label={`${product.isActive ? "Pause" : "Activate"} ${product.name} listing`}
          title={`${product.isActive ? "Pause" : "Activate"} listing`}
          className={`flex h-7 w-7 items-center justify-center rounded-md ${
            product.isActive
              ? "text-[#526b45] hover:bg-[#e7eadf]"
              : "text-[#77776d] hover:bg-[#f0efec]"
          }`}
        >
          <Power size={15} />
        </button>
      ),
    },
  ];

  const availableCount = products.filter((product) => getAvailability(product) === "Available").length;
  const outOfStockCount = products.filter((product) => getAvailability(product) === "Out of stock").length;
  const pausedCount = products.filter((product) => getAvailability(product) === "Paused").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Product availability"
        description="Review stock levels and listing availability across the inventory."
        count={`${products.length} products`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Available", value: availableCount },
          { label: "Out of stock", value: outOfStockCount },
          { label: "Paused listings", value: pausedCount },
        ].map((item) => (
          <article key={item.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{item.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{item.value}</p>
          </article>
        ))}
      </section>

      <label className="relative block rounded-xl border border-[#e8e6e0] bg-white p-3">
        <Search size={15} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#77776d]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products or cities"
          className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
        />
      </label>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredProducts}
          getRowKey={(product) => product.id}
          emptyMessage={isLoading ? "Loading products…" : "No products match this search."}
        />
      </div>
    </div>
  );
}
