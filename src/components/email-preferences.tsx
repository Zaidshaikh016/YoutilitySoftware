"use client";
import { useState } from "react";
export function EmailPreferences({
  token,
  action,
}: {
  token: string;
  action: "confirm" | "unsubscribe";
}) {
  const [message, setMessage] = useState("");
  return (
    <section className="admin-lock">
      <h1>Email preferences</h1>
      <p>
        {action === "confirm"
          ? "Confirm the email preference you requested."
          : "Stop receiving emails for this subscription."}
      </p>
      <button
        className="button"
        onClick={async () => {
          try {
            const r = await fetch("/api/email-preferences", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token, action }),
            });
            const data = await r.json();
            setMessage(data.message ?? data.error);
          } catch {
            setMessage("Please try again later.");
          }
        }}
      >
        {action === "confirm" ? "Confirm subscription" : "Unsubscribe"}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
