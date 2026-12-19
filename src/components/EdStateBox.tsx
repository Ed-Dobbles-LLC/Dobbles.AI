import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CalendarClock, RefreshCw, ExternalLink } from "lucide-react";

// Ed State is the shared brief every one of Ed's Claude accounts reads and writes
// (separate Railway service, store in Neon). This box shows the same data on the hub.
// It talks only to this site's own /api/ed-state, which checks the Supabase session
// and holds the Ed State key server-side. Do not put an Ed State link or key in this
// file: everything here ships in the public bundle.

const TZ = "America/Chicago";
const POLL_MS = 5 * 60 * 1000;
const DAYS_SHOWN = 3;

interface EsEvent {
  title: string;
  start_at: string;
  end_at: string | null;
  all_day?: boolean;
  location?: string | null;
  response?: string | null;
  link?: string | null;
  identity: string;
  lane?: string;
  visible?: boolean;
}
interface PreppedEvent extends EsEvent {
  identities: string[];
  conflict: boolean;
  sameSlot: boolean;
  span: boolean;
}
interface EsMail {
  sender: string;
  why: string;
  received_at?: string | null;
  link?: string | null;
  is_invite?: boolean;
  lane?: string;
}
interface EsCommitment { id: number; lane: string; title: string; due_at?: string | null }
interface EsSession { created_at: string; account: string; lane: string; summary: string }
interface EsHeartbeat {
  label: string;
  kind: string;
  last_read_at?: string | null;
  last_sync_at?: string | null;
}
interface EdState {
  generated_at: string;
  events: EsEvent[];
  mail: EsMail[];
  commitments: EsCommitment[];
  sessions: EsSession[];
  heartbeats: EsHeartbeat[];
  cockpit_url: string;
  setup_url: string | null;
}

const fmtKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const fmtDay = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", month: "short", day: "numeric" });
const fmtTime = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

const dayKey = (d: Date) => fmtKey.format(d);
// An all-day event is stored as a date; read it at noon so the Central day is right.
const eventDay = (e: EsEvent) =>
  e.all_day && /^\d{4}-\d{2}-\d{2}/.test(e.start_at) ? e.start_at.slice(0, 10) : dayKey(new Date(e.start_at));

function dayLabel(k: string): string {
  const base = fmtDay.format(new Date(k + "T12:00:00Z"));
  if (k === dayKey(new Date())) return "Today, " + base;
  if (k === dayKey(new Date(Date.now() + 86400000))) return "Tomorrow, " + base;
  return base;
}
function timeRange(e: EsEvent): string {
  if (e.all_day) return "All day";
  const s = fmtTime.format(new Date(e.start_at));
  return e.end_at ? s + " – " + fmtTime.format(new Date(e.end_at)) : s;
}
function ago(iso?: string | null): string {
  if (!iso) return "never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 48) return h + " h ago";
  return Math.round(h / 24) + " d ago";
}
function idLabel(identity: string): string {
  const i = (identity || "").toLowerCase();
  if (i.includes("hoodieanalytics")) return "Hoodie";
  if (i.includes("dobbles.ai")) return "Dobbles";
  if (i.includes("connecteam")) return "EMT";
  if (i.includes("me.com")) return "Personal";
  return identity;
}
const safeLink = (u?: string | null) => (u && u.startsWith("https://") ? u : null);

// Same rules as the Ed State cockpit: merge one meeting seen on two calendars, treat an
// identical slot on two calendars as the same meeting, and flag real overlaps. A block of
// 20 hours or more (travel, time off) is a span and never counts as an overlap.
function prepEvents(raw: EsEvent[]): PreppedEvent[] {
  const seen = new Map<string, PreppedEvent>();
  const out: PreppedEvent[] = [];
  for (const e of raw || []) {
    if (e.response === "declined") continue;
    const k = e.title + "|" + e.start_at;
    const prev = e.visible ? seen.get(k) : undefined;
    if (prev) {
      if (!prev.identities.includes(e.identity)) prev.identities.push(e.identity);
      continue;
    }
    const ev: PreppedEvent = { ...e, identities: [e.identity], conflict: false, sameSlot: false, span: false };
    if (e.visible) seen.set(k, ev);
    out.push(ev);
  }
  const timed: { e: PreppedEvent; s: number; x: number }[] = [];
  for (const e of out) {
    if (e.all_day || !e.end_at) continue;
    const s = new Date(e.start_at).getTime();
    const x = new Date(e.end_at).getTime();
    if (x - s >= 20 * 3600000) { e.span = true; continue; }
    timed.push({ e, s, x });
  }
  timed.sort((a, b) => a.s - b.s);
  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length; j++) {
      const a = timed[i];
      const b = timed[j];
      if (b.s >= a.x) break;
      const shared = a.e.identities.some((id) => b.e.identities.includes(id));
      if (a.s === b.s && a.x === b.x && !shared) { a.e.sameSlot = true; b.e.sameSlot = true; }
      else { a.e.conflict = true; b.e.conflict = true; }
    }
  }
  return out;
}

