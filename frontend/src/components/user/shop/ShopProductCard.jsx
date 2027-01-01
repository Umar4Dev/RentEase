import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { formatINR } from "../../../data/products";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";
import { requestLogin } from "../../../utils/authPrompt";

export default function ShopProductCard({ product }) {
  const { items, addItem, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const id = product.id ?? product._id;
  const image = product.image ?? product.images?.[0];
  const rent = product.price ?? product.monthlyRent;
  const deposit = product.deposit ?? product.securityDeposit;
  const tenures = product.tenureOptions ?? [];
  const inStock = product.inStock ?? product.stock > 0;

  const cartItem = items.find((item) => item.product === id);
  const needsChoice = tenures.length > 1 && !cartItem;

  const handleClick = () => {
    if (cartItem) {
      removeItem(id, cartItem.tenureMonths);
      toast.success("Removed from cart");
      return;
    }

    const addProduct = () => {
      addItem({
        product: id,
        name: product.name,
        city: product.city,
        image,
        monthlyRent: rent,
        securityDeposit: deposit,
        tenureMonths: tenures[0],
        quantity: 1,
      });
      toast.success("Added to cart");
    };

    if (!user) {
      requestLogin(() => {
        addProduct();
        navigate("/cart");
      });
      return;
    }

    addProduct();
  };

  let label = "Add to cart";
  if (cartItem) label = "Remove from cart";
  else if (!inStock) label = "Out of stock";
  else if (!tenures.length) label = "Unavailable";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white p-2 shadow-[0_4px_20px_rgba(0,40,36,0.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,40,36,0.22)] motion-reduce:transform-none">
      <Link
        to={`/product/${id}`}
        className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-sage"
      >
        {image && (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {!inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-semibold text-white">
            Out of stock
          </span>
        )}
        {tenures.length > 0 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-primary shadow">
            {tenures.join(" · ")} months
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-2.5">
        <Link to={`/product/${id}`}>
          <h3
            title={product.name}
            className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-ink group-hover:text-primary"
          >
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-muted">
          {product.description}
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold text-primary">
            {formatINR(rent)}
            <span className="text-[11px] font-normal text-muted">/mo</span>
          </p>
          {deposit != null && (
            <p className="text-[11px] text-muted">Deposit {formatINR(deposit)}</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={!cartItem && (!inStock || !tenures.length)}
          className="mt-2.5 w-full rounded-xl bg-primary py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {label}
        </button>
      </div>
    </article>
  );
}