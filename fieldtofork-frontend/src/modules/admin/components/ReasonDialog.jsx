import { useEffect, useState } from "react";
import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import { Textarea } from "../../../components/ui/FormFields";
import { cn } from "../../../utils/cn";

/** Asks the admin for a reason before hiding or removing something. The farmer receives this text. */
export default function ReasonDialog({ open, onClose, onConfirm, title, description, confirmLabel, presets = [], loading = false, danger = true }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (open) { setReason(""); setError(""); } }, [open]);

  function submit() {
    if (reason.trim().length < 5) return setError("Write a short reason (at least 5 characters) so the farmer knows what to fix.");
    onConfirm(reason.trim());
  }

  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button><Button variant={danger ? "danger" : "primary"} size="sm" loading={loading} onClick={submit}>{confirmLabel}</Button></>}>
      <div className="space-y-3">
        {description && <p className="text-sm text-ink-soft">{description}</p>}
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button key={p} type="button" onClick={() => { setReason(p); setError(""); }}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", reason === p ? "border-brand-600 bg-brand-600 text-white" : "border-line-strong text-ink-soft hover:border-brand-600")}>{p}</button>
            ))}
          </div>
        )}
        <Textarea label="Reason (sent to the farmer)" rows={3} value={reason} onChange={(e) => { setReason(e.target.value); setError(""); }} error={error} />
      </div>
    </Modal>
  );
}
