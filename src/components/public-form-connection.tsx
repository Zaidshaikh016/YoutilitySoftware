"use client";
import { useEffect, useState, useRef } from "react";
type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
export function usePublicForm(kind: string, preview = false) {
  const [config, setConfig] = useState<{
    enabled: boolean;
    siteKey: string | null;
  }>({ enabled: false, siteKey: null });
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    fetch("/api/forms/status", { signal: controller.signal })
      .then((r) => r.json())
      .then((c) =>
        setConfig({ enabled: !!c.enabled?.[kind], siteKey: c.siteKey }),
      )
      .catch(() => {});
    return () => controller.abort();
  }, [kind, preview]);
  async function submit(data: Record<string, unknown> | FormData) {
    if (!config.enabled || preview)
      throw new Error("Submissions are not available yet.");
    try {
      let body: BodyInit;
      let headers: HeadersInit | undefined;
      if (data instanceof FormData) {
        data.set("turnstileToken", token);
        body = data;
      } else {
        body = JSON.stringify({ ...data, turnstileToken: token });
        headers = { "Content-Type": "application/json" };
      }
      const response = await fetch(`/api/forms/${kind}`, {
        method: "POST",
        headers,
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Submission failed");
      return result.message as string;
    } finally {
      setToken("");
      setReset((v) => v + 1);
    }
  }
  return {
    enabled: config.enabled && !preview,
    submit,
    security:
      config.enabled && config.siteKey ? (
        <TurnstileWidget
          key={reset}
          siteKey={config.siteKey}
          onToken={setToken}
        />
      ) : null,
  };
}
function TurnstileWidget({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let widget: string | undefined;
    let cancelled = false;
    function render() {
      if (cancelled || !ref.current || !window.turnstile) return;
      widget = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    }
    let script = document.querySelector<HTMLScriptElement>(
      "script[data-turnstile]",
    );
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.dataset.turnstile = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      if (widget) window.turnstile?.remove(widget);
    };
  }, [siteKey, onToken]);
  return <div ref={ref} aria-label="Spam protection" />;
}
