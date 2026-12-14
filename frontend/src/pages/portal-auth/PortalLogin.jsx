import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Store } from "lucide-react";
import { usePortalAuth } from "../../context/PortalAuthContext";

const portalContent = {
  admin: {
    label: "Admin",
    title: "Manage RentEase",
    description: "Manage users, inventory, rentals, claims, service areas, and reports.",
    icon: ShieldCheck,
    alternate: "Vendor sign in",
    alternatePath: "/vendor/login",
  },
  vendor: {
    label: "Vendor",
    title: "Manage your business",
    description: "Manage products, pricing, availability, delivery schedules, and returns.",
    icon: Store,
    alternate: "Admin sign in",
    alternatePath: "/admin/login",
  },
};

export default function PortalLogin({ role }) {
  const content = portalContent[role];
  const Icon = content.icon;
  const { loginPortal, isMockState } = usePortalAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await loginPortal(role, email, password);
      const requestedPath = location.state?.from?.pathname;
      const portalPath = `/${role}`;
      const destination = requestedPath?.startsWith(`${portalPath}/`)
        ? requestedPath
        : portalPath;
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="h-[100dvh] overflow-hidden bg-[#f6f5f1] p-2 font-sans text-[#1f2328] sm:p-3 lg:p-5">
      <div className="mx-auto h-full w-full max-w-[1560px] overflow-hidden rounded-xl border border-[#e8e6e0] bg-white shadow-[0_24px_70px_-45px_rgba(31,35,40,0.35)] sm:rounded-2xl lg:rounded-[28px]">
        <div className="grid h-full min-h-0 lg:grid-cols-[minmax(420px,0.88fr)_1.12fr]">
          <section className="flex min-h-0 items-center justify-center px-6 py-5 sm:px-10 lg:px-14">
            <div className="w-full max-w-md">
              <Link to="/" className="mb-7 inline-flex items-center gap-2.5 text-sm font-semibold sm:mb-9">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#526b45] text-white">
                  <Icon size={20} />
                </span>
                <span>RentEase <span className="font-normal text-[#77776d]">{content.label} portal</span></span>
              </Link>

              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#526b45]">
                {content.label} access
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-[34px]">
                {content.title}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#6b6f65]">
                {content.description}
              </p>

              {isMockState && (
              <p className="mt-4 rounded-lg border border-[#d9e3d2] bg-[#f3f7f0] px-3 py-2 text-xs leading-5 text-[#465b3b]">
                Demo mode is on. Use {role === "admin" ? "admin@gmail.com" : "vendor@gmail.com"} with password 12345.
              </p>
              )}

              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3.5 sm:mt-8 sm:gap-4">
                <label className="text-xs font-medium text-[#41443d]">
                  Email address
                  <input
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#e8e6e0] px-3 text-sm outline-none transition focus:border-[#526b45] focus:ring-2 focus:ring-[#526b45]/15"
                  />
                </label>

                <label className="text-xs font-medium text-[#41443d]">
                  Password
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#e8e6e0] px-3 text-sm outline-none transition focus:border-[#526b45] focus:ring-2 focus:ring-[#526b45]/15"
                  />
                </label>

                {error && (
                  <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-3 py-2 text-sm text-[#8b2822]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#526b45] px-4 text-sm font-medium text-white transition hover:bg-[#465b3b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Sign in to {content.label}
                  <ArrowRight size={16} />
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={content.alternatePath}
                  className="text-xs font-medium text-[#526b45] hover:underline"
                >
                  {content.alternate}
                </Link>
                <Link to="/" className="text-xs text-[#77776d] hover:underline">
                  Customer portal
                </Link>
              </div>
            </div>
          </section>

          <aside
            className="relative hidden min-h-0 overflow-hidden bg-[#24382d] lg:block"
            aria-label={`${content.label} portal background`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 75% 22%, rgba(201, 211, 176, 0.28), transparent 28%), radial-gradient(circle at 18% 82%, rgba(169, 185, 143, 0.2), transparent 30%), linear-gradient(135deg, #263a30 0%, #526b45 52%, #8a9873 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.13]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "52px 52px",
              }}
            />
            <div aria-hidden="true" className="absolute -right-36 -top-40 h-[560px] w-[560px] rounded-full border border-white/15" />
            <div aria-hidden="true" className="absolute -right-16 -top-20 h-[400px] w-[400px] rounded-full border border-white/15" />
            <div aria-hidden="true" className="absolute -bottom-48 -left-24 h-[520px] w-[520px] rounded-full border border-white/10" />

            <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-white/75">
                <span className="h-px w-8 bg-white/60" />
                RentEase operations
              </div>
              <div className="max-w-lg">
                <p className="text-sm font-medium text-white/75">A clearer way to manage every rental</p>
                <h2 className="mt-3 text-4xl font-semibold leading-tight xl:text-5xl">
                  {role === "admin" ? "The whole operation, in one view." : "Your inventory. Your workflow."}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
                  {role === "admin"
                    ? "Keep users, products, service areas, orders, and claims moving together."
                    : "Keep products, availability, deliveries, and returns organized in one place."}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/20 pt-4 text-[11px] text-white/65">
                <span>Admin & vendor workspace</span>
                <span>RentEase · 2026</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
