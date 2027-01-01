import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { disputesApi } from "../../api/modules/disputes";

// All rental cards share one request
let pendingRequest;
const loadMine = () =>
(pendingRequest ??= disputesApi.listMine().finally(() => {
    pendingRequest = undefined;
}));

const labels = { open: "Open", under_review: "Under review", resolved: "Resolved" };

export default function RentalDispute({ rentalId }) {
    const [dispute, setDispute] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let active = true;
        loadMine()
            .then((data) => {
                // newest first, so this is the latest dispute for the rental
                const found = data.disputes.find((item) => item.rental?._id === rentalId);
                if (active) setDispute(found || null);
            })
            .catch(() => { });
        return () => {
            active = false;
        };
    }, [rentalId]);

    const submit = async () => {
        setIsSaving(true);
        try {
            const data = await disputesApi.create({ rentalId, reason });
            setDispute(data.dispute);
            setIsOpen(false);
            setReason("");
            toast.success("Dispute raised");
        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to raise the dispute");
        } finally {
            setIsSaving(false);
        }
    };

    const canRaise = !dispute || dispute.status === "resolved";

    return (
        <div className="border-t border-line px-6 py-3 text-sm">
            {dispute && (
                <div className="mb-2">
                    <p className="font-medium text-ink">Dispute: {labels[dispute.status]}</p>
                    <p className="text-muted">{dispute.reason}</p>
                    {dispute.adminNote && <p className="text-ink">Admin: {dispute.adminNote}</p>}
                    {dispute.refundAmount > 0 && (
                        <p className="font-medium text-ink">
                            Refund approved: ₹{dispute.refundAmount.toLocaleString("en-IN")}
                        </p>
                    )}
                </div>
            )}

            {canRaise && !isOpen && (
                <button type="button" onClick={() => setIsOpen(true)} className="font-medium text-primary hover:underline">
                    Raise dispute
                </button>
            )}

            {isOpen && (
                <div>
                    <label className="block font-medium text-ink">
                        What is the problem?
                        <textarea
                            rows={3}
                            maxLength={1000}
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                            className="mt-1 w-full rounded-lg border border-line p-2 font-normal"
                        />
                    </label>
                    <div className="mt-2 flex justify-end gap-2">
                        <button type="button" onClick={() => setIsOpen(false)} className="rounded-lg border border-line px-4 py-2">
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={!reason.trim() || isSaving}
                            onClick={submit}
                            className="rounded-lg bg-primary px-4 py-2 font-medium text-white disabled:opacity-50"
                        >
                            {isSaving ? "Sending…" : "Send"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}