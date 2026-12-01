"use client";
import Link from "next/link";
import { usePublicForm } from "./public-form-connection";
import { useId, useState, type FormEvent } from "react";
import {
  subscribeSchema,
  interestSchema,
  contactSchema,
  careerSchema,
  departments,
  employmentTypes,
  validateCvMetadata,
} from "@/lib/schemas";
type Kind = "subscribe" | "interest" | "contact" | "careers";
export function FormPreview({
  kind,
  productId = "",
  compact = false,
  forcePreview = false,
}: {
  kind: Kind;
  productId?: string;
  compact?: boolean;
  forcePreview?: boolean;
}) {
  const id = useId();
  const connection = usePublicForm(kind, forcePreview);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const schemas = {
    subscribe: subscribeSchema,
    interest: interestSchema,
    contact: contactSchema,
    careers: careerSchema,
  };
  async function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = {
      ...Object.fromEntries(data),
      consent: data.get("consent") === "on",
      productId,
    };
    const result = schemas[kind].safeParse(values);
    const next: Record<string, string> = {};
    if (!result.success)
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        next[key] ??= issue.message;
      }
    if (kind === "careers") {
      const file = data.get("cv");
      if (!(file instanceof File) || !file.size)
        next.cv = "Choose a PDF or DOCX CV.";
      else {
        const error = validateCvMetadata(file);
        if (error) next.cv = error;
        else {
          const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
          const pdf = /\.pdf$/i.test(file.name);
          if (
            pdf
              ? String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-"
              : !(
                  bytes[0] === 0x50 &&
                  bytes[1] === 0x4b &&
                  bytes[2] === 3 &&
                  bytes[3] === 4
                )
          )
            next.cv = "The file contents do not match the selected file type.";
        }
      }
    }
    setErrors(next);
    if (Object.keys(next).length === 0 && connection.enabled) {
      try {
        setMessage(await connection.submit(kind === "careers" ? data : values));
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Submission failed",
        );
      }
      return;
    }
    setMessage(
      Object.keys(next).length
        ? "Please review the highlighted fields."
        : "Your details pass this local preview check. Nothing was sent or saved; submissions are not yet available.",
    );
    if (Object.keys(next).length)
      document.getElementById(`${id}-${Object.keys(next)[0]}`)?.focus();
  }
  function field(name: string, label: string, type = "text", required = false) {
    return (
      <label className="field" key={name} htmlFor={`${id}-${name}`}>
        <span>
          {label}
          {!required && " (optional)"}
        </span>
        <input
          id={`${id}-${name}`}
          name={name}
          aria-label={label}
          type={type}
          required={required}
          maxLength={name === "email" ? 254 : 180}
          autoComplete={
            name === "email"
              ? "email"
              : name === "name"
                ? "name"
                : name === "phone"
                  ? "tel"
                  : "off"
          }
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
        />
        {errors[name] && (
          <small className="field-error" id={`${id}-${name}-error`}>
            {errors[name]}
          </small>
        )}
      </label>
    );
  }
  function select(name: string, label: string, options: readonly string[]) {
    return (
      <label className="field" htmlFor={`${id}-${name}`}>
        <span>{label}</span>
        <select
          id={`${id}-${name}`}
          name={name}
          aria-label={label}
          required
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
        >
          <option value="">Please select</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        {errors[name] && (
          <small id={`${id}-${name}-error`} className="field-error">
            {errors[name]}
          </small>
        )}
      </label>
    );
  }
  return (
    <form
      className={`form-preview ${compact ? "compact-form" : ""}`}
      onSubmit={validate}
      noValidate
      aria-label={`${kind} form preview`}
    >
      {!connection.enabled && (
        <p className="form-notice">
          {kind === "careers"
            ? "Applications"
            : kind === "contact"
              ? "Enquiries"
              : "Registrations"}{" "}
          {forcePreview
            ? "are disabled in this editor preview."
            : "are not open yet."}{" "}
          This form is a preview; nothing is sent or saved.
        </p>
      )}
      <div className="form-fields">
        {kind !== "subscribe" &&
          field("name", "Full name", "text", kind !== "interest")}
        {field("email", "Email address", "email", true)}
        {kind === "contact" && (
          <>
            {field("company", "Company")}
            {select("category", "Enquiry category", [
              "General business enquiry",
              "Partnerships",
              "Investment and funding",
              "Licensing",
              "Consultancy",
              "Press and media",
              "Other",
            ])}
            {field("subject", "Subject", "text", true)}
          </>
        )}
        {kind === "careers" && (
          <>
            {field("phone", "Phone", "tel")}
            {select("department", "Area of interest", departments)}
            {select(
              "employmentType",
              "Preferred employment type",
              employmentTypes,
            )}
            {field("linkedin", "LinkedIn profile", "url")}
            {field("portfolio", "Portfolio", "url")}
            <label className="field" htmlFor={`${id}-cv`}>
              <span>CV · PDF or DOCX, up to 5 MB</span>
              <input
                id={`${id}-cv`}
                name="cv"
                type="file"
                accept=".pdf,.docx"
                required
                aria-invalid={!!errors.cv}
                aria-describedby={`${id}-cv-note`}
              />
              <small id={`${id}-cv-note`}>
                {errors.cv ||
                  "The file stays on your device. This preview only checks its type, size and basic signature."}
              </small>
            </label>
          </>
        )}
        {(kind === "contact" || kind === "careers") && (
          <label className="field full-width" htmlFor={`${id}-message`}>
            <span>
              {kind === "contact" ? "Message" : "Supporting message (optional)"}
            </span>
            <textarea
              id={`${id}-message`}
              name="message"
              aria-label={
                kind === "contact" ? "Message" : "Supporting message (optional)"
              }
              rows={5}
              maxLength={5000}
              aria-invalid={!!errors.message}
              aria-describedby={
                errors.message ? `${id}-message-error` : undefined
              }
            />
            {errors.message && (
              <small className="field-error" id={`${id}-message-error`}>
                {errors.message}
              </small>
            )}
          </label>
        )}
      </div>
      <label className="checkbox-field">
        <input
          id={`${id}-consent`}
          name="consent"
          type="checkbox"
          aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
        />
        <span>
          {kind === "subscribe"
            ? "I would like to receive company news and product announcements by email."
            : kind === "interest"
              ? "I acknowledge the privacy notice for notifications about this product only."
              : "I acknowledge the privacy notice for this enquiry or application."}{" "}
          <Link href="/privacy">Read the privacy notice</Link>.
        </span>
      </label>
      {errors.consent && (
        <p className="field-error" id={`${id}-consent-error`}>
          {errors.consent}
        </p>
      )}
      <button type="submit" className="button secondary">
        {connection.enabled ? "Submit" : "Check details locally"}
      </button>
      {connection.security}
      <p role="status" className="form-status">
        {message}
      </p>
    </form>
  );
}