const laneChip: Record<string, string> = {
  hoodie: "border-[#008F5E] text-[#00704A]",
  dobbles: "border-[#1C3563] text-[#1C3563]",
  personal: "border-[#94A3B8] text-[#334155]",
  core: "border-[#D0D7DF] text-[#334155]",
};
const Chip = ({ lane, children }: { lane?: string; children: React.ReactNode }) => (
  <span className={`shrink-0 font-sans text-[10px] leading-4 px-1.5 rounded-full border ${laneChip[lane || "core"] || laneChip.core}`}>
    {children}
  </span>
);
const Flag = ({ children }: { children: React.ReactNode }) => (
  <span className="font-sans text-[11px] font-semibold text-[#B42318]">{children}</span>
);
const SectionHead = ({ children }: { children: React.ReactNode }) => (
  <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-foreground border-b border-border pb-2 mb-2">
    {children}
  </h3>
);

export const EdStateBox = () => {
  const [data, setData] = useState<EdState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/ed-state", {
        headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
      setError(null);
    } catch (err) {
      console.error("Ed State fetch failed", err);
      setError("Ed State unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, POLL_MS);
    return () => clearInterval(iv);
  }, [load]);

  const days = useMemo(() => {
    if (!data) return [] as [string, PreppedEvent[]][];
    const today = dayKey(new Date());
    const map = new Map<string, PreppedEvent[]>();
    for (const e of prepEvents(data.events)) {
      const k = eventDay(e);
      // A multi-day block that began earlier still belongs on today.
      const key = k < today && e.end_at && new Date(e.end_at).getTime() > Date.now() ? today : k;
      if (key < today) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(0, DAYS_SHOWN);
  }, [data]);

  const lastSync = useMemo(() => {
    const stamps = (data?.heartbeats || []).map((h) => h.last_sync_at).filter(Boolean) as string[];
    return stamps.sort().pop() || null;
  }, [data]);
  const syncStale = !lastSync || Date.now() - new Date(lastSync).getTime() > 3 * 3600000;
  const claudes = (data?.heartbeats || []).filter((h) => h.kind === "claude");
  const connected = claudes.filter((h) => h.last_read_at).length;

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="font-serif text-xl text-foreground flex items-center gap-2 flex-wrap">
          <CalendarClock className="w-5 h-5 text-primary" />
          Ed State
          {data && (
            <span className={`font-sans text-xs font-normal ml-1 ${syncStale ? "text-[#B42318]" : "text-muted-foreground"}`}>
              calendar and mail synced {ago(lastSync)}
            </span>
          )}
        </CardTitle>
        <div className="flex items-center gap-3">
          {data?.setup_url && (
            <a href={data.setup_url} target="_blank" rel="noopener noreferrer"
               className="font-sans text-xs text-muted-foreground hover:text-primary transition-colors hidden sm:inline">
              Set up a Claude
            </a>
          )}
          {data?.cockpit_url && (
            <a href={data.cockpit_url} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-1 font-sans text-xs text-primary hover:underline">
              Full cockpit <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <Button onClick={load} size="sm" variant="ghost" className="h-7 w-7 p-0" aria-label="Refresh Ed State">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {loading && !data && (
          <div className="flex items-center gap-2 text-muted-foreground font-sans text-sm py-6">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Reading Ed State…
          </div>
        )}
        {error && !data && <p className="font-sans text-sm text-muted-foreground py-4">{error}</p>}

        {data && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div>
              <SectionHead>Calendar</SectionHead>
              {days.length === 0 && <p className="font-sans text-sm text-muted-foreground">Nothing stored for the next days.</p>}
              {days.map(([k, list]) => (
                <div key={k} className="mb-3">
                  <p className="font-sans text-xs font-semibold text-foreground mb-1">{dayLabel(k)}</p>
                  <ul>
                    {list.map((e, i) => {
                      const link = safeLink(e.link);
                      const title = e.visible === false ? <span className="italic text-muted-foreground">Busy</span> : e.title;
                      return (
                        <li key={i} className="flex items-baseline gap-2 py-1 border-t border-border/60 first:border-t-0">
                          <span className="font-sans text-xs text-muted-foreground tabular-nums w-[128px] shrink-0">{timeRange(e)}</span>
                          <span className="font-sans text-sm text-foreground flex-1 min-w-0">
                            {link ? <a href={link} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{title}</a> : title}
                            {e.response === "needsAction" && <> <Flag>not answered</Flag></>}
                            {e.conflict && <> <Flag>overlap</Flag></>}
                            {e.span && <span className="text-xs text-muted-foreground"> multi-day</span>}
                          </span>
                          {e.identities.map((id) => <Chip key={id} lane={e.lane}>{idLabel(id)}</Chip>)}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Mail */}
            <div>
              <SectionHead>Mail that needs you{data.mail.length > 0 && ` · ${data.mail.length}`}</SectionHead>
              {data.mail.length === 0 && <p className="font-sans text-sm text-muted-foreground">Nothing flagged.</p>}
              <ul>
                {data.mail.map((m, i) => {
                  const link = safeLink(m.link);
                  return (
                    <li key={i} className="flex items-baseline gap-2 py-1.5 border-t border-border/60 first:border-t-0">
                      <span className="font-sans text-sm flex-1 min-w-0">
                        {m.is_invite && <><Flag>INVITE</Flag> </>}
                        {link
                          ? <a href={link} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground hover:text-primary">{m.sender}</a>
                          : <span className="font-semibold text-foreground">{m.sender}</span>}
                        <span className="text-muted-foreground"> {m.why}</span>
                      </span>
                      <Chip lane={m.lane}>{m.lane || "core"}</Chip>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Commitments, sessions, accounts */}
            <div>
              <SectionHead>Open commitments</SectionHead>
              {data.commitments.length === 0 && <p className="font-sans text-sm text-muted-foreground mb-4">None recorded.</p>}
              <ul className="mb-4">
                {data.commitments.map((c) => (
                  <li key={c.id} className="flex items-baseline gap-2 py-1.5 border-t border-border/60 first:border-t-0">
                    <span className="font-sans text-xs text-muted-foreground tabular-nums w-[84px] shrink-0">{c.due_at ? "due " + String(c.due_at).slice(5, 10) : "no date"}</span>
                    <span className="font-sans text-sm text-foreground flex-1 min-w-0">{c.title}</span>
                    <Chip lane={c.lane}>{c.lane}</Chip>
                  </li>
                ))}
              </ul>

              {data.sessions.length > 0 && (
                <>
                  <SectionHead>What your Claudes did</SectionHead>
                  <ul className="mb-4">
                    {data.sessions.slice(0, 3).map((s, i) => (
                      <li key={i} className="py-1.5 border-t border-border/60 first:border-t-0 font-sans text-sm text-foreground">
                        <span className="font-semibold">{s.account}</span>{" "}
                        <span className="text-muted-foreground">{ago(s.created_at)}:</span> {s.summary}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <SectionHead>Claude accounts · {connected} of {claudes.length} reading</SectionHead>
              <ul>
                {claudes.map((h) => (
                  <li key={h.label} className="flex items-baseline justify-between gap-2 py-1 border-t border-border/60 first:border-t-0 font-sans text-xs">
                    <span className="text-foreground">{h.label}</span>
                    <span className={h.last_read_at ? "text-[#00704A]" : "text-[#B42318]"}>
                      {h.last_read_at ? "read " + ago(h.last_read_at) : "not set up"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
