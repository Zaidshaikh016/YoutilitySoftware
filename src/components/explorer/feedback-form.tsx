"use client";
import { useState } from "react";
import type { Product } from "@/lib/schemas";
import { feedbackSchema } from "@/lib/content-model";
import { usePublicForm } from "../public-form-connection";
export type FeedbackDraft = {
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  version: string;
  consent: boolean;
};
const empty: FeedbackDraft = {
  name: "",
  email: "",
  category: "General feedback",
  subject: "",
  message: "",
  version: "",
  consent: false,
};
export function FeedbackForm({
  product,
  draft,
  onDraft,
  preview,
}: {
  product: Product;
  draft?: FeedbackDraft;
  onDraft?: (d: FeedbackDraft) => void;
  preview: boolean;
}) {
  const [local, setLocal] = useState(empty);
  const connection = usePublicForm("feedback", preview);
  const value = draft ?? local;
  const [message, setMessage] = useState("");
  function update(patch: Partial<FeedbackDraft>) {
    const next = { ...value, ...patch };
    setLocal(next);
    onDraft?.(next);
  }
  return (
    <form
      className="showcase-form"
      data-product-id={product.id}
      aria-label={`${product.name} feedback`}
      onSubmit={async (e) => {
        e.preventDefault();
        const result = feedbackSchema.safeParse({
          ...value,
          productId: product.id,
        });
        if (result.success && connection.enabled) {
          try {
            setMessage(await connection.submit(result.data));
          } catch (error) {
            setMessage(
              error instanceof Error ? error.message : "Submission failed",
            );
          }
          return;
        }
        setMessage(
          result.success
            ? "Your feedback is valid. Nothing has been sent; live feedback is not enabled."
            : result.error.issues.map((i) => i.message).join(" "),
        );
      }}
    >
      {!connection.enabled && (
        <p className="form-notice">
          {preview
            ? "Editor preview — forms cannot submit."
            : "Feedback collection is not open yet. Your draft stays in this page while you switch applications."}
        </p>
      )}
      <div className="form-fields">
        {(["name", "email", "subject", "version"] as const).map((key) => (
          <label className="field" key={key}>
            <span>
              {key === "version"
                ? "Application version (optional)"
                : key === "name"
                  ? "Name (optional)"
                  : key[0].toUpperCase() + key.slice(1)}
            </span>
            <input
              name={key}
              type={key === "email" ? "email" : "text"}
              value={value[key]}
              onChange={(e) => update({ [key]: e.target.value })}
            />
          </label>
        ))}
        <label className="field">
          <span>Category</span>
          <select
            value={value.category}
            onChange={(e) => update({ category: e.target.value })}
          >
            {[
              "General feedback",
              "Bug report",
              "Feature request",
              "Suggestion",
              "Other",
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field full-width">
          <span>Message</span>
          <textarea
            rows={5}
            value={value.message}
            onChange={(e) => update({ message: e.target.value })}
          />
        </label>
      </div>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={value.consent}
          onChange={(e) => update({ consent: e.target.checked })}
        />
        <span>
          I acknowledge the <a href="/privacy">privacy notice</a> for feedback
          about {product.name}.
        </span>
      </label>
      <button className="button secondary" type="submit">
        {connection.enabled ? "Send feedback" : "Check feedback locally"}
      </button>
      {connection.security}
      <p role="status">{message}</p>
    </form>
  );
}
