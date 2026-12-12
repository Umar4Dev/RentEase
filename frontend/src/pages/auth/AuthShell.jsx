import { Link } from "react-router-dom";
import { BedDouble } from "lucide-react";

// Put the photo in frontend/public/images and set e.g. "/images/auth-bedroom.jpg"
const AUTH_IMAGE = null;
const AUTH_ALT = "Calm sunlit bedroom interior with warm wood bed";

const tabBase = "-mb-px border-b-2 pb-[14px] text-sm font-medium transition-colors";

/**
 * The frame shared by Login and Register:
 * tabs on top, your form in the middle, footer links at the bottom,
 * and the photo panel on the right (desktop only).
 */
export default function AuthShell({ mode, children }) {
  const isLogin = mode === "login";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="flex flex-col justify-between gap-12 rounded-xl border border-line bg-white p-6 lg:col-span-6 lg:min-h-[846px] lg:p-8">
        <div className="flex flex-col gap-6">
          {/* Tabs */}
          <div className="flex gap-6 border-b border-line">
            <Link
              to="/login"
              className={`${tabBase} ${
                isLogin ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className={`${tabBase} ${
                !isLogin ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              Create account
            </Link>
          </div>

          {children}
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-center border-t border-line pt-5 lg:justify-between lg:pt-4">
          {/* TODO: point to the vendor sign-up page when it exists */}
          <Link
            to="/register?role=vendor"
            className="text-xs leading-[18px] text-muted underline transition-colors hover:text-primary"
          >
            Become a vendor
          </Link>
          <span className="hidden text-xs leading-[18px] text-muted lg:block">
            Mumbai • Pune • Bengaluru
          </span>
        </div>
      </section>

      {/* Photo panel: desktop only */}
      <aside className="hidden overflow-hidden rounded-xl border border-line bg-white p-px lg:col-span-6 lg:block">
        {AUTH_IMAGE ? (
          <img src={AUTH_IMAGE} alt={AUTH_ALT} className="size-full min-h-[560px] rounded-[11px] object-cover" />
        ) : (
          <div
            role="img"
            aria-label={AUTH_ALT}
            className="flex size-full min-h-[560px] items-center justify-center bg-sage/40 text-primary/40"
          >
            <BedDouble size={64} strokeWidth={1} />
          </div>
        )}
      </aside>
    </div>
  );
}