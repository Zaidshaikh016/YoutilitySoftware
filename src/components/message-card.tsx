"use client";
import type { Campaign } from "@/lib/campaigns";
export function MessageCard({
  message,
  onClose,
}: {
  message: Campaign;
  onClose: () => void;
}) {
  return (
    <aside
      className={`campaign-card campaign-${message.position}`}
      role="region"
      aria-label="Website message"
    >
      <button
        className="campaign-close"
        aria-label="Dismiss message"
        onClick={onClose}
      >
        ×
      </button>
      <h2>{message.title}</h2>
      <p>{message.body}</p>
    </aside>
  );
}
