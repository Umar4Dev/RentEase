
import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  X,
  House,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

const inputStyle =
  "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted/60 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/10";

const buttonStyle =
  "w-full rounded-lg bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60";

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = "login",
}) {
  const [mode, setMode] = useState(initialMode);
  const [loginMessage, setLoginMessage] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;

    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyPadding = body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    setMode(initialMode);
    setLoginMessage("");

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.paddingRight = previousBodyPadding;

      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, initialMode, onClose]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setLoginMessage("");
  };

  const handleRegistrationSuccess = () => {
    setMode("login");
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-black/45 p-3 backdrop-blur-[3px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="
          relative w-full max-w-[430px]
          max-h-[calc(100dvh-24px)]
          overflow-y-auto
          rounded-2xl border border-line
          bg-white px-5 py-6 shadow-2xl
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
          sm:max-h-[calc(100dvh-40px)]
          sm:px-8 sm:py-7
        "
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X size={19} />
        </button>

        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <House size={21} strokeWidth={2} />
          </div>

          <span className="text-lg font-bold tracking-tight text-ink">
            RentEase
          </span>
        </div>

        {mode === "login" && (
          <LoginForm
            onSwitch={() => switchMode("register")}
            onForgotPassword={() => switchMode("forgot")}
            onClose={onClose}
            onLoginSuccess={onLoginSuccess}
            successMessage={loginMessage}
            onClearSuccess={() => setLoginMessage("")}
          />
        )}

        {mode === "register" && (
          <RegisterForm
            onSwitch={() => switchMode("login")}
            onRegistered={handleRegistrationSuccess}
          />
        )}

        {mode === "forgot" && (
          <ForgotPasswordForm
            onSwitch={() => switchMode("login")}
          />
        )}

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-line pt-4 text-xs text-muted">
          <LockKeyhole size={13} />
          <span>Your account details are kept secure.</span>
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
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    onClearSuccess();
    setIsSubmitting(true);

    try {
      await login(email, password, "user");
      toast.success("Welcome back!");
      onLoginSuccess?.();
      onClose();
    } catch (loginError) {
      const message =
        loginError.response?.data?.message ||
        loginError.message ||
        "";

      if (message === "This account is suspended") {
        setError("Your account has been suspended.");
      } else if (
        message === "This account is not a customer account"
      ) {
        setError("Please use the admin login.");
      } else if (message === "Invalid email or password") {
        setError("Incorrect email or password.");
      } else {
        setError(message || "Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Welcome to RentEase
        </p>

        <h2
          id="auth-title"
          className="text-2xl font-semibold tracking-tight text-ink"
        >
          Welcome back
        </h2>

        <p className="mt-2 text-sm text-muted">
          Sign in to manage your rentals and account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-xs font-semibold text-ink"
          >
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            required
            autoFocus
            autoComplete="username"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-ink"
            >
              Password
            </label>

            <button
              type="button"
              onClick={onForgotPassword}
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputStyle} pr-11`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-primary"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && <Message type="error">{error}</Message>}

        <button
          type="submit"
          disabled={isSubmitting}
          className={buttonStyle}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Don't have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary hover:underline"
        >
          Create account
        </button>
      </p>
    </div>
  );
}

function RegisterForm({ onSwitch, onRegistered }) {
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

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

      toast.success("Account created successfully! Please sign in.");
      onRegistered();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Get started
        </p>

        <h2
          id="auth-title"
          className="text-2xl font-semibold tracking-tight text-ink"
        >
          Create your account
        </h2>

        <p className="mt-2 text-sm text-muted">
          Sign up to start renting with RentEase.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Full name
          </label>

          <input
            id="register-name"
            type="text"
            required
            autoFocus
            autoComplete="name"
            placeholder="Enter your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Email address
          </label>

          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label
            htmlFor="register-phone"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Phone number
          </label>

          <input
            id="register-phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputStyle} pr-11`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-primary"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && <Message type="error">{error}</Message>}

        <button
          type="submit"
          disabled={isSubmitting}
          className={buttonStyle}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </button>
      </p>
    </div>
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
      toast.success(response.message || "Password reset link sent to your email");
      setMessage(response.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to request a password reset. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onSwitch}
        className="mb-5 flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} />
        Back to sign in
      </button>

      <div className="mb-6">
        <h2
          id="auth-title"
          className="text-2xl font-semibold tracking-tight text-ink"
        >
          Reset password
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          Enter your registered email address to request a password reset.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-email"
            className="mb-2 block text-xs font-semibold text-ink"
          >
            Email address
          </label>

          <input
            id="reset-email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputStyle}
          />
        </div>

        {error && <Message type="error">{error}</Message>}
        {message && <Message type="success">{message}</Message>}

        <button
          type="submit"
          disabled={isSubmitting}
          className={buttonStyle}
        >
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </div>
  );
}

function Message({ children, type }) {
  const isError = type === "error";

  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-lg px-3 py-2.5 text-xs ${isError
          ? "bg-red-50 text-red-700"
          : "bg-primary/10 text-primary"
        }`}
    >
      {children}
    </p>
  );
}
