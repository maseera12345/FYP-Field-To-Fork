import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import Card from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import { useAsync } from "../../../hooks/useAsync";
import { useAuth } from "../../../context/AuthContext";
import { fmtDateTime } from "../../../utils/format";
import { cn } from "../../../utils/cn";
import { listConversations, sendMessage } from "../services/shared.service";

// UI only. Real-time delivery will come from Socket.io (backend/src/sockets/chat.socket.js) later.
export default function Messages() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const to = params.get("to"); // e.g. /buyer/chat?to=Muhammad%20Aslam opens that conversation
  const { data, loading } = useAsync(() => listConversations(user.role, to), [user.role, to]);
  const [activeId, setActiveId] = useState(null);
  const [text, setText] = useState("");
  const [, force] = useState(0);
  const endRef = useRef(null);

  const active = data?.find((c) => c.id === activeId) || (to && data?.find((c) => c.with.name === to)) || data?.[0];
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [active?.messages.length]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const value = text.trim();
    setText("");
    await sendMessage(active.id, value);
    force((n) => n + 1); // store is mutated in place; re-render to show it
  }

  if (loading) return <Skeleton className="h-96" />;
  if (!data?.length) return <EmptyState icon={MessageSquare} title="No conversations yet" description="Start a chat from an order or a crop listing." />;

  return (
    <>
      <PageHeader title="Messages" description="Talk directly with the other party. History is saved." />
      <Card padding="p-0" className="grid h-[70vh] overflow-hidden md:grid-cols-[260px_1fr]">
        <ul className="overflow-y-auto border-b border-line md:border-b-0 md:border-e">
          {data.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <li key={c.id}>
                <button type="button" onClick={() => setActiveId(c.id)} className={cn("w-full px-4 py-3 text-start hover:bg-surface-page", active?.id === c.id && "bg-brand-50")}>
                  <p className="text-sm font-semibold text-ink">{c.with.name}</p>
                  <p className="truncate text-xs text-ink-muted">{last?.text}</p>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex min-h-0 flex-col">
          <div className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">{active?.with.name} <span className="font-normal capitalize text-ink-muted">· {active?.with.role}</span></div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-surface-page p-4">
            {active?.messages.map((m) => (
              <div key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm", m.mine ? "bg-brand-600 text-white" : "bg-white text-ink shadow-card")}>
                  {m.text}
                  <span className={cn("mt-1 block text-[10px]", m.mine ? "text-white/70" : "text-ink-muted")}>{fmtDateTime(m.at)}</span>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input className="input flex-1" placeholder="Type a message" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" />
            <button type="submit" className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-700" aria-label="Send"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      </Card>
    </>
  );
}
