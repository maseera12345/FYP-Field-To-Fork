import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Clock, Headphones, Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import Container from "../components/layout/Container";
import PageHero from "../components/layout/PageHero";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Accordion from "../components/ui/Accordion";
import { Input, Select, Textarea } from "../components/ui/FormFields";
import { sendContactMessage } from "../services/contactApi";

// Replace these with your real contact details.
const CONTACT = {
  email: "support@fieldtofork.pk",
  phone: "+92 300 0000000",
  location: "Pakistan (online support)",
  hours: "Mon to Sat, 9:00 am to 6:00 pm PKT",
};

const topics = [
  { value: "general", label: "General question" },
  { value: "farmer", label: "Farmer support" },
  { value: "buyer", label: "Buyer support" },
  { value: "order", label: "Problem with an order" },
  { value: "ai", label: "AI crop doctor feedback" },
  { value: "partnership", label: "Partnership or media" },
];

const quick = [
  { q: "How do I list my crops?", a: "Create a farmer account, open your dashboard and choose Add crop. Add photos, quantity and price, then publish." },
  { q: "I forgot my password.", a: "Use the Forgot password link on the login page and we will send you a reset link." },
  { q: "How do I report a suspicious listing?", a: "Choose Problem with an order or General question here and include the listing name. Our team reviews every report." },
];

const initial = { name: "", email: "", phone: "", topic: "general", message: "" };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  const phone = v.phone.replace(/[\s-]/g, "");
  if (phone && !/^(?:\+92|0092|92|0)3\d{9}$/.test(phone)) e.phone = "Enter a valid Pakistani mobile number, e.g. 0300 1234567.";
  if (v.message.trim().length < 10) e.message = "Please write at least 10 characters.";
  if (v.message.length > 1000) e.message = "Please keep your message under 1000 characters.";
  return e;
}

export default function Contact() {
  const [params] = useSearchParams();
  const startTopic = topics.some((t) => t.value === params.get("topic")) ? params.get("topic") : "general";
  const [values, setValues] = useState({ ...initial, topic: startTopic });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const errors = useMemo(() => validate(values), [values]);
  const show = (name) => (touched[name] ? errors[name] : undefined);
  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setValues((p) => ({ ...p, [name]: e.target.value })),
    onBlur: () => setTouched((p) => ({ ...p, [name]: true })),
    error: show(name),
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(errors).length) {
      document.querySelector(`[name="${Object.keys(errors)[0]}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      setDone(await sendContactMessage(values));
    } catch {
      setError("Something went wrong while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => { setDone(null); setValues({ ...initial, topic: startTopic }); setTouched({}); };

  const info = [
    { icon: Mail, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: Phone, label: "Phone", value: CONTACT.phone, href: `tel:${CONTACT.phone.replace(/\s/g, "")}` },
    { icon: Clock, label: "Support hours", value: CONTACT.hours },
    { icon: MapPin, label: "Location", value: CONTACT.location },
  ];

  return (
    <>
      <PageHero icon={Headphones} label="Contact us" title="We're here to help farmers and buyers." subtitle="Ask a question, report a problem or share an idea. We read every message." />

      <Container className="relative -mt-14 pb-16">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-6">
            <Card className="shadow-lift">
              <h2 className="text-xl font-bold">Reach us directly</h2>
              <ul className="mt-5 space-y-5">
                {info.map((i) => (
                  <li key={i.label} className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><i.icon className="h-5 w-5" aria-hidden="true" /></span>
                    <div>
                      <p className="text-sm text-ink-muted">{i.label}</p>
                      {i.href ? <a href={i.href} className="font-semibold text-brand-900 hover:text-brand-600" dir="ltr">{i.value}</a> : <p className="font-semibold text-brand-900">{i.value}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <div className="rounded-card bg-harvest-50 p-5 ring-1 ring-harvest-500/30">
              <p className="flex items-center gap-2 font-bold text-brand-900"><MessageSquare className="h-5 w-5 text-harvest-600" aria-hidden="true" /> Support in Urdu and English</p>
              <p className="mt-1 text-sm text-ink-soft">Write to us in whichever language you are comfortable with. We usually reply within one to two working days.</p>
            </div>
          </div>

          <Card padding="p-5 sm:p-8" className="shadow-lift">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-10 text-center" role="status">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-leaf-50 text-leaf-600"><CheckCircle2 className="h-9 w-9" aria-hidden="true" /></span>
                  <h2 className="mt-5 text-2xl font-extrabold">Message sent</h2>
                  <p className="mx-auto mt-2 max-w-sm text-ink-soft">Thank you, {done.payload.name.split(" ")[0]}. We will reply to {done.payload.email} soon.</p>
                  <p className="mt-4 inline-block rounded-full bg-surface-alt px-4 py-1.5 text-sm">Reference: <span className="tabular font-bold">{done.ref}</span></p>
                  <div className="mt-8"><Button variant="outline" onClick={reset}>Send another message</Button></div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold">Send us a message</h2>
                    <p className="mt-1 text-sm text-ink-soft">Fields marked with * are required.</p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Full name *" autoComplete="name" placeholder="Your name" {...bind("name")} />
                    <Input label="Email *" type="email" autoComplete="email" placeholder="name@example.com" {...bind("email")} />
                    <Input label="Phone (optional)" type="tel" autoComplete="tel" placeholder="0300 1234567" {...bind("phone")} />
                    <Select label="Topic" options={topics} {...bind("topic")} />
                  </div>
                  <div>
                    <Textarea label="Message *" rows={6} placeholder="How can we help?" {...bind("message")} />
                    <p className="mt-1 text-end text-xs text-ink-muted tabular">{values.message.length} / 1000</p>
                  </div>
                  {error && <p role="alert" className="rounded-xl bg-[#FBE9E9] px-4 py-3 text-sm text-[#A32D2D]">{error}</p>}
                  <Button type="submit" size="lg" loading={submitting} leftIcon={Send} className="w-full sm:w-auto">{submitting ? "Sending..." : "Send message"}</Button>
                </motion.form>
              )}
            </AnimatePresence>
          </Card>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">Quick answers</h2>
            <p className="mt-2 text-ink-soft">Maybe we have already answered it. More in the <Link to="/how-it-works#faq" className="font-semibold text-brand-600 hover:underline">full FAQ</Link>.</p>
          </div>
          <Accordion items={quick} />
        </div>
      </Container>
    </>
  );
}
