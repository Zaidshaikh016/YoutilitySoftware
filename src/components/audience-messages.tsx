"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CHOICE_KEY, visitorIdentity } from "@/lib/visitor-identity";
import type { Campaign } from "@/lib/campaigns";
import { MessageCard } from "./message-card";
export function sendAudience(event: {
  kind: "page_view" | "app_view" | "message_view" | "install_click";
  path: string;
  appId?: string;
  messageId?: string;
}) {
  if (
    window.self !== window.top ||
    event.path.startsWith("/admin") ||
    navigator.doNotTrack === "1"
  )
    return;
  try {
    if (!localStorage.getItem(CHOICE_KEY)) return;
    void fetch("/api/audience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: event.kind,
        path: event.path,
        appId: event.appId ?? null,
        messageId: event.messageId ?? null,
        id: crypto.randomUUID(),
        visitorId: visitorIdentity(localStorage),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
export function AppViewMarker({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  useEffect(() => {
    const element = ref.current;
    if (!element || element.ownerDocument !== document) return;
    let sent = false,
      visible = false;
    const report = () => {
      try {
        if (
          !sent &&
          visible &&
          document.visibilityState === "visible" &&
          localStorage.getItem(CHOICE_KEY)
        ) {
          sent = true;
          sendAudience({ kind: "app_view", path, appId: id });
        }
      } catch {}
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        report();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    const timer = setInterval(report, 1000);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [id, path]);
  return <span ref={ref} className="app-view-marker" aria-hidden="true" />;
}
export function AudienceMessages() {
  const path = usePathname();
  const [message, setMessage] = useState<Campaign | null>(null);
  const seen = useRef(new Set<string>());
  const reported = useRef(new Set<string>());
  useEffect(() => {
    if (path.startsWith("/admin") || window.self !== window.top) return;
    let cancelled = false;
    let active: Campaign | null = null;
    const key = (m: Campaign) => "ys-message:" + m.id;
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await fetch(
          "/api/audience?path=" + encodeURIComponent(path),
          { cache: "no-store" },
        );
        if (!r.ok) {
          if (!cancelled) setMessage(null);
          return;
        }
        const data = await r.json();
        if (cancelled || document.visibilityState !== "visible") return;
        const items = data.messages as Campaign[];
        if (active && !items.some((m) => m.id === active!.id)) {
          active = null;
          setMessage(null);
        }
        if (active) {
          const fresh = items.find((m) => m.id === active!.id)!;
          active = fresh;
          setMessage((current) => (current?.id === fresh.id ? fresh : current));
          return;
        }
        const candidate = items.find((m) => {
          try {
            return !localStorage.getItem(key(m)) && !seen.current.has(m.id);
          } catch {
            return !seen.current.has(m.id);
          }
        });
        if (candidate) {
          active = candidate;
          seen.current.add(candidate.id);
          setMessage(candidate);
          try {
            localStorage.setItem(key(candidate), "shown");
          } catch {}
        }
      } catch {
        if (!cancelled) setMessage(null);
      }
    };
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 15000);
    const refresh = () => void load();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      setMessage(null);
    };
  }, [path]);
  useEffect(() => {
    if (!message) return;
    const report = () => {
      if (
        document.visibilityState === "visible" &&
        !reported.current.has(message.id)
      ) {
        try {
          if (!localStorage.getItem(CHOICE_KEY)) return;
        } catch {
          return;
        }
        reported.current.add(message.id);
        sendAudience({ kind: "message_view", path, messageId: message.id });
      }
    };
    report();
    const timer = setInterval(report, 1000);
    return () => clearInterval(timer);
  }, [message, path]);
  return message ? (
    <MessageCard message={message} onClose={() => setMessage(null)} />
  ) : null;
}
