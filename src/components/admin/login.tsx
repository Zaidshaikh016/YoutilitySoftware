"use client";
import { useState } from "react";
export function AdminLogin() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState("");
  async function submit(action: "request" | "verify") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "request" ? { action } : { action, token },
        ),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Sign-in is temporarily unavailable.");
        return;
      }
      if (action === "verify") {
        location.reload();
        return;
      }
      setSent(true);
      setToken("");
      setMessage(
        "Code sent to your admin email. Check your inbox and spam folder. It expires in 10 minutes.",
      );
    } catch {
      setMessage("Sign-in is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="admin-login"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(sent ? "verify" : "request");
      }}
    >
      <p className="eyebrow">Youtility Content Manager</p>
      <h1>Welcome back.</h1>
      <p>
        Sign in with a one-time code sent to your registered admin email. No
        password needed.
      </p>
      {sent && (
        <label className="field">
          <span>One-time code</span>
          <input
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,10}"
            minLength={6}
            maxLength={10}
            value={token}
            onChange={(event) =>
              setToken(event.target.value.replace(/\D/g, ""))
            }
            required
            autoFocus
          />
        </label>
      )}
      <div className="button-row">
        <button className="button" disabled={busy}>
          {busy
            ? "Please wait…"
            : sent
              ? "Verify and sign in"
              : "Send sign-in code"}
        </button>
        {sent && (
          <button
            className="button secondary"
            type="button"
            disabled={busy}
            onClick={() => void submit("request")}
          >
            Resend code
          </button>
        )}
      </div>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
