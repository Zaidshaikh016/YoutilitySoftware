"use client";
import { useEffect, useState } from "react";
import {
  campaignSchema,
  messageTemplates,
  type Campaign,
  matchesCampaign,
} from "@/lib/campaigns";
import { LiveApplicationPreview } from "./live-preview";
import type { Product } from "@/lib/schemas";
import type { SiteSettings } from "@/lib/content-model";
type Row = {
  id: string;
  draft: Campaign;
  published: Campaign | null;
  revision: number;
  updated_at: string;
};
export function CampaignManager({
  local,
  applications,
  settings,
}: {
  local: boolean;
  applications: Product[];
  settings: SiteSettings;
}) {
  const [previewOpen, setPreviewOpen] = useState(true);
  const [rows, setRows] = useState<Row[]>([]),
    [editing, setEditing] = useState<Campaign | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [path, setPath] = useState(
      applications[0] ? `/products/${applications[0].slug}` : "/",
    ),
    [country, setCountry] = useState("GB"),
    [metrics, setMetrics] = useState<
      { id: string; views: number; visitors: number }[]
    >([]);
  async function load() {
    try {
      const r = await fetch("/api/admin/campaigns", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw Error(j.error);
      setRows(j.items);
      const a = await fetch("/api/admin/analytics", { cache: "no-store" });
      if (a.ok) setMetrics((await a.json()).messages || []);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not load messages");
    }
  }
  useEffect(() => {
    if (!local) void Promise.resolve().then(load);
  }, [local]);
  const patch = (p: Partial<Campaign>) =>
    setEditing((e) => (e ? { ...e, ...p } : e));
  async function save(status: Campaign["status"]) {
    if (!editing) return;
    const parsed = campaignSchema.safeParse({
      ...editing,
      status,
      countries: editing.countries.map((c) => c.trim()).filter(Boolean),
      paths: editing.paths.map((p) => p.trim()).filter(Boolean),
    });
    if (!parsed.success) {
      setNotice(
        "Enter a title, message, valid page paths and two-letter country codes.",
      );
      return;
    }
    if (local) {
      setNotice("Local preview only. Connect the website to send messages.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const j = await r.json();
      if (!r.ok) throw Error(j.error);
      setEditing({ ...j.item.draft, revision: j.item.revision });
      setNotice(
        status === "active"
          ? "Message published."
          : status === "recalled"
            ? "Recalled. Open pages remove it within 15 seconds or when brought back into view."
            : "Draft saved. Any previously published version stays live until republished or recalled.",
      );
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }
  const previewProduct =
    applications.find((a) => path === `/products/${a.slug}`) ?? applications[0];
  const previewCampaign = editing
    ? {
        ...editing,
        countries: editing.countries.map((c) => c.trim()).filter(Boolean),
        paths: editing.paths.map((p) => p.trim()).filter(Boolean),
        status: "active" as const,
      }
    : null;
  return (
    <section>
      <h2>Visitor messages</h2>
      <p>
        Templates create drafts. Publish to send once per browser per send.
        Resend makes a new message; recalling removes the active message.
      </p>
      <div className="button-row">
        {messageTemplates.map((t) => (
          <button
            className="button secondary"
            key={t.name}
            onClick={() =>
              setEditing({
                id: crypto.randomUUID(),
                revision: 0,
                title: t.title,
                body: t.body,
                position: "center",
                countries: [],
                paths: [],
                status: "draft",
              })
            }
          >
            {t.name}
          </button>
        ))}
      </div>
      <p role="status">{notice}</p>
      {editing && (
        <div className="editor-fields">
          <h3>Edit message</h3>
          <label className="field">
            Title
            <input
              value={editing.title}
              maxLength={120}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </label>
          <label className="field">
            Message
            <textarea
              value={editing.body}
              maxLength={1500}
              onChange={(e) => patch({ body: e.target.value })}
            />
          </label>
          <label className="field">
            Placement
            <select
              value={editing.position}
              onChange={(e) =>
                patch({ position: e.target.value as Campaign["position"] })
              }
            >
              <option value="center">Centre</option>
              <option value="top">Top banner</option>
              <option value="bottom-right">Bottom right</option>
            </select>
          </label>
          <label className="field">
            Countries (two-letter codes, comma separated; empty = everyone)
            <input
              value={editing.countries.join(",")}
              onChange={(e) =>
                patch({
                  countries: e.target.value.toUpperCase().split(","),
                })
              }
              placeholder="GB,US"
            />
          </label>
          <label className="field">
            Page paths (comma separated; empty = all public pages)
            <input
              value={editing.paths.join(",")}
              onChange={(e) => patch({ paths: e.target.value.split(",") })}
              placeholder="/,/products/checkmate"
            />
          </label>
          <div className="button-row">
            <button
              className="button"
              disabled={busy || local}
              onClick={() => void save("draft")}
            >
              Save message draft
            </button>
            <button
              className="button"
              disabled={busy || local}
              onClick={() => void save("active")}
            >
              Publish message
            </button>
            <button
              className="button secondary"
              disabled={busy || local || !editing.revision}
              onClick={() => void save("recalled")}
            >
              Recall message
            </button>
          </div>
          <h3>Placement and targeting preview</h3>
          <button onClick={() => setPreviewOpen(true)}>
            Show preview message
          </button>
          <p>
            Preview your message on the published website. Choose a page and
            device size, then scroll inside the page to check its placement.
          </p>
          <label className="field">
            Preview page
            <select
              value={path}
              onChange={(e) => {
                setPath(e.target.value);
                setPreviewOpen(true);
              }}
            >
              <option value="/">Homepage</option>
              {applications.map((a) => (
                <option key={a.id} value={`/products/${a.slug}`}>
                  {a.name} — application page
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Preview country
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value.toUpperCase())}
              maxLength={2}
            />
          </label>
          <p>
            {matchesCampaign(previewCampaign!, path, country)
              ? "This visitor would see the message."
              : "This visitor does not match the targeting."}
          </p>
          {previewProduct ? (
            <div className="campaign-page-preview">
              <LiveApplicationPreview
                fitViewport
                product={previewProduct}
                applications={applications}
                settings={settings}
                home={path === "/"}
                message={
                  previewOpen &&
                  matchesCampaign(previewCampaign!, path, country)
                    ? editing
                    : null
                }
                onDismissMessage={() => setPreviewOpen(false)}
              />
            </div>
          ) : (
            <p>No published app pages are available to preview yet.</p>
          )}
        </div>
      )}
      <h3>Recent messages</h3>
      <button onClick={() => void load()} disabled={local || busy}>
        Refresh messages
      </button>
      {rows.map((r) => {
        const count = metrics.find((m) => m.id === r.id);
        return (
          <article className="audience-panel" key={r.id}>
            <h4>{r.draft.title}</h4>
            <p>
              {r.published
                ? "Live"
                : r.draft.status === "recalled"
                  ? "Recalled"
                  : "Draft"}{" "}
              · {new Date(r.updated_at).toLocaleString()} · {count?.views || 0}{" "}
              views · {count?.visitors || 0} unique consenting browsers
            </p>
            <button
              onClick={() => setEditing({ ...r.draft, revision: r.revision })}
            >
              Edit / recall
            </button>
            <button
              onClick={() =>
                setEditing({
                  ...r.draft,
                  id: crypto.randomUUID(),
                  revision: 0,
                  status: "draft",
                })
              }
            >
              Resend as new draft
            </button>
          </article>
        );
      })}
    </section>
  );
}
