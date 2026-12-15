import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock3, Store } from "lucide-react";
import { vendorApplicationsApi } from "../../api/modules/vendorApplications";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  businessName: "",
  phone: "",
  city: "",
  message: "",
};

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

export default function VendorApplication() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  const canCheckApplication =
    user?.role === "user" || user?.role === "vendor";
  const canApply = user?.role === "user";
  const isApplicationLoading =
    canCheckApplication && (isLoading || loadedUserId !== user?.id);

  useEffect(() => {
    if (!canCheckApplication) return undefined;

    let isCurrent = true;
    vendorApplicationsApi
      .getMine()
      .then((data) => {
        if (isCurrent) {
          setApplication(data.application ?? null);
          setLoadedUserId(user.id);
          setError("");
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setApplication(null);
          setLoadedUserId(user.id);
          setError(
            requestError.response?.data?.message ||
              "Unable to load your vendor application. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [canCheckApplication, refreshKey, user?.id]);

  const refreshApplication = () => {
    setError("");
    setIsLoading(true);
    setRefreshKey((current) => current + 1);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canApply || isSubmitting) return;

    setError("");
    setIsSubmitting(true);
    try {
      const data = await vendorApplicationsApi.submit(form);
      setApplication(data.application);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit your application. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const submittedDate = application?.createdAt
    ? new Date(application.createdAt).toLocaleDateString()
    : null;

  return (
    <section className="mx-auto w-full max-w-3xl">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft size={16} />
        Back to RentEase
      </Link>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <div className="bg-primary px-6 py-7 text-white sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white/15">
              <Store size={22} />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/70">
                Vendor onboarding
              </p>
              <h1 className="mt-1 text-2xl font-semibold">Apply to become a vendor</h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">
            Tell us about your business. An admin will review your application;
            your account stays a customer account until it is approved.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {!user ? (
            <div className="rounded-xl border border-line bg-sage/40 p-5">
              <h2 className="font-semibold text-ink">Sign in to apply</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                You need a customer account before you can submit a vendor
                application. Use the Login button above, then return here.
              </p>
            </div>
          ) : isApplicationLoading ? (
            <p className="py-6 text-center text-sm text-muted" role="status">
              Loading your application…
            </p>
          ) : application?.status === "pending" ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900 sm:p-6">
              <div className="flex items-start gap-3">
                <Clock3 size={21} className="mt-0.5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="font-semibold">
                    Application submitted — awaiting admin review
                  </h2>
                  <p className="mt-2 text-sm leading-6">
                    You do not have Vendor access yet. Your account will remain
                    a customer account until an admin approves this application.
                  </p>
                  <p className="mt-3 text-sm">
                    <span className="font-medium">{application.businessName}</span>
                    {" · "}
                    {application.city}
                    {submittedDate ? ` · Submitted ${submittedDate}` : ""}
                  </p>
                </div>
              </div>
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>
              )}
              <button
                type="button"
                onClick={refreshApplication}
                disabled={isApplicationLoading}
                className="mt-5 rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
              >
                Check application status
              </button>
            </div>
          ) : application?.status === "approved" ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-green-900 sm:p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={21} className="mt-0.5 shrink-0 text-green-700" />
                <div>
                  <h2 className="font-semibold">
                    Your application was approved
                  </h2>
                  <p className="mt-2 text-sm leading-6">
                    An admin approved your application for {application.businessName}.
                    Vendor access has been granted to your account.
                  </p>
                </div>
              </div>
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>
              )}
              <button
                type="button"
                onClick={refreshApplication}
                disabled={isApplicationLoading}
                className="mt-5 rounded-lg border border-green-300 px-4 py-2 text-sm font-medium text-green-900 transition hover:bg-green-100 disabled:opacity-60"
              >
                Refresh application status
              </button>
            </div>
          ) : application?.status === "rejected" && !canApply ? (
            <div className="rounded-xl border border-line bg-sage/40 p-5">
              <h2 className="font-semibold text-ink">Application not approved</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {application.decisionNote || "Your application was not approved."}
              </p>
            </div>
          ) : !canApply ? (
            <div className="rounded-xl border border-line bg-sage/40 p-5">
              <h2 className="font-semibold text-ink">
                A customer account is required
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Vendor applications can only be submitted from a customer account.
              </p>
            </div>
          ) : (
            <>
              {application?.status === "rejected" && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
                  <h2 className="font-semibold">
                    Your previous application was not approved
                  </h2>
                  <p className="mt-1 text-sm leading-6">
                    {application.decisionNote ||
                      "You can update your details and submit a new application."}
                  </p>
                </div>
              )}

              <div className="mb-6">
                <h2 className="text-lg font-semibold text-ink">
                  Business details
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  We use these details to review your request. Submitting this
                  form does not automatically make your account a vendor.
                </p>
              </div>

              {error && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block text-xs font-medium text-ink">
                  Business or store name
                  <input
                    name="businessName"
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="organization"
                    value={form.businessName}
                    onChange={handleChange}
                    placeholder="Your business name"
                    className={inputClassName}
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-ink">
                    Contact phone
                    <input
                      name="phone"
                      type="tel"
                      required
                      maxLength={30}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Your business contact number"
                      className={inputClassName}
                    />
                  </label>

                  <label className="block text-xs font-medium text-ink">
                    Business city
                    <input
                      name="city"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="City where you operate"
                      className={inputClassName}
                    />
                  </label>
                </div>

                <label className="block text-xs font-medium text-ink">
                  What products do you plan to rent out?
                  <span className="font-normal text-muted"> (optional)</span>
                  <textarea
                    name="message"
                    rows={4}
                    maxLength={1000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your products and business."
                    className="mt-1.5 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting ? "Submitting application…" : "Submit for admin review"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
