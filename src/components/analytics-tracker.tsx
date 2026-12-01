"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export function AnalyticsTracker({ enabled }: { enabled: boolean }) {
  const path = usePathname();
  const previous = useRef<string | null>(null);
  const visited = useRef(false);
  useEffect(() => {
    if (
      !enabled ||
      path.startsWith("/admin") ||
      navigator.doNotTrack === "1" ||
      window.self !== window.top
    )
      return;
    const send = (event: object) => {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: crypto.randomUUID(), path, ...event }),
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
  }, [enabled, path]);
  return null;
}
