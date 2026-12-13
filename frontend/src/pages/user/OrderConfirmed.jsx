import { Link } from "react-router-dom";
import { CheckCircle, Package, ArrowRight } from "lucide-react";

export default function OrderConfirmed() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-xl border border-line bg-white p-8 text-center">
        {/* Success Icon */}
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle size={48} className="text-green-600" />
        </div>

        {/* Title */}
        <h1 className="mb-3 text-3xl font-bold text-ink">Order Confirmed!</h1>
        <p className="mb-2 text-lg text-muted">
          Thank you for your rental order
        </p>
        <p className="text-sm text-muted">
          Order ID: <span className="font-medium text-ink">#RNT-{Math.floor(Math.random() * 100000)}</span>
        </p>

        {/* Details */}
        <div className="my-8 space-y-3 rounded-lg border border-line bg-sage/5 p-6 text-left">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Order Status</span>
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
              Confirmed
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Delivery Status</span>
            <span className="text-sm font-medium text-ink">Processing</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Expected Delivery</span>
            <span className="text-sm font-medium text-ink">2-3 Business Days</span>
          </div>
        </div>

        {/* Info */}
        <div className="mb-8 rounded-lg border border-line bg-blue-50 p-4 text-sm text-blue-900">
          <p className="font-medium">What happens next?</p>
          <ul className="mt-2 space-y-1 text-left">
            <li>• You'll receive a confirmation email shortly</li>
            <li>• Our team will prepare your items for delivery</li>
            <li>• You'll be notified when items are out for delivery</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/my-rentals"
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover"
          >
            <Package size={18} />
            View My Rentals
            <ArrowRight size={18} />
          </Link>
          <Link
            to="/shop"
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-line px-6 py-3 font-semibold text-ink transition-all hover:border-primary hover:text-primary"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
