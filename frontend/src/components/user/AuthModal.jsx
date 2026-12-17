import { useState, useEffect } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = "login",
}) {
  const [mode, setMode] = useState(initialMode);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");

  useEffect(() => {
    // Prevent body scroll when modal is open
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const switchMode = (newMode) => {
    if (mode === newMode) return;
    if (newMode !== "login") setLoginMessage("");
    setIsTransitioning(true);
    setTimeout(() => {
      setMode(newMode);
      setIsTransitioning(false);
    }, 200);
  };

  const handleRegistrationSuccess = () => {
    setLoginMessage("Registration successful!");
    switchMode("login");
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div 
        className="relative my-8 flex h-auto max-h-[90vh] w-full max-w-[950px] overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full bg-black/10 text-ink backdrop-blur-sm transition-all hover:bg-black/20 hover:rotate-90"
        >
          <X size={20} />
        </button>

        {/* Left Side - Form with Slide Animation */}
        <div className="flex w-full flex-col md:w-[45%]">
          {/* Form Container with Slide Animation */}
          <div className="flex flex-1 items-center justify-center p-6 lg:p-10">
            <div className="w-full max-w-sm">
              <div
                className={`transition-all duration-200 ${
                  isTransitioning
                    ? "translate-x-8 opacity-0"
                    : "translate-x-0 opacity-100"
                }`}
              >
                {mode === "login" ? (
                  <LoginForm
                    onSwitch={() => switchMode("register")}
                    onForgotPassword={() => switchMode("forgot")}
                    onClose={onClose}
                    onLoginSuccess={onLoginSuccess}
                    successMessage={loginMessage}
                    onClearSuccess={() => setLoginMessage("")}
                  />
                ) : mode === "register" ? (
                  <RegisterForm
                    onSwitch={() => switchMode("login")}
                    onRegistered={handleRegistrationSuccess}
                  />
                ) : (
                  <ForgotPasswordForm
                    onSwitch={() => switchMode("login")}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Image with Overlay */}
        <div 
          className="hidden w-[55%] bg-cover bg-center md:block relative"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=1200&q=80')`,
          }}
        >
          {/* Dark overlay for better text contrast */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-primary/70" />
          
          {/* Content */}
          <div className="relative flex h-full flex-col items-center justify-center p-12 text-white">
            <div className="text-center">
              <div className="mb-6 inline-flex size-24 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <span className="text-5xl font-bold">R</span>
              </div>
              <h2 className="mb-4 font-display text-4xl font-bold">
                Welcome to RentEase
              </h2>
              <p className="mb-8 text-lg text-white/90">
                Your trusted partner for furniture & appliance rentals
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-white/90">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white/20">
                    <span className="text-lg">✓</span>
                  </div>
                  <span>Flexible rental periods (3-12 months)</span>
                </div>
                <div className="flex items-center gap-3 text-white/90">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white/20">
                    <span className="text-lg">✓</span>
                  </div>
                  <span>100% refundable deposits</span>
                </div>
                <div className="flex items-center gap-3 text-white/90">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white/20">
                    <span className="text-lg">✓</span>
                  </div>
                  <span>Free maintenance & support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginForm({
  onSwitch,
  onForgotPassword,
  onClose,
  onLoginSuccess,
  successMessage,
  onClearSuccess,
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    onClearSuccess();
    setIsSubmitting(true);

    try {
      await login(email, password, "user");
      onLoginSuccess?.();
      onClose();
    } catch (loginError) {
      const message =
        loginError.response?.data?.message || loginError.message || "";
      if (message === "This account is suspended") {
        setError("Account suspended");
      } else if (message === "This account is not a customer account") {
        setError("Please use the admin login");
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-6">
        <h3 className="text-3xl font-bold text-ink">Login</h3>
        <p className="mt-2 text-sm text-muted">Welcome back! Please enter your details</p>
      </div>

      <div>
        <label htmlFor="customer-login-email" className="mb-1.5 block text-xs font-medium text-ink">Email Address</label>
        <input
          id="customer-login-email"
          type="email"
          required
          placeholder="your@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2.5 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label htmlFor="customer-login-password" className="mb-1.5 block text-xs font-medium text-ink">Password</label>
        <div className="relative">
          <input
            id="customer-login-password"
            type={isPasswordVisible ? "text" : "password"}
            required
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2.5 pr-10 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
          >
            {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      {successMessage && (
        <p role="status" className="text-sm text-primary">
          {successMessage}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-xs font-medium text-primary hover:underline"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-primary py-2.5 font-semibold text-white transition-all hover:bg-primary-hover"
      >
        {isSubmitting ? "Signing in..." : "Login"}
      </button>

      <div className="space-y-3 border-t border-line pt-4">
        <p className="text-center text-xs text-muted">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="font-semibold text-primary hover:underline"
          >
            Create account
          </button>
        </p>
        <p className="text-center text-xs text-muted">
          By continuing, you agree to our{" "}
          <a href="#" className="text-primary hover:underline">Terms</a> &{" "}
          <a href="#" className="text-primary hover:underline">Privacy Policy</a>
        </p>
      </div>
    </form>
  );
}

function RegisterForm({ onSwitch, onRegistered }) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email,
        phone,
        password,
      });
      onRegistered();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="mb-4">
        <h3 className="text-3xl font-bold text-ink">Register</h3>
        <p className="mt-2 text-sm text-muted">Create your account to get started</p>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-ink">Name</label>
        <input
          type="text"
          required
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-ink">Email Address</label>
        <input
          type="email"
          required
          placeholder="your@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-ink">Phone Number</label>
        <input
          type="tel"
          required
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-ink">Password</label>
        <input
          type="password"
          required
          minLength={6}
          placeholder="••••••••"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-primary py-2.5 font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating account..." : "Create Account"}
      </button>

      <div className="space-y-2 border-t border-line pt-3">
        <p className="text-center text-xs text-muted">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="font-semibold text-primary hover:underline"
          >
            Login here
          </button>
        </p>
        <p className="text-center text-xs text-muted">
          By registering, you agree to our{" "}
          <a href="#" className="text-primary hover:underline">Terms</a> &{" "}
          <a href="#" className="text-primary hover:underline">Privacy Policy</a>
        </p>
      </div>
    </form>
  );
}

function ForgotPasswordForm({ onSwitch }) {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setMessage("");
    setIsSubmitting(true);
    try {
      const response = await requestPasswordReset(email);
      setMessage(response.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to request a password reset. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-6">
        <h3 className="text-3xl font-bold text-ink">Reset password</h3>
        <p className="mt-2 text-sm text-muted">
          Enter your email to request a password reset link.
        </p>
      </div>
      <div>
        <label htmlFor="customer-reset-email" className="mb-1.5 block text-xs font-medium text-ink">
          Email Address
        </label>
        <input
          id="customer-reset-email"
          type="email"
          required
          autoComplete="email"
          placeholder="your@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-line px-3 py-2.5 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-primary">{message}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-primary py-2.5 font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending..." : "Send reset link"}
      </button>
      <button
        type="button"
        onClick={onSwitch}
        className="w-full text-center text-xs font-semibold text-primary hover:underline"
      >
        Back to Login
      </button>
    </form>
  );
}
