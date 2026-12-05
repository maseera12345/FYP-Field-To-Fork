import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import Card from "../../../components/ui/Card";
import { cn } from "../../../utils/cn";

/**
 * columns = [{ key, label, render?(row), sortValue?(row), align?, className? }]
 * Sorting (click a header) and pagination are built in. Removed rows slide out.
 */
export default function DataTable({ columns, rows, rowKey = "id", onRowClick, pageSize = 10, empty, minWidth = 720 }) {
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    const val = col.sortValue || ((r) => r[col.key]);
    return [...rows].sort((a, b) => {
      const x = val(a), y = val(b);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? c : -c;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  useEffect(() => { if (page > pages) setPage(pages); }, [pages, page]);
  useEffect(() => setPage(1), [rows.length]);
  const slice = sorted.slice((page - 1) * pageSize, page * pageSize);

  const toggle = (c) => setSort((s) => (s?.key !== c.key ? { key: c.key, dir: "asc" } : s.dir === "asc" ? { key: c.key, dir: "desc" } : null));

  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" style={{ minWidth }}>
          <thead className="border-b border-line bg-surface-alt text-ink-soft">
            <tr>
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={cn("px-4 py-3 font-semibold", c.align === "right" && "text-right", c.className)}>
                    {c.sortable === false || c.label === "" ? c.label : (
                      <button type="button" onClick={() => toggle(c)} className={cn("inline-flex items-center gap-1 hover:text-brand-700", c.align === "right" && "flex-row-reverse")}>
                        {c.label}
                        {active ? (sort.dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />}
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {slice.map((row) => (
                <motion.tr key={row[rowKey]} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}
                  tabIndex={onRowClick ? 0 : undefined} onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (e) => e.key === "Enter" && onRowClick(row) : undefined}
                  className={cn("bg-white", onRowClick && "cursor-pointer transition-colors hover:bg-brand-50/60 focus-visible:bg-brand-50/60 focus-visible:outline-none")}>
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-4 py-3 align-middle", c.align === "right" && "text-right", c.className)}>{c.render ? c.render(row) : row[c.key]}</td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
            {slice.length === 0 && (
              <tr><td colSpan={columns.length} className="px-4 py-14 text-center text-ink-soft">{empty || "Nothing to show."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-ink-soft">
          <span>Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, sorted.length)} of {sorted.length}</span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg p-2 hover:bg-brand-50 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
            <span className="px-2 font-medium text-ink">{page} / {pages}</span>
            <button type="button" disabled={page === pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg p-2 hover:bg-brand-50 disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </Card>
  );
}
