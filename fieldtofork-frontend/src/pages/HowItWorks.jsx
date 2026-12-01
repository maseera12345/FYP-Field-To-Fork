import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, Check, CheckCircle2, CloudSun, LineChart, MessageSquare, PackageCheck, PackagePlus, Route as RouteIcon,
  ScanLine, Search, ShoppingBasket, Sprout, Star, Truck, UserPlus,
} from "lucide-react";
import Container from "../components/layout/Container";
import PageHero from "../components/layout/PageHero";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Accordion from "../components/ui/Accordion";
import Reveal from "../components/ui/Reveal";
import { Link } from "react-router-dom";
import { cn } from "../utils/cn";

/* ------------------------------ content ------------------------------ */
const flows = {
  farmer: {
    label: "I'm a farmer",
    icon: Sprout,
    steps: [
      { icon: UserPlus, title: "Create your farm profile", text: "Sign up as a farmer and add your farm location, size and the crops you grow.", points: ["Free to join", "Verified farmer badge after review", "Use the app in Urdu or English"] },
      { icon: PackagePlus, title: "List your crops", text: "Add photos, quantity and your price. Check today's mandi rate first so you price with confidence.", points: ["Price guidance from live mandi rates", "Stock tracking with low-stock alerts", "Edit or pause a listing any time"] },
      { icon: MessageSquare, title: "Receive orders and chat", text: "Buyers send orders and messages directly to you. Accept, negotiate and confirm in real time.", points: ["Real-time chat with buyers", "Accept or reject each order", "Instant notifications"] },
      { icon: Truck, title: "Deliver and get rated", text: "Pack, ship and mark the order delivered. Cash on Delivery at launch, online payment planned.", points: ["Order status visible to both sides", "Ratings build your reputation", "Sales history and earnings summary"] },
    ],
  },
  buyer: {
    label: "I'm a buyer",
    icon: ShoppingBasket,
    steps: [
      { icon: UserPlus, title: "Create your buyer account", text: "Sign up in a minute as a shop, restaurant, wholesaler or household buyer.", points: ["Free to join", "Save your delivery address", "Wishlist your favourite crops"] },
      { icon: Search, title: "Search and compare", text: "Filter by crop, region and price, and compare offers from different farmers side by side.", points: ["Filters, sorting and search", "Compare up to three listings", "See each farmer's rating and location"] },
      { icon: MessageSquare, title: "Order and chat directly", text: "Add to cart, check out, and agree quantity and delivery with the farmer in chat.", points: ["Cash on Delivery at launch", "Chat before and after ordering", "No middleman in the conversation"] },
      { icon: PackageCheck, title: "Track and receive", text: "Follow your order from confirmation to your door, then rate the farmer.", points: ["Live order timeline", "Cancel with a reason if plans change", "Reorder in one tap"] },
    ],
  },
};

const lifecycle = [
  { name: "Placed", text: "The buyer places the order. The farmer is notified straight away." },
  { name: "Accepted", text: "The farmer reviews the quantity and delivery details, then accepts (or rejects with a reason)." },
  { name: "Shipped", text: "The farmer packs the crop and marks the order shipped. The buyer sees it instantly." },
  { name: "Delivered", text: "The buyer receives the crop and pays on delivery. The order is marked delivered." },
  { name: "Rated", text: "Both sides can leave a rating, which builds trust for the next deal." },
];

const features = [
  { icon: ScanLine, title: "AI crop doctor", text: "Upload a leaf photo and get a likely disease with treatment steps.", to: "/disease-detection" },
  { icon: LineChart, title: "Mandi prices", text: "Daily rates, trends and city comparisons to price and buy smartly.", to: "/mandi-prices" },
  { icon: CloudSun, title: "Weather and farm advice", text: "7-day forecast with spraying, irrigation and harvest guidance.", to: "/weather" },
  { icon: MessageSquare, title: "Direct chat", text: "Talk to the other side in real time. Everything stays in one place.", to: "/marketplace" },
];

