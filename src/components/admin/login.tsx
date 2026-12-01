"use client";
import { useState } from "react";
export function AdminLogin() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="admin-login"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const data = new FormData(e.currentTarget);
        try {
          const response = await fetch("/api/admin/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(data)),
          });
          if (response.ok) location.reload();
          else
            setMessage(
              "Sign-in failed. Check your credentials and administrator access.",
            );
        } catch {
          setMessage("Sign-in is temporarily unavailable.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="eyebrow">Youtility Content Manager</p>
      <h1>Welcome back.</h1>
      <p>Access is restricted to invited administrators.</p>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button className="button" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
