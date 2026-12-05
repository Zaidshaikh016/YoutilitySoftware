"use client";
import { useEffect, useRef, useState } from "react";
import { sendAudience } from "./audience-messages";
import { trafficSource, forgetTrafficSource } from "@/lib/traffic-source";
import { usePathname } from "next/navigation";
import {
  CHOICE_KEY,
  VISITOR_KEY,
  visitorIdentity,
} from "@/lib/visitor-identity";
export function AnalyticsTracker({ enabled }: { enabled: boolean }) {
  const path = usePathname();
  const previous = useRef<string | null>(null);
  const visited = useRef(false);
  const source = useRef<ReturnType<typeof trafficSource> | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [preferences, setPreferences] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        const value = localStorage.getItem(CHOICE_KEY);
        setChoice(value === "allow" || value === "decline" ? value : null);
      } catch {
        setChoice("decline");
      }
      setReady(true);
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (
      !enabled ||
      !ready ||
      !choice ||
      path.startsWith("/admin") ||
      navigator.doNotTrack === "1" ||
      window.self !== window.top
    )
      return;
    if (!source.current) {
      let storage: Storage | undefined;
      try {
        if (choice === "allow") storage = sessionStorage;
      } catch {}
      source.current = trafficSource(
        document.referrer,
        window.location.href,
        storage,
      );
    }
    const send = (event: object) => {
      sendAudience({ ...event, path } as {
        kind: "page_view" | "install_click";
        path: string;
        appId?: string;
      });
      let visitorId: string | null = null;
      try {
        visitorId = visitorIdentity(localStorage);
      } catch {
        /* Storage can be disabled. */
      }
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          visitorId,
          source: source.current,
          path,
          ...event,
        }),
        keepalive: true,
      }).catch(() => {});
    };
    const view = () => {
      if (document.visibilityState !== "visible" || previous.current === path)
        return;
      send({ kind: "page_view", newVisit: !visited.current });
      previous.current = path;
      visited.current = true;
    };
    const click = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[data-install-app]")
          : null;
      if (target)
        send({
          kind: "install_click",
          appId: target.dataset.installApp,
          platform: target.dataset.installPlatform,
        });
    };
    view();
    document.addEventListener("visibilitychange", view);
    document.addEventListener("click", click);
    document.addEventListener("auxclick", click);
    return () => {
      document.removeEventListener("visibilitychange", view);
      document.removeEventListener("click", click);
      document.removeEventListener("auxclick", click);
    };
  }, [enabled, path, ready, choice]);
  function choose(value: "allow" | "decline") {
    try {
      localStorage.setItem(CHOICE_KEY, value);
      if (value === "decline") {
        localStorage.removeItem(VISITOR_KEY);
        forgetTrafficSource(sessionStorage);
      }
    } catch {
      /* Continue with aggregate-only measurement. */
    }
    setChoice(value);
    setPreferences(false);
  }
  if (
    !enabled ||
    !ready ||
    path.startsWith("/admin") ||
    navigator.doNotTrack === "1" ||
    window.self !== window.top
  )
    return null;
  return !choice || preferences ? (
    <aside
      className="visitor-choice"
      aria-label="Visitor measurement preferences"
    >
      <p>
        <strong>Help us understand our audience</strong>
        <br />
        Allow a random browser ID for up to one year so repeat visits count
        once. No names or cross-site tracking. Without it, we count anonymous
        page views and link clicks only. <a href="/privacy">Privacy notice</a>
      </p>
      <div>
        <button type="button" onClick={() => choose("allow")}>
          Allow visitor measurement
        </button>
        <button type="button" onClick={() => choose("decline")}>
          No thanks
        </button>
      </div>
    </aside>
  ) : (
    <button
      className="visitor-preferences"
      type="button"
      onClick={() => setPreferences(true)}
    >
      Privacy preferences
    </button>
  );
}
