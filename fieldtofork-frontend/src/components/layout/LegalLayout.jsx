import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import Container from "./Container";
import PageHero from "./PageHero";
import Button from "../ui/Button";
import { cn } from "../../utils/cn";

/**
 * Shared layout for Privacy Policy and Terms.
 * sections = [{ id, title, body: [ "paragraph" | { list: ["item", ...] } ] }]
 */
export default function LegalLayout({ icon, label, title, subtitle, updated, summary, sections }) {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    // Scroll-spy: the active section is the last one whose top has passed just below the sticky navbar.
    const update = () => {
      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 140) current = s.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections]);

  return (
    <>
      <PageHero icon={icon} label={label} title={title} subtitle={subtitle} overlap={false} />
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <p className="mb-3 text-sm font-bold text-brand-900">On this page</p>
            <nav aria-label="Sections" className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
              {sections.map((s, i) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={cn(
                    "block shrink-0 rounded-lg px-3 py-2 text-sm transition",
                    active === s.id ? "bg-brand-50 font-semibold text-brand-700" : "text-ink-soft hover:bg-surface-alt"
                  )}
                >
                  {i + 1}. {s.title}
                </a>
              ))}
            </nav>
            <Button variant="outline" size="sm" leftIcon={Printer} onClick={() => window.print()} className="mt-5 hidden lg:inline-flex">
              Print this page
            </Button>
          </aside>

          <article className="min-w-0 max-w-3xl">
            <p className="text-sm text-ink-muted">Last updated: {updated}</p>
            {summary && (
              <div className="mt-4 rounded-2xl bg-brand-50 p-5 text-brand-900">
                <p className="mb-1 font-bold">In short</p>
                <p className="leading-relaxed">{summary}</p>
              </div>
            )}
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 pt-10">
                <h2 className="text-2xl font-extrabold">{i + 1}. {s.title}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">
                  {s.body.map((b, j) =>
                    typeof b === "string" ? (
                      <p key={j}>{b}</p>
                    ) : (
                      <ul key={j} className="list-disc space-y-1.5 ps-6 marker:text-harvest-500">
                        {b.list.map((li) => <li key={li}>{li}</li>)}
                      </ul>
                    )
                  )}
                </div>
              </section>
            ))}
          </article>
        </div>
      </Container>
    </>
  );
}
