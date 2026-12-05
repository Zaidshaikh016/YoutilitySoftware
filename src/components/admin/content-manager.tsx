"use client";
import { useState, useEffect } from "react";
import { pageTemplates, createFromTemplate } from "@/lib/page-templates";
import { featureIconNames } from "@/lib/icons";
import { Plus, Copy, Archive, ChevronLeft } from "lucide-react";
import { appSchema, type Product } from "@/lib/schemas";
import {
  settingsSchema,
  themeSchema,
  reviewSchema,
  reviewAppearanceSchema,
  sectionTypes,
  jobSchema,
  type SiteSettings,
} from "@/lib/content-model";
import {
  Field,
  Toggle,
  RepeatItem,
  reorder,
  ThemeEditor,
  MediaUploader,
  type MediaAsset,
} from "./fields";
import { VideoUploader } from "./video-uploader";
import { LiveApplicationPreview } from "./live-preview";
import { ReviewBubble } from "../explorer/application-explorer";
import { AppIcon } from "../products";
import { SafeImage } from "../safe-image";
import { VisibilityEditor } from "./visibility-editor";
import { CampaignManager } from "./campaign-manager";
import { AnalyticsDashboard } from "./analytics-dashboard";
type RecordRow = { document: Product; revision: number; state: string };
type Job = ReturnType<typeof jobSchema.parse>;
const menus = [
  "Dashboard",
  "Applications",
  "Media",
  "Reviews",
  "Feedback",
  "Upcoming projects",
  "Jobs",
  "Career applications",
  "Business enquiries",
  "Mailing list",
  "Registrations of interest",
  "Website settings",
  "Messages",
];
const tabs = [
  "General",
  "Branding",
  "Appearance",
  "Media",
  "Features",
  "Use cases",
  "Reviews",
  "Links",
  "Layout",
  "SEO",
];
export function ContentManager({
  initialApps,
  initialSettings,
  initialJobs,
  local,
  publishedContent,
}: {
  initialApps: RecordRow[];
  initialSettings: SiteSettings;
  initialJobs: Job[];
  local: boolean;
  publishedContent?: { applications: Product[]; settings: SiteSettings };
}) {
  const [rows, setRows] = useState(initialApps);
  const [settings, setSettings] = useState(initialSettings);
  const [jobs, setJobs] = useState(initialJobs);
  const [menu, setMenu] = useState("Applications");
  const [editing, setEditing] = useState<Product | null>(null);
  const [tab, setTab] = useState("General");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState(false);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [inbox, setInbox] = useState<Record<string, unknown>[]>([]);
  const [filter, setFilter] = useState("");
  const [templatePicker, setTemplatePicker] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function request(body: unknown) {
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(result.error ?? "Changes could not be saved.");
    return result;
  }
  function navigate(next: string) {
    if (dirty && !confirm("Discard your unsaved editor changes?")) return;
    setMenu(next);
    setEditing(null);
    setDirty(false);
    setStatus("");
    if (
      !local &&
      [
        "Media",
        "Feedback",
        "Career applications",
        "Business enquiries",
        "Mailing list",
        "Registrations of interest",
      ].includes(next)
    ) {
      fetch(`/api/admin/content?collection=${encodeURIComponent(next)}`)
        .then((r) => r.json())
        .then((data) => {
          if (next === "Media") setMedia(data.items ?? []);
          else setInbox(data.items ?? []);
        })
        .catch(() => setStatus("Could not load records."));
    }
  }
  function edit(app: Product, quick = false) {
    setEditing(structuredClone(app));
    setTab("General");
    setDirty(false);
    if (quick)
      setStatus("Quick edit: update common fields below, then save a draft.");
  }
  function patch(p: Partial<Product>) {
    setEditing((a) => (a ? { ...a, ...p } : a));
    setDirty(true);
  }
  function create() {
    const id = crypto.randomUUID();
    const app = appSchema.parse({
      id,
      slug: `application-${id.slice(0, 8)}`,
      name: "New application",
      category: "Utilities",
      shortDescription: "Describe this application.",
      description: "Add a factual product description.",
      status: "in-development",
      publicationStatus: "draft",
      featured: false,
      displayOrder: rows.length + 1,
      logo: null,
      heroImage: null,
      themeColor: "#111111",
      platforms: { android: null, ios: null, web: null },
      screenshots: [],
      features: [],
      supportEmail: null,
      privacyPolicyUrl: null,
      releaseDate: null,
      seo: {
        title: "New application | Youtility Software",
        description: "Describe this application.",
      },
    });
    setRows((r) => [...r, { document: app, revision: 0, state: "draft" }]);
    edit(app);
    setDirty(true);
  }
  async function save(publish = false) {
    if (!editing) return;
    const result = appSchema.safeParse(editing);
    if (!result.success) {
      setStatus(
        result.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("\n"),
      );
      return;
    }
    if (publish && local) {
      setStatus("Publishing is disabled in local preview.");
      return;
    }
    setBusy(true);
    try {
      const row = rows.find((r) => r.document.id === editing.id)!;
      let revision = row.revision;
      if (!local) {
        const response = await request({
          action: "save",
          document: result.data,
          revision,
        });
        revision = response.revision;
        if (publish) {
          await request({ action: "publish", id: editing.id, revision });
          revision++;
        }
      }
      setRows((r) =>
        r.map((item) =>
          item.document.id === editing.id
            ? {
                document: result.data,
                revision,
                state: publish ? "published" : item.state,
              }
            : item,
        ),
      );
      setDirty(false);
      setStatus(
        local
          ? "Local preview updated in memory only. Reloading discards it."
          : publish
            ? "Published. Public pages will use this version without redeployment."
            : "Draft saved privately.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }
  async function stateChange(row: RecordRow, state: "draft" | "archived") {
    if (
      !confirm(
        `${state === "archived" ? "Archive" : "Unpublish"} ${row.document.name}? It will be removed from public listings.`,
      )
    )
      return;
    try {
      if (!local && row.revision)
        await request({ action: "withdraw", id: row.document.id, state });
      setRows((r) =>
        r.map((a) =>
          a === row
            ? {
                ...a,
                state,
                revision: a.revision ? a.revision + 1 : 0,
                document: { ...a.document, publicationStatus: state },
              }
            : a,
        ),
      );
      setStatus(
        local
          ? "Preview state changed in memory only."
          : "Publication state updated.",
      );
    } catch (e) {
      setStatus(String(e));
    }
  }
  async function removeApplication(row: RecordRow) {
    if (
      !confirm(
        `Permanently delete ${row.document.name} and its content history? This cannot be undone. Applications with private records cannot be deleted.`,
      )
    )
      return;
    try {
      if (!local && row.revision)
        await request({
          action: "delete-application",
          id: row.document.id,
          revision: row.revision,
        });
      setRows((items) =>
        items.filter((item) => item.document.id !== row.document.id),
      );
      setStatus(
        local
          ? "Application removed from this in-memory preview only."
          : "Archived application deleted.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Deletion failed.");
    }
  }
  function duplicate(row: RecordRow) {
    const id = crypto.randomUUID();
    const app = {
      ...structuredClone(row.document),
      id,
      slug: `${row.document.slug}-copy-${id.slice(0, 4)}`,
      name: `${row.document.name} copy`,
      publicationStatus: "draft" as const,
      displayOrder: rows.length + 1,
      reviews: row.document.reviews.map((r) => ({
        ...r,
        id: crypto.randomUUID(),
        applicationId: id,
        publicationStatus: "draft" as const,
      })),
    };
    setRows((r) => [...r, { document: app, revision: 0, state: "draft" }]);
    edit(app);
    setDirty(true);
  }
  function move(index: number, direction: number) {
    setRows((r) =>
      reorder(r, index, direction).map((a, i) => ({
        ...a,
        document: { ...a.document, displayOrder: i + 1 },
      })),
    );
    setStatus(
      "Order updated locally. Use Save order to persist drafts, then publish affected applications.",
    );
  }
  async function saveOrder() {
    if (local) {
      setStatus("Order retained in this preview only.");
      return;
    }
    try {
      const next = [];
      for (const row of rows) {
        const result = await request({
          action: "save",
          document: row.document,
          revision: row.revision,
        });
        next.push({ ...row, revision: result.revision });
      }
      setRows(next);
      setStatus(
        "Order saved to drafts. Publish applications to make the new order public.",
      );
    } catch (e) {
      setStatus(String(e));
    }
  }
  function assetField(
    label: string,
    value: string | null,
    change: (v: string | null) => void,
  ) {
    return (
      <div className="editor-repeat-item">
        <Field
          label={label}
          value={value ?? ""}
          onChange={(v) => change(v || null)}
          help="Choose a centrally stored asset below, upload an image, or use a local asset path."
        />
        {value && (
          <SafeImage src={value} alt={label} width={100} height={100} />
        )}
        <MediaUploader
          disabled={local}
          multiple={false}
          onUploaded={(a) => {
            setMedia((m) => [a, ...m]);
            change(a.url);
          }}
        />
        {media.length > 0 && (
          <label className="field">
            <span>Reuse media</span>
            <select value="" onChange={(e) => change(e.target.value)}>
              <option value="">Choose an asset</option>
              {media.map((m) => (
                <option value={m.url} key={m.id}>
                  {m.original_name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    );
  }
  function updateSettings(p: Partial<SiteSettings>) {
    setSettings((s) => ({ ...s, ...p }));
    setDirty(true);
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <h2>YS / Content Manager</h2>
        {menus.map((item) => (
          <button
            className={menu === item ? "active" : ""}
            key={item}
            onClick={() => navigate(item)}
          >
            {item}
          </button>
        ))}
        {!local && (
          <button
            onClick={async () => {
              await fetch("/api/admin/auth", { method: "DELETE" });
              location.reload();
            }}
          >
            Sign out
          </button>
        )}
      </aside>
      <div className="admin-main">
        <div className="admin-toolbar">
          <div>
            <p className="eyebrow">Youtility / Content Manager</p>
            <h1>{editing ? editing.name : menu}</h1>
          </div>
          {editing ? (
            <div className="button-row">
              <button
                className="button secondary"
                onClick={() => {
                  if (!dirty || confirm("Discard unsaved changes?")) {
                    setEditing(null);
                    setDirty(false);
                  }
                }}
              >
                <ChevronLeft size={15} />
                Applications
              </button>
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => save()}
              >
                Save draft
              </button>
              <button
                className="button"
                disabled={local || busy}
                onClick={() => save(true)}
              >
                Publish changes
              </button>
            </div>
          ) : (
            <div className="button-row">
              <button
                className="button secondary"
                onClick={() => setTemplatePicker(!templatePicker)}
              >
                Page templates
              </button>
              <button className="button" onClick={create}>
                <Plus size={15} />
                Add application
              </button>
            </div>
          )}
        </div>
        {local && (
          <p className="admin-notice">
            Local development preview. Changes stay in memory; uploads, database
            saves and publication are disabled. This editor is not exposed in
            production without administrator authentication.
          </p>
        )}
        <p role="status" className="admin-status">
          {status}
        </p>
        {templatePicker && !editing && (
          <section aria-label="Page template library" className="admin-notice">
            <h2>Start with a page template</h2>
            <p>
              Customise the copy and preview your page. Templates create new
              drafts without replacing existing pages.
            </p>
            <Field
              label="New page name"
              value={templateName}
              onChange={setTemplateName}
            />
            <div className="template-grid">
              {pageTemplates.map((t) => (
                <article className="template-card" key={t.id}>
                  <div
                    className="template-swatch"
                    style={{ borderColor: t.accent }}
                    aria-hidden="true"
                  >
                    <span style={{ background: t.accent }} />
                    <div />
                    <div />
                  </div>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <p>{t.sections.length} sections</p>
                  <button
                    className="button secondary"
                    disabled={!templateName.trim()}
                    onClick={() => {
                      const app = createFromTemplate(
                        t.id,
                        templateName,
                        crypto.randomUUID(),
                        rows.length + 1,
                      );
                      setRows((r) => [
                        ...r,
                        { document: app, revision: 0, state: "draft" },
                      ]);
                      edit(app);
                      setDirty(true);
                      setTemplatePicker(false);
                      setStatus(
                        "Template draft created. Replace starter copy and review before publishing.",
                      );
                    }}
                  >
                    Use {t.name}
                  </button>
                </article>
              ))}
            </div>
            <button
              className="button secondary"
              onClick={() => setTemplatePicker(false)}
            >
              Close templates
            </button>
          </section>
        )}
        {editing ? (
          <>
            <div
              className="editor-tabs"
              role="tablist"
              aria-label="Application editor"
            >
              {tabs.map((t) => (
                <button
                  role="tab"
                  aria-selected={tab === t}
                  key={t}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              className="button secondary admin-preview-toggle"
              onClick={() => setPreview(!preview)}
            >
              {preview ? "Edit content" : "Show live preview"}
            </button>
            <div className={`editor-split ${preview ? "mobile-preview" : ""}`}>
              <div className="editor-fields" role="tabpanel">
                {tab === "General" && (
                  <>
                    <Field
                      label="Application name"
                      value={editing.name}
                      onChange={(v) => patch({ name: v })}
                    />
                    <Field
                      label="Slug"
                      value={editing.slug}
                      onChange={(v) => patch({ slug: v })}
                    />
                    <Field
                      label="Category"
                      value={editing.category}
                      onChange={(v) => patch({ category: v })}
                    />
                    <Field
                      label="Release status"
                      value={editing.status}
                      options={[
                        "released",
                        "coming-soon",
                        "in-development",
                        "beta",
                        "hidden",
                      ]}
                      onChange={(v) =>
                        patch({ status: v as Product["status"] })
                      }
                    />
                    <Field
                      label="Tagline (optional)"
                      value={editing.tagline}
                      onChange={(v) => patch({ tagline: v })}
                    />
                    <Toggle
                      label="Show tagline"
                      checked={editing.taglineVisible}
                      onChange={(v) => patch({ taglineVisible: v })}
                    />
                    <Field
                      label="Short description"
                      type="textarea"
                      value={editing.shortDescription}
                      onChange={(v) => patch({ shortDescription: v })}
                    />
                    <Field
                      label="Detailed description"
                      type="textarea"
                      value={editing.description}
                      onChange={(v) => patch({ description: v })}
                    />
                    <Field
                      label="Install badge"
                      value={editing.installBadge}
                      onChange={(v) => patch({ installBadge: v })}
                      help="Optional verified install milestone, including the platforms it covers."
                    />
                    <VideoUploader
                      key={editing.id}
                      appId={editing.id}
                      value={editing.videoUrl}
                      local={local}
                      onChange={(videoUrl) => patch({ videoUrl })}
                    />
                    <Field
                      label="Application video URL"
                      value={editing.videoUrl ?? ""}
                      onChange={(v) => patch({ videoUrl: v || null })}
                      help="Direct HTTPS MP4 or WebM clip. Appears below Application details; autoplay tries sound, then falls back to muted playback when required by the browser."
                    />
                    <Toggle
                      label="Featured application"
                      checked={editing.featured}
                      onChange={(v) => patch({ featured: v })}
                    />
                    <Toggle
                      label="Enable feedback"
                      checked={editing.feedbackEnabled}
                      onChange={(v) => patch({ feedbackEnabled: v })}
                    />
                    <Toggle
                      label="Enable registration of interest"
                      checked={editing.interestEnabled}
                      onChange={(v) => patch({ interestEnabled: v })}
                    />
                    <Field
                      label="Display order"
                      type="number"
                      value={editing.displayOrder}
                      onChange={(v) => patch({ displayOrder: Number(v) })}
                    />
                  </>
                )}
                {tab === "Branding" && (
                  <>
                    {(
                      ["logo", "logoLight", "logoDark", "heroImage"] as const
                    ).map((key) => (
                      <div key={key}>
                        {assetField(key, editing[key], (v) =>
                          patch({ [key]: v }),
                        )}
                      </div>
                    ))}
                    <Field
                      label="Logo size"
                      type="number"
                      value={editing.logoSize}
                      onChange={(v) => patch({ logoSize: Number(v) })}
                    />
                    <Field
                      label="Promotional image size"
                      type="number"
                      value={editing.artworkSize}
                      onChange={(v) => patch({ artworkSize: Number(v) })}
                    />
                  </>
                )}
                {tab === "Appearance" && (
                  <>
                    <ThemeEditor
                      value={editing.theme}
                      defaults={settings.theme}
                      onChange={(theme) => patch({ theme })}
                    />
                    {assetField(
                      "Background image",
                      editing.theme.backgroundImage ?? null,
                      (v) =>
                        patch({
                          theme: { ...editing.theme, backgroundImage: v },
                        }),
                    )}
                  </>
                )}
                {tab === "Media" && (
                  <>
                    <h2>App-store screenshots</h2>
                    <p>
                      Upload existing promotional artwork, including text
                      already on the image. Images are shown in full without
                      cropping. Drag or use the arrows to browse, and click to
                      enlarge.
                    </p>
                    <Field
                      label="Screenshot presentation"
                      value={editing.screenshotGallery.style}
                      options={["cards", "store"]}
                      onChange={(v) =>
                        patch({
                          screenshotGallery: {
                            ...editing.screenshotGallery,
                            style: v as "cards" | "store",
                          },
                        })
                      }
                      help="Choose store for a compact, edge-to-edge artwork carousel."
                    />
                    <Field
                      label="Screenshot aspect ratio"
                      value={editing.screenshotGallery.aspectRatio}
                      options={["original", "9:16", "16:9"]}
                      onChange={(v) =>
                        patch({
                          screenshotGallery: {
                            ...editing.screenshotGallery,
                            aspectRatio: v as "original" | "9:16" | "16:9",
                          },
                        })
                      }
                      help="Original preserves image proportions. 9:16 is portrait; 16:9 is landscape. Images are letterboxed, never cropped."
                    />
                    <Toggle
                      label="Show captions below screenshots"
                      checked={editing.screenshotGallery.showCaptions}
                      onChange={(v) =>
                        patch({
                          screenshotGallery: {
                            ...editing.screenshotGallery,
                            showCaptions: v,
                          },
                        })
                      }
                    />
                    <p>
                      Turn captions off when artwork contains its own headings.
                      Keep descriptive alt text for accessibility.
                    </p>

                    <MediaUploader
                      disabled={local}
                      onUploaded={(a) => {
                        setMedia((m) => [a, ...m]);
                        patch({
                          screenshots: [
                            ...editing.screenshots,
                            {
                              image: a.url,
                              title: a.original_name,
                              alt: a.alt || a.original_name,
                              description: "",
                              width: a.width,
                              height: a.height,
                            },
                          ],
                        });
                      }}
                    />
                    {editing.screenshots.map((s, i) => (
                      <RepeatItem
                        key={`${i}-${s.image}`}
                        title={s.title || `Screenshot ${i + 1}`}
                        index={i}
                        count={editing.screenshots.length}
                        onMove={(d) =>
                          patch({
                            screenshots: reorder(editing.screenshots, i, d),
                          })
                        }
                        onRemove={() =>
                          patch({
                            screenshots: editing.screenshots.filter(
                              (_, n) => n !== i,
                            ),
                          })
                        }
                      >
                        <SafeImage
                          src={s.image}
                          alt={s.alt}
                          width={100}
                          height={120}
                        />
                        {(["title", "description", "alt"] as const).map(
                          (key) => (
                            <Field
                              label={key}
                              key={key}
                              value={s[key]}
                              onChange={(v) =>
                                patch({
                                  screenshots: editing.screenshots.map(
                                    (item, n) =>
                                      n === i ? { ...item, [key]: v } : item,
                                  ),
                                })
                              }
                            />
                          ),
                        )}
                        {assetField("Replace screenshot", s.image, (v) => {
                          if (v)
                            patch({
                              screenshots: editing.screenshots.map((item, n) =>
                                n === i ? { ...item, image: v } : item,
                              ),
                            });
                        })}
                      </RepeatItem>
                    ))}
                  </>
                )}
                {tab === "Features" && (
                  <>
                    {editing.features.map((f, i) => (
                      <RepeatItem
                        title={f.title || "Feature"}
                        key={i}
                        index={i}
                        count={editing.features.length}
                        onMove={(d) =>
                          patch({
                            features: reorder(editing.features, i, d).map(
                              (x, n) => ({ ...x, displayOrder: n }),
                            ),
                          })
                        }
                        onRemove={() =>
                          patch({
                            features: editing.features.filter(
                              (_, n) => n !== i,
                            ),
                          })
                        }
                      >
                        {(["title", "description"] as const).map((key) => (
                          <Field
                            label={key}
                            key={key}
                            value={f[key]}
                            onChange={(v) =>
                              patch({
                                features: editing.features.map((x, n) =>
                                  n === i ? { ...x, [key]: v } : x,
                                ),
                              })
                            }
                          />
                        ))}
                        <Field
                          label="Availability"
                          value={f.availability}
                          options={["planned", "available"]}
                          onChange={(v) =>
                            patch({
                              features: editing.features.map((x, n) =>
                                n === i
                                  ? {
                                      ...x,
                                      availability: v as
                                        "planned" | "available",
                                    }
                                  : x,
                              ),
                            })
                          }
                        />
                        <p>Feature cards use a black-and-white tick badge.</p>
                        {(["image", "link"] as const).map((key) => (
                          <Field
                            key={key}
                            label={
                              key === "image"
                                ? "Feature image path"
                                : "Feature supporting HTTPS link"
                            }
                            value={f[key] ?? ""}
                            onChange={(v) =>
                              patch({
                                features: editing.features.map((x, n) =>
                                  n === i ? { ...x, [key]: v || null } : x,
                                ),
                              })
                            }
                          />
                        ))}
                        <Toggle
                          label="Visible"
                          checked={f.visible}
                          onChange={(v) =>
                            patch({
                              features: editing.features.map((x, n) =>
                                n === i ? { ...x, visible: v } : x,
                              ),
                            })
                          }
                        />
                      </RepeatItem>
                    ))}
                    <button
                      className="button secondary"
                      onClick={() =>
                        patch({
                          features: [
                            ...editing.features,
                            {
                              title: "",
                              description: "",
                              icon: "check",
                              availability: "planned",
                              visible: true,
                              displayOrder: editing.features.length,
                              image: null,
                              link: null,
                            },
                          ],
                        })
                      }
                    >
                      Add feature
                    </button>
                  </>
                )}
                {tab === "Use cases" && (
                  <>
                    {editing.useCases.map((u, i) => (
                      <RepeatItem
                        title={u.title || "Use case"}
                        key={u.id}
                        index={i}
                        count={editing.useCases.length}
                        onMove={(d) =>
                          patch({
                            useCases: reorder(editing.useCases, i, d).map(
                              (x, n) => ({ ...x, displayOrder: n }),
                            ),
                          })
                        }
                        onRemove={() =>
                          patch({
                            useCases: editing.useCases.filter(
                              (_, n) => n !== i,
                            ),
                          })
                        }
                      >
                        {(["title", "description"] as const).map((key) => (
                          <Field
                            label={key}
                            key={key}
                            value={u[key]}
                            onChange={(v) =>
                              patch({
                                useCases: editing.useCases.map((x, n) =>
                                  n === i ? { ...x, [key]: v } : x,
                                ),
                              })
                            }
                          />
                        ))}
                        <Field
                          label="Supporting HTTPS link"
                          value={u.link ?? ""}
                          onChange={(v) =>
                            patch({
                              useCases: editing.useCases.map((x, n) =>
                                n === i ? { ...x, link: v || null } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Use case image path"
                          value={u.image ?? ""}
                          onChange={(v) =>
                            patch({
                              useCases: editing.useCases.map((x, n) =>
                                n === i ? { ...x, image: v || null } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Use case icon"
                          value={u.icon}
                          options={featureIconNames}
                          onChange={(v) =>
                            patch({
                              useCases: editing.useCases.map((x, n) =>
                                n === i
                                  ? { ...x, icon: v as typeof u.icon }
                                  : x,
                              ),
                            })
                          }
                        />
                        <Toggle
                          label="Visible"
                          checked={u.visible}
                          onChange={(v) =>
                            patch({
                              useCases: editing.useCases.map((x, n) =>
                                n === i ? { ...x, visible: v } : x,
                              ),
                            })
                          }
                        />
                      </RepeatItem>
                    ))}
                    <button
                      className="button secondary"
                      onClick={() =>
                        patch({
                          useCases: [
                            ...editing.useCases,
                            {
                              id: crypto.randomUUID(),
                              title: "",
                              description: "",
                              icon: "check",
                              image: null,
                              link: null,
                              visible: true,
                              displayOrder: editing.useCases.length,
                            },
                          ],
                        })
                      }
                    >
                      Add use case
                    </button>
                  </>
                )}
                {tab === "Reviews" && (
                  <>
                    <p className="admin-notice">
                      Add genuine reviews only. Preserve original wording and
                      rating; confirm the basis for republication. Design
                      placeholders are labelled and cannot be published.
                    </p>
                    <Field
                      label="Maximum featured reviews"
                      type="number"
                      value={editing.reviewAppearance.maximum}
                      onChange={(v) => {
                        if (Number(v) >= 1 && Number(v) <= 6)
                          patch({
                            reviewAppearance: {
                              ...editing.reviewAppearance,
                              maximum: Number(v),
                            },
                          });
                      }}
                    />
                    {(["showSource", "showDate", "speechTail"] as const).map(
                      (key) => (
                        <Toggle
                          key={key}
                          label={key}
                          checked={editing.reviewAppearance[key]}
                          onChange={(v) =>
                            patch({
                              reviewAppearance: {
                                ...editing.reviewAppearance,
                                [key]: v,
                              },
                            })
                          }
                        />
                      ),
                    )}
                    {(
                      ["background", "text", "border", "starColour"] as const
                    ).map((key) => (
                      <label className="field" key={key}>
                        <span>Review {key} (optional override)</span>
                        <div className="colour-field">
                          <input
                            type="color"
                            value={editing.reviewAppearance[key] ?? "#ffffff"}
                            onChange={(e) =>
                              patch({
                                reviewAppearance: {
                                  ...editing.reviewAppearance,
                                  [key]: e.target.value,
                                },
                              })
                            }
                          />
                          <button
                            className="admin-inline-button"
                            onClick={() =>
                              patch({
                                reviewAppearance: {
                                  ...editing.reviewAppearance,
                                  [key]: null,
                                },
                              })
                            }
                          >
                            Inherit
                          </button>
                        </div>
                      </label>
                    ))}
                    {(["opacity", "radius", "blur", "duration"] as const).map(
                      (key) => (
                        <Field
                          key={key}
                          type="number"
                          label={`Review ${key}`}
                          value={editing.reviewAppearance[key] ?? ""}
                          onChange={(v) => {
                            const next = {
                              ...editing.reviewAppearance,
                              [key]:
                                v === "" && key !== "duration"
                                  ? null
                                  : Number(v),
                            };
                            if (reviewAppearanceSchema.safeParse(next).success)
                              patch({ reviewAppearance: next });
                          }}
                        />
                      ),
                    )}
                    {editing.reviews.map((r, i) => (
                      <RepeatItem
                        title={r.username || "Review"}
                        key={r.id}
                        index={i}
                        count={editing.reviews.length}
                        onMove={(d) =>
                          patch({
                            reviews: reorder(editing.reviews, i, d).map(
                              (x, n) => ({ ...x, displayOrder: n }),
                            ),
                          })
                        }
                        onRemove={() =>
                          patch({
                            reviews: editing.reviews.filter((_, n) => n !== i),
                          })
                        }
                      >
                        {(["username", "text", "source"] as const).map(
                          (key) => (
                            <Field
                              key={key}
                              label={
                                key === "text" ? "Original review text" : key
                              }
                              type={key === "text" ? "textarea" : "text"}
                              value={r[key]}
                              onChange={(v) =>
                                patch({
                                  reviews: editing.reviews.map((x, n) =>
                                    n === i ? { ...x, [key]: v } : x,
                                  ),
                                })
                              }
                            />
                          ),
                        )}
                        <Field
                          label="Star rating"
                          value={r.rating}
                          options={["1", "2", "3", "4", "5"]}
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i ? { ...x, rating: Number(v) } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Original date"
                          type="date"
                          value={r.date ?? ""}
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i ? { ...x, date: v || null } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Source URL"
                          value={r.sourceUrl ?? ""}
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i ? { ...x, sourceUrl: v || null } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Publication status"
                          value={r.publicationStatus}
                          options={
                            r.isPlaceholder
                              ? ["draft", "archived"]
                              : ["draft", "published", "archived"]
                          }
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i
                                  ? {
                                      ...x,
                                      publicationStatus:
                                        v as typeof r.publicationStatus,
                                    }
                                  : x,
                              ),
                            })
                          }
                        />
                        <Toggle
                          label="Featured review"
                          checked={r.featured}
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i ? { ...x, featured: v } : x,
                              ),
                            })
                          }
                        />
                        <Toggle
                          label="Genuine review and republication basis confirmed"
                          checked={r.permissionConfirmed}
                          onChange={(v) =>
                            patch({
                              reviews: editing.reviews.map((x, n) =>
                                n === i
                                  ? {
                                      ...x,
                                      permissionConfirmed: r.isPlaceholder
                                        ? false
                                        : v,
                                    }
                                  : x,
                              ),
                            })
                          }
                        />
                        {r.text && r.username && (
                          <ReviewBubble
                            review={r}
                            appearance={editing.reviewAppearance}
                          />
                        )}
                      </RepeatItem>
                    ))}
                    <button
                      className="button secondary"
                      onClick={() =>
                        patch({
                          reviews: [
                            ...editing.reviews,
                            {
                              ...reviewSchema.parse({
                                id: crypto.randomUUID(),
                                applicationId: editing.id,
                                username: " ",
                                text: " ",
                                rating: 5,
                                source: " ",
                              }),
                              username: "",
                              text: "",
                              source: "",
                              displayOrder: editing.reviews.length,
                            },
                          ],
                        })
                      }
                    >
                      Add genuine review
                    </button>
                    <button
                      className="admin-inline-button"
                      onClick={() =>
                        patch({
                          reviewAppearance: reviewAppearanceSchema.parse({}),
                        })
                      }
                    >
                      Reset review appearance
                    </button>
                  </>
                )}
                {tab === "Links" && (
                  <>
                    {editing.otherLinks.map((link, i) => (
                      <RepeatItem
                        key={i}
                        title={link.label || "Additional link"}
                        index={i}
                        count={editing.otherLinks.length}
                        onMove={(d) =>
                          patch({
                            otherLinks: reorder(editing.otherLinks, i, d),
                          })
                        }
                        onRemove={() =>
                          patch({
                            otherLinks: editing.otherLinks.filter(
                              (_, n) => n !== i,
                            ),
                          })
                        }
                      >
                        <Field
                          label="Link label"
                          value={link.label}
                          onChange={(v) =>
                            patch({
                              otherLinks: editing.otherLinks.map((x, n) =>
                                n === i ? { ...x, label: v } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="HTTPS URL"
                          value={link.url}
                          onChange={(v) =>
                            patch({
                              otherLinks: editing.otherLinks.map((x, n) =>
                                n === i ? { ...x, url: v } : x,
                              ),
                            })
                          }
                        />
                      </RepeatItem>
                    ))}
                    <button
                      className="button secondary"
                      onClick={() =>
                        patch({
                          otherLinks: [
                            ...editing.otherLinks,
                            { label: "", url: "" },
                          ],
                        })
                      }
                    >
                      Add installation link
                    </button>
                    {(["android", "ios", "web"] as const).map((key) => (
                      <Field
                        key={key}
                        label={
                          key === "android"
                            ? "Google Play URL"
                            : key === "ios"
                              ? "App Store URL"
                              : "Web application URL"
                        }
                        value={editing.platforms[key] ?? ""}
                        onChange={(v) =>
                          patch({
                            platforms: {
                              ...editing.platforms,
                              [key]: v || null,
                            },
                          })
                        }
                      />
                    ))}
                    {(
                      ["betaUrl", "supportEmail", "privacyPolicyUrl"] as const
                    ).map((key) => (
                      <Field
                        key={key}
                        label={key}
                        value={editing[key] ?? ""}
                        onChange={(v) => patch({ [key]: v || null })}
                      />
                    ))}
                  </>
                )}
                {tab === "Layout" && (
                  <>
                    <Field
                      label="Presentation mode"
                      value={editing.presentation}
                      options={["continuous", "tabs"]}
                      onChange={(v) =>
                        patch({ presentation: v as Product["presentation"] })
                      }
                    />
                    <Field
                      label="Hero layout"
                      value={editing.heroLayout}
                      options={[
                        "text-left",
                        "image-left",
                        "centered",
                        "background",
                        "compact",
                      ]}
                      onChange={(v) =>
                        patch({ heroLayout: v as Product["heroLayout"] })
                      }
                    />
                    <Field
                      label="Text alignment"
                      value={editing.textAlign}
                      options={["left", "center", "right"]}
                      onChange={(v) =>
                        patch({ textAlign: v as Product["textAlign"] })
                      }
                    />
                    {editing.sections.map((s, i) => (
                      <RepeatItem
                        title={s.type}
                        key={s.type}
                        index={i}
                        count={editing.sections.length}
                        onMove={(d) =>
                          patch({ sections: reorder(editing.sections, i, d) })
                        }
                        onRemove={() =>
                          patch({
                            sections: editing.sections.filter(
                              (_, n) => n !== i,
                            ),
                          })
                        }
                      >
                        <Toggle
                          label="Section enabled"
                          checked={s.enabled}
                          onChange={(v) =>
                            patch({
                              sections: editing.sections.map((x, n) =>
                                n === i ? { ...x, enabled: v } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Section heading"
                          value={s.heading}
                          onChange={(v) =>
                            patch({
                              sections: editing.sections.map((x, n) =>
                                n === i ? { ...x, heading: v } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Section description"
                          value={s.description}
                          onChange={(v) =>
                            patch({
                              sections: editing.sections.map((x, n) =>
                                n === i ? { ...x, description: v } : x,
                              ),
                            })
                          }
                        />
                        <Field
                          label="Layout preset"
                          value={s.layout}
                          options={[
                            "default",
                            "minimal",
                            "glass",
                            "icons",
                            "image-led",
                            "alternating",
                          ]}
                          onChange={(v) =>
                            patch({
                              sections: editing.sections.map((x, n) =>
                                n === i
                                  ? { ...x, layout: v as typeof s.layout }
                                  : x,
                              ),
                            })
                          }
                        />
                      </RepeatItem>
                    ))}
                    <label className="field">
                      <span>Add a section</span>
                      <select
                        value=""
                        onChange={(e) =>
                          patch({
                            sections: [
                              ...editing.sections,
                              {
                                type: e.target
                                  .value as (typeof sectionTypes)[number],
                                heading: "",
                                description: "",
                                layout: "default",
                                enabled: true,
                              },
                            ],
                          })
                        }
                      >
                        <option value="">Choose section</option>
                        {sectionTypes
                          .filter(
                            (t) => !editing.sections.some((s) => s.type === t),
                          )
                          .map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                      </select>
                    </label>
                  </>
                )}
                {tab === "SEO" && (
                  <>
                    {(["title", "description", "canonical"] as const).map(
                      (key) => (
                        <Field
                          key={key}
                          label={key}
                          value={editing.seo[key] ?? ""}
                          onChange={(v) =>
                            patch({
                              seo: {
                                ...editing.seo,
                                [key]: key === "canonical" ? v || null : v,
                              },
                            })
                          }
                        />
                      ),
                    )}
                    <Toggle
                      label="Allow search indexing"
                      checked={editing.seo.index}
                      onChange={(v) =>
                        patch({ seo: { ...editing.seo, index: v } })
                      }
                    />
                    {assetField(
                      "Social sharing image",
                      editing.seo.image,
                      (v) => patch({ seo: { ...editing.seo, image: v } }),
                    )}
                  </>
                )}
                <div className="button-row">
                  <button
                    className="button secondary"
                    onClick={() => save()}
                    disabled={busy}
                  >
                    Save draft
                  </button>
                  <button
                    className="admin-inline-button"
                    onClick={() => {
                      if (confirm("Discard unsaved changes?")) {
                        const original = rows.find(
                          (r) => r.document.id === editing.id,
                        );
                        if (original)
                          setEditing(structuredClone(original.document));
                        setDirty(false);
                      }
                    }}
                  >
                    Discard changes
                  </button>
                </div>
              </div>
              <LiveApplicationPreview
                product={editing}
                settings={settings}
                applications={rows
                  .filter((r) => r.state === "published")
                  .map((r) => r.document)}
              />
            </div>
          </>
        ) : menu === "Dashboard" ? (
          <AnalyticsDashboard
            local={local}
            names={Object.fromEntries(
              rows.map((r) => [r.document.id, r.document.name]),
            )}
          />
        ) : ["Applications", "Upcoming projects", "Reviews"].includes(menu) ? (
          <>
            <div className="admin-toolbar">
              <p>Manage applications, private drafts and published versions.</p>
              <button className="admin-inline-button" onClick={saveOrder}>
                Save order
              </button>
            </div>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Application</th>
                    <th>Release</th>
                    <th>Publication</th>
                    <th>Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .filter(
                      (r) =>
                        menu !== "Upcoming projects" ||
                        ["coming-soon", "in-development"].includes(
                          r.document.status,
                        ),
                    )
                    .map((row, i) => (
                      <tr
                        key={row.document.id}
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text/plain", String(i))
                        }
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const from = Number(
                            e.dataTransfer.getData("text/plain"),
                          );
                          if (
                            Number.isInteger(from) &&
                            from >= 0 &&
                            from < rows.length
                          )
                            move(from, i - from);
                        }}
                      >
                        <td>
                          <AppIcon product={row.document} />
                          <div>
                            <strong>{row.document.name}</strong>
                            <small>
                              {row.document.category}
                              {row.document.featured ? " · Featured" : ""}
                            </small>
                            <small>
                              {row.document.updatedAt
                                ? new Date(
                                    row.document.updatedAt,
                                  ).toLocaleDateString("en-GB")
                                : "Draft not yet saved"}
                            </small>
                          </div>
                        </td>
                        <td>{row.document.status}</td>
                        <td>{row.state}</td>
                        <td>
                          <button
                            aria-label={`Move ${row.document.name} up`}
                            disabled={i === 0}
                            onClick={() => move(i, -1)}
                          >
                            ↑
                          </button>
                          <button
                            aria-label={`Move ${row.document.name} down`}
                            disabled={i === rows.length - 1}
                            onClick={() => move(i, 1)}
                          >
                            ↓
                          </button>
                        </td>
                        <td>
                          <button onClick={() => edit(row.document)}>
                            Edit
                          </button>
                          <button onClick={() => edit(row.document, true)}>
                            Quick edit
                          </button>
                          <button
                            aria-label={`Duplicate ${row.document.name}`}
                            onClick={() => duplicate(row)}
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            onClick={() => {
                              edit(row.document);
                              setPreview(true);
                            }}
                          >
                            Preview
                          </button>
                          {row.state === "published" && (
                            <button onClick={() => stateChange(row, "draft")}>
                              Unpublish
                            </button>
                          )}
                          {row.state === "archived" ? (
                            <>
                              <button
                                className="admin-inline-button"
                                onClick={() => removeApplication(row)}
                              >
                                Delete permanently
                              </button>
                              <button onClick={() => stateChange(row, "draft")}>
                                Restore
                              </button>
                            </>
                          ) : (
                            <button
                              aria-label={`Archive ${row.document.name}`}
                              onClick={() => stateChange(row, "archived")}
                            >
                              <Archive size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        ) : menu === "Messages" ? (
          <CampaignManager
            local={local}
            applications={
              publishedContent?.applications ?? rows.map((r) => r.document)
            }
            settings={publishedContent?.settings ?? settings}
          />
        ) : menu === "Website settings" ? (
          <div className="editor-fields settings-grid">
            <VisibilityEditor
              settings={settings}
              onChange={updateSettings}
              applications={rows.map((r) => r.document)}
            />
            <h3>Corporate identity</h3>
            <Field
              label="Company name"
              value={settings.name}
              onChange={(v) => updateSettings({ name: v })}
            />
            {(
              [
                "logo",
                "logoLight",
                "logoDark",
                "monogram",
                "favicon",
                "socialImage",
                "heroImage",
              ] as const
            ).map((key) => (
              <div key={key}>
                {assetField(key, settings[key], (v) =>
                  updateSettings({ [key]: v }),
                )}
              </div>
            ))}
            <Field
              label="Corporate logo size"
              type="number"
              value={settings.logoSize}
              onChange={(v) => updateSettings({ logoSize: Number(v) })}
            />
            <Field
              label="Corporate logo corner radius"
              type="number"
              value={settings.logoRadius}
              onChange={(v) => updateSettings({ logoRadius: Number(v) })}
            />
            <ThemeEditor
              value={settings.theme}
              defaults={themeSchema.parse({})}
              onChange={(v) => updateSettings({ theme: themeSchema.parse(v) })}
            />
            <h3>Website copy</h3>
            {Object.entries(settings.copy).map(([key, value]) => (
              <Field
                key={key}
                label={key.replace(/([A-Z])/g, " $1")}
                type="textarea"
                value={value}
                onChange={(v) =>
                  updateSettings({ copy: { ...settings.copy, [key]: v } })
                }
              />
            ))}
            <h3>Navigation</h3>
            {settings.navigation.map((n, i) => (
              <Field
                label={n.href}
                key={n.href}
                value={n.label}
                onChange={(v) =>
                  updateSettings({
                    navigation: settings.navigation.map((item, index) =>
                      index === i ? { ...item, label: v } : item,
                    ),
                  })
                }
              />
            ))}
            <h3>Social links</h3>
            {settings.socialLinks.map((link, i) => (
              <RepeatItem
                key={i}
                title={link.label || "Social link"}
                index={i}
                count={settings.socialLinks.length}
                onMove={(d) =>
                  updateSettings({
                    socialLinks: reorder(settings.socialLinks, i, d),
                  })
                }
                onRemove={() =>
                  updateSettings({
                    socialLinks: settings.socialLinks.filter((_, n) => n !== i),
                  })
                }
              >
                <Field
                  label="Social label"
                  value={link.label}
                  onChange={(v) =>
                    updateSettings({
                      socialLinks: settings.socialLinks.map((l, n) =>
                        n === i ? { ...l, label: v } : l,
                      ),
                    })
                  }
                />
                <Field
                  label="Social HTTPS URL"
                  value={link.url}
                  onChange={(v) =>
                    updateSettings({
                      socialLinks: settings.socialLinks.map((l, n) =>
                        n === i ? { ...l, url: v } : l,
                      ),
                    })
                  }
                />
              </RepeatItem>
            ))}
            <button
              className="admin-inline-button"
              onClick={() =>
                updateSettings({
                  socialLinks: [
                    ...settings.socialLinks,
                    { label: "", url: "" },
                  ],
                })
              }
            >
              Add social link
            </button>
            <Field
              label="Business email"
              value={settings.businessEmail}
              onChange={(v) => updateSettings({ businessEmail: v })}
            />
            <Field
              label="Registration number"
              value={settings.registrationNumber ?? ""}
              onChange={(v) =>
                updateSettings({ registrationNumber: v || null })
              }
            />
            <Field
              label="Registered office"
              value={settings.registeredOffice ?? ""}
              onChange={(v) => updateSettings({ registeredOffice: v || null })}
            />
            <div className="button-row">
              {[false, true].map((publish) => (
                <button
                  key={String(publish)}
                  className="button"
                  disabled={publish && local}
                  onClick={async () => {
                    const parsed = settingsSchema.safeParse(settings);
                    if (!parsed.success) {
                      setStatus(parsed.error.message);
                      return;
                    }
                    try {
                      if (!local)
                        await request({
                          action: "settings",
                          document: settings,
                          publish,
                        });
                      setDirty(false);
                      setStatus(
                        local
                          ? "Settings changed in preview memory only."
                          : publish
                            ? "Website settings published."
                            : "Settings draft saved.",
                      );
                    } catch (e) {
                      setStatus(String(e));
                    }
                  }}
                >
                  {publish ? "Publish settings" : "Save settings draft"}
                </button>
              ))}
            </div>
          </div>
        ) : menu === "Media" ? (
          <>
            <MediaUploader
              disabled={local}
              onUploaded={(asset) => setMedia((m) => [asset, ...m])}
            />
            <div className="media-grid">
              {media.map((asset) => (
                <div className="media-tile" key={asset.id}>
                  <SafeImage
                    src={asset.url}
                    alt={asset.alt}
                    width={150}
                    height={120}
                  />
                  <p>{asset.original_name}</p>
                  <button
                    className="admin-inline-button"
                    onClick={async () => {
                      if (
                        !confirm(
                          "Delete this asset? Referenced assets cannot be deleted.",
                        )
                      )
                        return;
                      try {
                        await request({ action: "delete-media", id: asset.id });
                        setMedia((m) => m.filter((a) => a.id !== asset.id));
                      } catch (e) {
                        setStatus(String(e));
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : menu === "Jobs" ? (
          <div className="editor-fields settings-grid">
            {jobs.map((job, i) => (
              <RepeatItem
                title={job.title || "Job"}
                key={job.id}
                index={i}
                count={jobs.length}
                onMove={(d) => setJobs(reorder(jobs, i, d))}
                onRemove={() => setJobs(jobs.filter((_, n) => n !== i))}
              >
                {(
                  [
                    "title",
                    "department",
                    "location",
                    "employmentType",
                    "description",
                  ] as const
                ).map((key) => (
                  <Field
                    key={key}
                    label={key}
                    value={job[key]}
                    onChange={(v) => {
                      setJobs(
                        jobs.map((j, n) => (n === i ? { ...j, [key]: v } : j)),
                      );
                      setDirty(true);
                    }}
                  />
                ))}
                <Toggle
                  label="Active vacancy (only publish a real approved role)"
                  checked={job.active}
                  onChange={(v) =>
                    setJobs(
                      jobs.map((j, n) => (n === i ? { ...j, active: v } : j)),
                    )
                  }
                />
              </RepeatItem>
            ))}
            <button
              className="button secondary"
              onClick={() =>
                setJobs([
                  ...jobs,
                  {
                    id: crypto.randomUUID(),
                    title: "",
                    department: "",
                    location: "",
                    employmentType: "Permanent",
                    description: "",
                    active: false,
                  },
                ])
              }
            >
              Add vacancy
            </button>
            <button
              className="button"
              onClick={async () => {
                try {
                  if (!local)
                    await request({ action: "jobs", documents: jobs });
                  setStatus(
                    local
                      ? "Jobs updated in preview only."
                      : "Job listings saved.",
                  );
                  setDirty(false);
                } catch (e) {
                  setStatus(String(e));
                }
              }}
            >
              Save jobs
            </button>
          </div>
        ) : (
          <>
            <Field label="Filter records" value={filter} onChange={setFilter} />
            <p className="muted">
              {local
                ? "Private records are unavailable in the local preview."
                : "Showing the latest 100 records. Private feedback is never published as a review."}
            </p>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th>Application / scope</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inbox
                    .filter((record) =>
                      JSON.stringify(record)
                        .toLowerCase()
                        .includes(filter.toLowerCase()),
                    )
                    .map((record) => (
                      <tr key={String(record.id)}>
                        <td>
                          <div>
                            <strong>
                              {String(
                                (record.data as Record<string, unknown>)
                                  ?.email ??
                                  record.email ??
                                  record.id,
                              )}
                            </strong>
                            <small>{String(record.created_at ?? "")}</small>
                            <p>
                              {String(
                                (record.data as Record<string, unknown>)
                                  ?.message ?? "",
                              )}
                            </p>
                          </div>
                        </td>
                        <td>
                          {String(
                            record.application_id ?? record.scope ?? "Company",
                          )}
                        </td>
                        <td>{String(record.status)}</td>
                        <td>
                          {menu === "Mailing list" ||
                          menu === "Registrations of interest" ? (
                            <button
                              className="admin-inline-button"
                              disabled={record.status === "unsubscribed"}
                              onClick={async () => {
                                try {
                                  await request({
                                    action: "subscription-status",
                                    id: record.id,
                                    status: "unsubscribed",
                                  });
                                  setInbox((items) =>
                                    items.map((r) =>
                                      r.id === record.id
                                        ? { ...r, status: "unsubscribed" }
                                        : r,
                                    ),
                                  );
                                } catch (e) {
                                  setStatus(String(e));
                                }
                              }}
                            >
                              Unsubscribe
                            </button>
                          ) : (
                            <select
                              aria-label="Record status"
                              value={String(record.status)}
                              onChange={async (e) => {
                                try {
                                  await request({
                                    action: "submission-status",
                                    id: record.id,
                                    status: e.target.value,
                                  });
                                  setInbox((items) =>
                                    items.map((r) =>
                                      r.id === record.id
                                        ? { ...r, status: e.target.value }
                                        : r,
                                    ),
                                  );
                                } catch (e) {
                                  setStatus(String(e));
                                }
                              }}
                            >
                              {[
                                "new",
                                "under-review",
                                "planned",
                                "resolved",
                                "archived",
                              ].map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          )}
                          {menu === "Career applications" && (
                            <button
                              className="admin-inline-button"
                              disabled={record.cv_scan_status !== "clean"}
                              onClick={() =>
                                window.open(
                                  `/api/admin/cv/${record.id}`,
                                  "_blank",
                                  "noopener",
                                )
                              }
                            >
                              Open scanned CV
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
