import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { usePortalAuth } from "../../context/PortalAuthContext";

const adminContent = {
  label: "Admin",
  title: "Manage RentEase",
  description: "Manage users, inventory, rentals, claims, service areas, and reports.",
  icon: ShieldCheck,
};

export default function PortalLogin() {
  const content = adminContent;
  const Icon = content.icon;
  const { loginPortal } = usePortalAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await loginPortal(email, password);
      navigate("/admin/dashboard", { replace: true });
    } catch (loginError) {
      const message =
        loginError.response?.data?.message || loginError.message || "";
      if (message === "This account is suspended") {
        setError("Account suspended");
      } else if (message === "This account does not have admin access") {
        setError("You are not authorized");
      } else if (message === "Invalid email or password") {
        setError("Wrong email or password");
      } else {
        setError(message || "Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="h-[100dvh] overflow-hidden bg-canvas p-2 font-sans text-ink sm:p-3 lg:p-5">
      <div className="mx-auto h-full w-full max-w-[1560px] overflow-hidden rounded-xl border border-line bg-white shadow-[0_24px_70px_-45px_rgba(44,24,16,0.35)] sm:rounded-2xl lg:rounded-[28px]">
        <div className="grid h-full min-h-0 lg:grid-cols-[minmax(420px,0.88fr)_1.12fr]">
          <section className="flex min-h-0 items-center justify-center px-6 py-5 sm:px-10 lg:px-14">
            <div className="w-full max-w-md">
              <Link to="/" className="mb-7 inline-flex items-center gap-2.5 text-sm font-semibold sm:mb-9">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                  <Icon size={20} />
                </span>
                <span>RentEase <span className="font-normal text-muted">{content.label} portal</span></span>
              </Link>

              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {content.label} access
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-[34px]">
                {content.title}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                {content.description}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3.5 sm:mt-8 sm:gap-4">
                <label className="text-xs font-medium text-ink">
                  Email address
                  <input
                    id="admin-login-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>

                <label htmlFor="admin-login-password" className="text-xs font-medium text-ink">
                  Password
                  <div className="relative mt-1.5">
                    <input
                      id="admin-login-password"
                      type={isPasswordVisible ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="h-11 w-full rounded-lg border border-line px-3 pr-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                    <button
                      type="button"
                      onClick={() => setIsPasswordVisible((visible) => !visible)}
                      aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                      aria-pressed={isPasswordVisible}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-primary"
                    >
                      {isPasswordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </label>

                {error && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Signing in..." : "Login"}
                  <ArrowRight size={16} />
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                <Link to="/" className="text-xs text-muted hover:text-primary hover:underline">
                  Customer portal
                </Link>
              </div>
            </div>
          </section>

          <aside
            className="relative hidden min-h-0 overflow-hidden bg-gradient-to-br from-primary via-primary-hover to-accent lg:block"
            aria-label={`${content.label} portal background`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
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
                <p className="text-sm font-medium text-white/80">Admin Dashboard</p>
                <h2 className="mt-3 font-display text-4xl font-semibold leading-tight xl:text-5xl">
                  Manage rentals with ease.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
                  Control users, inventory, rentals, and service areas from one unified dashboard.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/20 pt-4 text-[11px] text-white/65">
                <span>Admin workspace</span>
                <span>RentEase · 2024</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
