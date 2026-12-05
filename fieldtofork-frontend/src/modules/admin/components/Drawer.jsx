import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

/** Side panel for reviewing one record (user, listing, order). Closes with Esc or a click outside. */
export default function Drawer({ open, onClose, title, subtitle, children, footer }) {
  const reduce = useReducedMotion();
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55]">
          <motion.div className="absolute inset-0 bg-brand-900/45" onClick={onClose} aria-hidden="true"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} />
          <motion.aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
            className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-white shadow-lift outline-none"
            initial={{ x: reduce ? 0 : "100%" }} animate={{ x: 0 }} exit={{ x: reduce ? 0 : "100%" }}
            transition={{ type: "tween", duration: reduce ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}>
            <header className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
              <div className="min-w-0">
                <h2 className="truncate font-heading text-xl font-bold text-brand-900">{title}</h2>
                {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
              </div>
              <button type="button" onClick={onClose} className="rounded-lg p-2 text-ink-soft hover:bg-brand-50" aria-label="Close panel"><X className="h-5 w-5" /></button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <footer className="flex flex-wrap gap-2 border-t border-line bg-surface-page px-6 py-4">{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