const faqs = [
  { q: "Is FieldToFork free to use?", a: "Creating an account and browsing crops is free. If any seller fees are introduced in the future, they will be announced clearly before they apply." },
  { q: "How do I pay for an order?", a: "At launch, orders are paid with Cash on Delivery. Online payment options are planned for a later release." },
  { q: "Who handles delivery?", a: "Farmers and buyers agree on delivery in the order chat, and the order status keeps both sides updated. Courier integration may be added later." },
  { q: "How are prices decided?", a: "Farmers set their own prices. The Mandi Prices page shows daily market rates so both sides can judge whether a price is fair." },
  { q: "How accurate is the AI crop doctor?", a: "It shows a likely diagnosis with a confidence score. It is guidance, not a lab test, so for serious outbreaks please confirm with an agriculture extension officer." },
  { q: "Are farmers verified?", a: "Farmer profiles are reviewed by our admin team and get a verified badge. Ratings from completed orders add another layer of trust." },
  { q: "Can I use the platform in Urdu?", a: "Yes. Switch between English and Urdu from the top bar. The layout flips to right-to-left automatically." },
  { q: "What if there is a problem with my order?", a: "You can cancel from the order page with a reason, or contact our support team from the Contact page and we will help resolve it." },
];

/* --------------------- small illustrative mock-ups --------------------- */
const MockShell = ({ children }) => (
  <div className="rounded-2xl border border-line bg-white p-4 shadow-card" aria-hidden="true">{children}</div>
);
const Line = ({ w = "w-full", className }) => <div className={cn("h-2.5 rounded-full bg-surface-alt", w, className)} />;

