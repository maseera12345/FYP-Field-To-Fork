import Container from "./Container";
import { cn } from "../../utils/cn";

/**
 * The dark teal page header used on inner pages (same look as Mandi Prices).

 */
export default function PageHero({ icon: Icon, label, title, subtitle, children, overlap = true, className }) {
  return (
    <section className={cn("relative overflow-hidden bg-brand-900 pt-14 text-white", overlap ? "pb-24" : "pb-14", className)}>
      <div className="pointer-events-none absolute -end-24 -top-24 h-96 w-96 rounded-full bg-harvest-500/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -start-24 bottom-0 h-72 w-72 rounded-full bg-leaf-500/20 blur-3xl" aria-hidden="true" />
      <Container className="relative">
        {label && (
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-[#CFE3DF]">
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />} {label}
          </p>
        )}
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight text-white md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-xl text-lg text-[#CFE3DF]">{subtitle}</p>}
        {children}
      </Container>
    </section>
  );
}
