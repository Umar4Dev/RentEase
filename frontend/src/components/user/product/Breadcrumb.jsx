import { Link } from "react-router-dom";

export default function Breadcrumb({ product }) {
  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-xs leading-[18px] text-muted md:flex">
      <Link to="/shop" className="transition-colors hover:text-primary">Shop</Link>
      <span>/</span>
      <Link to="/shop" className="transition-colors hover:text-primary">{product.group}</Link>
      <span>/</span>
      <span className="text-ink">{product.name}</span>
    </nav>
  );
}