function Visual({ role, index }) {
  const key = `${role}-${index}`;
  switch (key) {
    case "farmer-0":
    case "buyer-0":
      return (
        <MockShell>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{role === "farmer" ? "RA" : "SI"}</span>
            <div className="flex-1 space-y-2"><Line w="w-2/3" className="bg-line-strong" /><Line w="w-1/3" /></div>
            <Badge tone="leaf" icon={Check}>{role === "farmer" ? "Verified" : "Buyer"}</Badge>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {["Province", "City", role === "farmer" ? "Farm size" : "Business type", "Phone"].map((f) => (
              <div key={f} className="rounded-xl bg-surface-alt px-3 py-2"><p className="text-[10px] text-ink-muted">{f}</p><Line w="w-3/4" className="mt-1.5 bg-line-strong" /></div>
            ))}
          </div>
        </MockShell>
      );
    case "farmer-1":
      return (
        <MockShell>
          <p className="text-sm font-bold text-brand-900">New listing</p>
          <div className="mt-3 space-y-2.5">
            <div className="rounded-xl border border-line-strong px-3 py-2 text-sm">Super Basmati rice</div>
            <div className="flex gap-2">
              <div className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm">Rs 11,800</div>
              <div className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm text-ink-muted">500 kg</div>
            </div>
            <p className="flex items-center gap-1.5 rounded-xl bg-harvest-50 px-3 py-2 text-xs text-[#8A5A0A]"><LineChart className="h-3.5 w-3.5" /> Mandi today: Rs 11,650 to Rs 12,100 per 40 kg</p>
            <div className="rounded-xl bg-harvest-500 py-2 text-center text-sm font-semibold text-ink">Publish listing</div>
          </div>
        </MockShell>
      );
    case "farmer-2":
      return (
        <MockShell>
          <div className="flex items-start justify-between gap-2">
            <div><p className="text-sm font-bold text-brand-900">New order request</p><p className="text-xs text-ink-muted">Sana Iqbal · Lahore · 200 kg</p></div>
            <Badge tone="harvest">Pending</Badge>
          </div>
          <div className="mt-3 flex gap-2">
            <div className="flex-1 rounded-xl bg-brand-600 py-2 text-center text-sm font-semibold text-white">Accept</div>
            <div className="flex-1 rounded-xl border border-line-strong py-2 text-center text-sm font-semibold text-ink-soft">Reject</div>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <p className="w-fit rounded-2xl rounded-ss-sm bg-surface-alt px-3 py-2">Can you deliver by Friday?</p>
            <p className="ms-auto w-fit rounded-2xl rounded-se-sm bg-brand-600 px-3 py-2 text-white">Yes, Thursday evening.</p>
          </div>
        </MockShell>
      );
    case "buyer-1":
      return (
        <MockShell>
          <div className="flex items-center gap-2 rounded-xl border border-line-strong px-3 py-2 text-sm text-ink-muted"><Search className="h-4 w-4" /> Basmati rice, Punjab</div>
          {[["Rana Aslam", "Gujranwala", "Rs 320", true], ["Imran Shah", "Sheikhupura", "Rs 335", false]].map(([n, c, p, best]) => (
            <div key={n} className="mt-3 flex items-center justify-between rounded-xl bg-surface-alt px-3 py-2.5">
              <div><p className="text-sm font-semibold text-brand-900">{n}</p><p className="text-xs text-ink-muted">{c}</p></div>
              <div className="text-end"><p className="tabular text-sm font-bold">{p} / kg</p>{best && <Badge tone="leaf">Best price</Badge>}</div>
            </div>
          ))}
        </MockShell>
      );
    case "buyer-2":
      return (
        <MockShell>
          <div className="flex items-center justify-between text-sm"><span className="font-bold text-brand-900">Your cart</span><span className="text-ink-muted">2 items</span></div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span>Basmati rice, 100 kg</span><span className="tabular font-semibold">Rs 32,000</span></div>
            <div className="flex justify-between"><span>Potatoes, 50 kg</span><span className="tabular font-semibold">Rs 4,500</span></div>
            <div className="flex justify-between border-t border-line pt-2 font-bold text-brand-900"><span>Total (Cash on Delivery)</span><span className="tabular">Rs 36,500</span></div>
          </div>
          <p className="mt-3 w-fit rounded-2xl rounded-ss-sm bg-surface-alt px-3 py-2 text-sm">Delivery address confirmed ✓</p>
        </MockShell>
      );
    default: {
      const steps = ["Placed", "Accepted", "Shipped", "Delivered"];
      return (
        <MockShell>
          <p className="text-sm font-bold text-brand-900">Order #FTF-2041</p>
          <ol className="mt-3 space-y-2.5">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span className={cn("flex h-6 w-6 items-center justify-center rounded-full", i < 3 ? "bg-leaf-500 text-white" : "border-2 border-line-strong")}>{i < 3 && <Check className="h-3.5 w-3.5" />}</span>
                <span className={i < 3 ? "font-semibold text-brand-900" : "text-ink-muted"}>{s}</span>
              </li>
            ))}
          </ol>
          {role === "buyer" && <div className="mt-3 flex items-center gap-1 text-harvest-500">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className="h-4 w-4 fill-current" />)}<span className="ms-2 text-xs text-ink-muted">Rate your farmer</span></div>}
        </MockShell>
      );
    }
  }
}

