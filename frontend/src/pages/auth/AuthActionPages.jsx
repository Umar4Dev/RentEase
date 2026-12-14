import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pageClass =
  "mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-5 py-12";
const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();
  const verificationStarted = useRef(false);
  const [message, setMessage] = useState(() =>
    searchParams.get("token") ? "Verifying your email..." : "",
  );
  const [error, setError] = useState(() =>
    searchParams.get("token") ? "" : "The verification link is missing its token.",
  );

  useEffect(() => {
    let active = true;
    const token = searchParams.get("token");
    if (!token) return undefined;
    if (verificationStarted.current) return undefined;
    verificationStarted.current = true;

    verifyEmail(token)
      .then((response) => {
        if (active) setMessage(response.message);
      })
      .catch((requestError) => {
        if (active) {
          setMessage("");
          setError(
            requestError.response?.data?.message ||
              "Unable to verify this email. Request a new verification link and try again.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [searchParams, verifyEmail]);

  return (
    <main className={pageClass}>
      <section className="rounded-2xl border border-line bg-surface p-7 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">Email verification</h1>
        {message && <p role="status" className="mt-3 text-sm text-muted">{message}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <Link to="/" className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline">
          Return to RentEase
        </Link>
      </section>
    </main>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const { resetPassword } = useAuth();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token || isSubmitting) return;

    setError("");
    setMessage("");
    setIsSubmitting(true);
    try {
      const response = await resetPassword(token, password);
      setMessage(response.message);
      setPassword("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to reset your password. Request a new reset link and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={pageClass}>
      <section className="rounded-2xl border border-line bg-surface p-7 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">Choose a new password</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Enter a password with at least 6 characters. Your existing sessions will be signed out.
        </p>
        {token ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label htmlFor="reset-password" className="block text-xs font-medium text-ink">
              New password
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
              />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="text-sm text-primary">{message}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Updating password..." : "Update password"}
            </button>
          </form>
        ) : (
          <p role="alert" className="mt-4 text-sm text-red-700">
            This reset link is missing its token.
          </p>
        )}
        <Link to="/" className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline">
          Return to RentEase
        </Link>
      </section>
    </main>
  );
}
