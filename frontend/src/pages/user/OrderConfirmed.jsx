import { Link, useLocation } from "react-router-dom";
import { CheckCircle, Package, ArrowRight } from "lucide-react";

export default function OrderConfirmed() {
  const { state } = useLocation();
  const rental = state?.rental;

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
          Your rental request has been submitted
        </p>
        <p className="text-sm text-muted">
          Rental ID: <span className="font-medium text-ink">{rental?._id || "Available in My Rentals"}</span>
        </p>
        <p role="note" className="mt-3 text-sm text-amber-800">
          No payment was collected. Online and recurring monthly payments are
          not enabled yet.
        </p>

        {/* Details */}
        <div className="my-8 space-y-3 rounded-lg border border-line bg-sage/5 p-6 text-left">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Order Status</span>
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
              {rental?.status || "Pending"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Delivery Status</span>
            <span className="text-sm font-medium text-ink">Processing</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Expected Delivery</span>
            <span className="text-sm font-medium text-ink">
              {rental?.deliveryDate
                ? new Date(rental.deliveryDate).toLocaleDateString("en-IN")
                : "See My Rentals"}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="mb-8 rounded-lg border border-line bg-blue-50 p-4 text-sm text-blue-900">
          <p className="font-medium">What happens next?</p>
          <ul className="mt-2 space-y-1 text-left">
            <li>• Your rental is now visible in My Rentals</li>
            <li>• An admin can review and activate the pending rental</li>
            <li>• Delivery details are available with the rental record</li>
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
