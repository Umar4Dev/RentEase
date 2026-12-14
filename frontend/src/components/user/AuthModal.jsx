import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AuthModal({ isOpen, onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [isTransitioning, setIsTransitioning] = useState(false);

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
    setIsTransitioning(true);
    setTimeout(() => {
      setMode(newMode);
      setIsTransitioning(false);
    }, 200);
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
                {mode === "login" ? <LoginForm onSwitch={() => switchMode("register")} onClose={onClose} /> : <RegisterForm onSwitch={() => switchMode("login")} />}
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

function LoginForm({ onSwitch, onClose }) {
  const { login, resendVerification } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [canResendVerification, setCanResendVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setVerificationMessage("");
    setCanResendVerification(false);
    setIsSubmitting(true);

    try {
      await login(email, password);
      onClose();
    } catch (loginError) {
      setCanResendVerification(
        loginError.response?.data?.code === "EMAIL_NOT_VERIFIED",
      );
      setError(
        loginError.response?.data?.message ||
          loginError.message ||
          "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setVerificationMessage("");
    try {
      const response = await resendVerification(email);
      setVerificationMessage(response.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to resend the verification email. Please try again.",
      );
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
      {canResendVerification && (
        <button
          type="button"
          onClick={handleResendVerification}
          className="text-left text-xs font-semibold text-primary hover:underline"
        >
          Resend verification email
        </button>
      )}
      {verificationMessage && (
        <p role="status" className="text-xs text-primary">
          {verificationMessage}
        </p>
      )}

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" className="size-4 rounded border-line text-primary focus:ring-primary/20" />
          <span className="text-muted">Remember me</span>
        </label>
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
          Want to sell or rent out products?{" "}
          <Link to="/vendor/apply" className="font-semibold text-primary hover:underline">
            Become a vendor
          </Link>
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

function RegisterForm({ onSwitch }) {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);
    try {
      await register({
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email,
        phone,
        password,
      });
      setIsRegistered(true);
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

  if (isRegistered) {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-3xl font-bold text-ink">Check your email</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your account was created. Follow the verification link sent to{" "}
            <span className="font-medium text-ink">{email}</span> before signing in.
          </p>
        </div>
        <button
          type="button"
          onClick={onSwitch}
          className="w-full rounded-lg bg-primary py-2.5 font-semibold text-white transition-all hover:bg-primary-hover"
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="mb-4">
        <h3 className="text-3xl font-bold text-ink">Register</h3>
        <p className="mt-2 text-sm text-muted">Create your account to get started</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">First Name</label>
          <input
            type="text"
            required
            placeholder="John"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Last Name</label>
          <input
            type="text"
            required
            placeholder="Doe"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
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