/* -------------------------------- page -------------------------------- */
export default function HowItWorks() {
  const [role, setRole] = useState("farmer");
  const [stage, setStage] = useState(0);
  const flow = flows[role];

  return (
    <>
      <PageHero
        icon={RouteIcon}
        label="How it works"
        title="From the field to the fork in four steps."
        subtitle="Whether you grow the crop or buy it, FieldToFork keeps the journey simple, direct and fair."
      >
        <div role="tablist" aria-label="Choose your role" className="mt-8 inline-flex rounded-xl bg-white/10 p-1">
          {Object.entries(flows).map(([key, f]) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={role === key}
              onClick={() => setRole(key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-500",
                role === key ? "bg-harvest-500 text-ink" : "text-white/85 hover:bg-white/10"
              )}
            >
              <f.icon className="h-4 w-4" aria-hidden="true" /> {f.label}
            </button>
          ))}
        </div>
      </PageHero>

      {/* STEPS */}
      <Container className="relative -mt-12 pb-16">
        <AnimatePresence mode="wait">
          <motion.ol
            key={role}
            role="tabpanel"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {flow.steps.map((s, i) => (
              <li key={s.title} className="card grid items-center gap-6 p-5 sm:p-7 md:grid-cols-2 md:gap-10">
                <div className={cn(i % 2 === 1 && "md:order-2")}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-harvest-50 text-harvest-600"><s.icon className="h-6 w-6" aria-hidden="true" /></span>
                    <span className="font-display text-4xl font-semibold text-line-strong" aria-hidden="true">0{i + 1}</span>
                  </div>
                  <h2 className="mt-4 text-2xl font-extrabold">{s.title}</h2>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.text}</p>
                  <ul className="mt-4 space-y-2">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-ink-soft"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf-500" aria-hidden="true" />{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-surface-alt p-4 sm:p-6"><Visual role={role} index={i} /></div>
              </li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </Container>

      {/* ORDER LIFECYCLE */}
      <section className="bg-surface-alt py-16 lg:py-20">
        <Container>
          <Reveal>
            <h2 className="max-w-2xl font-heading text-3xl font-extrabold sm:text-4xl">One order, tracked from start to finish</h2>
            <p className="mt-3 max-w-2xl text-lg text-ink-soft">Select a stage to see what happens.</p>
          </Reveal>
          <div className="mt-8" role="tablist" aria-label="Order stages">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {lifecycle.map((l, i) => (
                <button
                  key={l.name}
                  role="tab"
                  type="button"
                  aria-selected={stage === i}
                  onClick={() => setStage(i)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
                    stage === i ? "border-brand-600 bg-brand-600 text-white" : i < stage ? "border-leaf-500/40 bg-leaf-50 text-[#2F6B25]" : "border-line-strong bg-white text-ink-soft hover:border-brand-600"
                  )}
                >
                  <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs", stage === i ? "bg-white/20" : "bg-black/5")}>{i < stage ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
                  {l.name}
                </button>
              ))}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-brand-600" animate={{ width: `${((stage + 1) / lifecycle.length) * 100}%` }} transition={{ duration: 0.35 }} /></div>
            <Card className="mt-5" role="tabpanel"><p className="text-lg"><span className="font-bold text-brand-900">{lifecycle[stage].name}: </span><span className="text-ink-soft">{lifecycle[stage].text}</span></p></Card>
          </div>
        </Container>
      </section>

      {/* FEATURES */}
      <Container className="py-16 lg:py-20">
        <Reveal><h2 className="max-w-2xl font-heading text-3xl font-extrabold sm:text-4xl">Smart tools built into the journey</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">More than a marketplace: everything you need to decide well.</p></Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <Link to={f.to} className="card card-hover group flex h-full flex-col p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white"><f.icon className="h-6 w-6" aria-hidden="true" /></span>
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="mt-2 flex-1 text-ink-soft">{f.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* FAQ */}
      <section className="bg-surface-alt py-16 lg:py-20" id="faq">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">Questions, answered</h2>
            <p className="mt-3 text-lg text-ink-soft">Can't find what you need? Our team is happy to help.</p>
            <Button to="/contact" variant="outline" className="mt-6">Contact support</Button>
          </Reveal>
          <Reveal delay={0.08}><Accordion items={faqs} /></Reveal>
        </Container>
      </section>

      {/* CTA */}
      <Container className="py-16 lg:py-20">
        <Reveal>
          <div className="rounded-xl2 bg-brand-900 px-6 py-12 text-center sm:px-12">
            <h2 className="font-heading text-3xl font-extrabold text-white sm:text-4xl">Ready to trade directly?</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-[#CFE3DF]">Join as a farmer to sell your harvest, or as a buyer to source fresh crops.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button to="/register" variant="cta" size="lg">List your crops</Button>
              <Button to="/marketplace" variant="outline-light" size="lg">Browse the marketplace</Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
