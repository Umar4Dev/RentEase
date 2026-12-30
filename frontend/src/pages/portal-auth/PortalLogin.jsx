import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck, Users, Package, TrendingUp, Settings, BarChart3, MapPin } from "lucide-react";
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
    <main className="h-[100dvh] overflow-hidden bg-canvas">
      <div className="grid h-full lg:grid-cols-2">
        {/* Left Side - Login Form */}
        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-8 inline-flex items-center gap-2.5 text-sm font-semibold">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <Icon size={20} />
              </span>
              <span className="text-ink">RentEase <span className="font-normal text-muted">Admin</span></span>
            </Link>

            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
                Admin Login
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Access your dashboard to manage users, inventory, rentals, and more.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="text-sm font-medium text-ink">
                Email address
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@rentease.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <label htmlFor="admin-login-password" className="text-sm font-medium text-ink">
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
                    className="h-11 w-full rounded-lg border border-line bg-white px-3 pr-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible((visible) => !visible)}
                    aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                    aria-pressed={isPasswordVisible}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-primary"
                  >
                    {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-6 border-t border-line pt-4 text-center">
              <Link to="/" className="text-sm text-muted hover:text-primary hover:underline">
                ← Back to customer portal
              </Link>
            </div>
          </div>
        </section>

        {/* Right Side - Textured Background with Icons */}
        <aside className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:items-center lg:justify-center">
          {/* Texture Pattern (like category section) */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Content */}
          <div className="relative z-10 max-w-lg px-10 text-white">
            <h2 className="mb-3 text-3xl font-semibold leading-tight sm:text-4xl">
              Welcome to RentEase Admin
            </h2>
            <p className="mb-10 text-sm leading-relaxed text-white/80">
              Powerful tools to manage your furniture and appliance rental platform. Control everything from one place.
            </p>

            {/* Feature Grid with Icons */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <Users size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Manage Users</h3>
                  <p className="mt-1 text-xs text-white/70">Control customers, vendors & admins</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <Package size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Inventory</h3>
                  <p className="mt-1 text-xs text-white/70">Add & track furniture & appliances</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Rentals</h3>
                  <p className="mt-1 text-xs text-white/70">Monitor active & past rentals</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Reports</h3>
                  <p className="mt-1 text-xs text-white/70">View analytics & insights</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Service Areas</h3>
                  <p className="mt-1 text-xs text-white/70">Manage delivery zones</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-white/10 p-4 backdrop-blur-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <Settings size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Settings</h3>
                  <p className="mt-1 text-xs text-white/70">Configure platform settings</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-white/60">
            RentEase Admin Portal • 2024
          </div>
        </aside>
      </div>
    </main>
  );
}
