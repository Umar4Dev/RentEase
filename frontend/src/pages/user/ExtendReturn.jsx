import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { rentalsApi } from "../../api/modules/rentals";

export default function ExtendReturn() {
  const { id } = useParams();
  const [rental, setRental] = useState(null);
  const [months, setMonths] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    rentalsApi
      .getById(id)
      .then((data) => {
        if (active) setRental(data.rental);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this rental.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const data = await rentalsApi.extend(id, { months: Number(months) });
      setRental((currentRental) => ({
        ...currentRental,
        ...data.rental,
        items: currentRental.items,
      }));
      setMessage("Rental extension saved.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to extend this rental.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p role="status" className="py-16 text-center text-sm text-muted">Loading rental…</p>;
  }

  if (error && !rental) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
        <Link to="/my-rentals" className="mt-4 inline-block text-sm text-primary hover:underline">
          Back to My Rentals
        </Link>
      </div>
    );
  }

  const canExtend = ["active", "extended"].includes(rental.status);

  return (
    <div className="mx-auto max-w-2xl py-8">
      <Link to="/my-rentals" className="text-sm font-medium text-primary hover:underline">
        Back to My Rentals
      </Link>
      <section className="mt-5 rounded-xl border border-line bg-white p-6">
        <h1 className="text-2xl font-semibold text-ink">Extend rental</h1>
        <p className="mt-2 text-sm text-muted">Rental #{rental._id}</p>

        <div className="mt-5 space-y-3">
          {rental.items.map((item) => (
            <div key={`${item.product?._id}-${item.tenureMonths}`} className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-medium text-ink">{item.product?.name || "Rental item"}</span>
              <span className="text-sm text-muted">{item.tenureMonths} months</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-sm text-muted">
          Current status: <span className="font-medium capitalize text-ink">{rental.status}</span>
          {rental.endDate && (
            <> · End date: {new Date(rental.endDate).toLocaleDateString("en-IN")}</>
          )}
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {canExtend ? (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 text-sm font-medium text-ink">
              Add months (1–24)
              <input
                type="number"
                min="1"
                max="24"
                required
                value={months}
                onChange={(event) => setMonths(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-line px-3 py-2.5"
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting ? "Saving…" : "Extend rental"}
            </button>
          </form>
        ) : (
          <p className="mt-6 text-sm text-muted">
            Only active rentals can be extended.
          </p>
        )}
      </section>
    </div>
  );
}
