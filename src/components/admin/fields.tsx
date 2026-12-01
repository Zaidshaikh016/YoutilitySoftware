"use client";
import { useState, type ReactNode } from "react";
import { themeSchema, contrastRatio, type AppTheme } from "@/lib/content-model";
import { brandTheme } from "@/lib/theme";
export function Field({
  label,
  value,
  onChange,
  type = "text",
  options,
  help,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  options?: readonly string[];
  help?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          aria-label={label}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          aria-label={label}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}{" "}
      {help && <small>{help}</small>}
    </label>
  );
}
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="checkbox-field">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
export function RepeatItem({
  title,
  index,
  count,
  onMove,
  onRemove,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (direction: number) => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="editor-repeat-item">
      <div className="editor-repeat-toolbar">
        <strong>{title}</strong>
        <div>
          <button
            type="button"
            aria-label={`Move ${title} up`}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={`Move ${title} down`}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            ↓
          </button>
          <button
            type="button"
            aria-label={`Remove ${title}`}
            onClick={() => {
              if (
                confirm(
                  `Remove ${title}? This change is not saved until you save the draft.`,
                )
              )
                onRemove();
            }}
          >
            ×
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
export function reorder<T>(items: T[], index: number, direction: number) {
  const copy = [...items];
  const target = index + direction;
  if (target < 0 || target >= copy.length) return copy;
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
export function ThemeEditor({
  value,
  defaults,
  onChange,
}: {
  value: Partial<AppTheme>;
  defaults: AppTheme;
  onChange: (v: Partial<AppTheme>) => void;
}) {
  const theme = themeSchema.parse({ ...defaults, ...value });
  const colours = [
    "background",
    "gradientStart",
    "gradientEnd",
    "overlay",
    "text",
    "muted",
    "accent",
    "card",
    "border",
    "button",
    "buttonText",
  ] as const;
  const numbers = [
    "gradientAngle",
    "focalX",
    "focalY",
    "overlayOpacity",
    "cardOpacity",
    "blur",
    "radius",
    "logoRadius",
    "spacing",
  ] as const;
  return (
    <>
      <div className="button-row">
        <button className="admin-inline-button" onClick={() => onChange({})}>
          Inherit global theme
        </button>
        <button
          className="admin-inline-button"
          onClick={() =>
            onChange({
              background: "#f5f5f5",
              text: "#111111",
              muted: "#555555",
              card: "#ffffff",
              border: "#cccccc",
              button: "#111111",
              buttonText: "#ffffff",
            })
          }
        >
          Light preset
        </button>
        <button
          className="admin-inline-button"
          onClick={() => onChange(themeSchema.parse({}))}
        >
          Dark preset
        </button>
        <button
          className="admin-inline-button"
          onClick={() => onChange({ ...theme, ...brandTheme(theme.accent) })}
        >
          Brand colour preset
        </button>
      </div>
      <p className="muted">
        Choose an accent colour that matches your logo, then apply the Brand
        colour preset for neutral dark surfaces, subtle page lighting and a
        matching logo glow.
      </p>
      <Field
        label="Background type"
        value={theme.backgroundType}
        options={["solid", "gradient", "image"]}
        onChange={(v) =>
          onChange({
            ...value,
            backgroundType: v as AppTheme["backgroundType"],
          })
        }
      />
      {colours.map((key) => (
        <label className="field" key={key}>
          <span>
            {key.replace(/([A-Z])/g, " $1")}{" "}
            {value[key] === undefined ? "· inherited" : ""}
          </span>
          <div className="colour-field">
            <input
              type="color"
              aria-label={`${key} colour`}
              value={theme[key]}
              onChange={(e) => onChange({ ...value, [key]: e.target.value })}
            />
            <input
              aria-label={`${key} hex`}
              value={theme[key]}
              pattern="#[0-9a-fA-F]{6}"
              onChange={(e) => {
                if (/^#[0-9a-fA-F]{6}$/.test(e.target.value))
                  onChange({ ...value, [key]: e.target.value });
              }}
            />
            <button
              className="admin-inline-button"
              onClick={() => {
                const copy = { ...value };
                delete copy[key];
                onChange(copy);
              }}
            >
              Inherit
            </button>
          </div>
        </label>
      ))}
      {numbers.map((key) => (
        <Field
          key={key}
          type="number"
          label={key.replace(/([A-Z])/g, " $1")}
          value={theme[key]}
          onChange={(v) => {
            const next = { ...value, [key]: Number(v) };
            if (themeSchema.partial().safeParse(next).success) onChange(next);
          }}
        />
      ))}
      <Field
        label="Background image sizing"
        value={theme.imageSize}
        options={["cover", "contain"]}
        onChange={(v) =>
          onChange({ ...value, imageSize: v as "cover" | "contain" })
        }
      />
      <Field
        label="Secondary buttons"
        value={theme.secondaryButton}
        options={["outline", "glass"]}
        onChange={(v) =>
          onChange({ ...value, secondaryButton: v as "outline" | "glass" })
        }
      />
      {(contrastRatio(theme.text, theme.background) < 4.5 ||
        contrastRatio(theme.muted, theme.background) < 4.5 ||
        contrastRatio(theme.buttonText, theme.button) < 4.5) && (
        <p className="editor-error" role="status">
          Contrast warning: one or more text/background pairs are below 4.5:1.
          Check real backgrounds and translucent surfaces before publishing.
        </p>
      )}
      <p className="muted">
        Image and gradient backgrounds need a visual contrast review as well.
      </p>
    </>
  );
}
export function MediaUploader({
  disabled,
  onUploaded,
  multiple = true,
}: {
  disabled: boolean;
  onUploaded: (asset: MediaAsset) => void;
  multiple?: boolean;
}) {
  const [status, setStatus] = useState("");
  async function upload(files: FileList | null) {
    if (disabled || !files) return;
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) {
        setStatus("Images must be smaller than 10 MB.");
        continue;
      }
      setStatus(`Uploading ${file.name}…`);
      await new Promise<void>((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/media");
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable)
            setStatus(`Uploading ${Math.round((e.loaded / e.total) * 100)}%`);
        };
        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText);
            if (xhr.status === 200) {
              onUploaded(data.asset);
              setStatus("Uploaded to private media storage.");
            } else setStatus(data.error ?? "Upload failed");
          } catch {
            setStatus("Upload failed");
          }
          resolve();
        };
        xhr.onerror = () => {
          setStatus("Upload failed");
          resolve();
        };
        const form = new FormData();
        form.set("file", file);
        xhr.send(form);
      });
    }
  }
  return (
    <div
      className="media-dropzone"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload(e.dataTransfer.files);
      }}
    >
      <p>
        {disabled
          ? "Uploads require secure backend configuration."
          : "Drop images here, or choose files."}
      </p>
      <input
        aria-label="Upload product media"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => void upload(e.target.files)}
      />
      <p role="status">{status}</p>
    </div>
  );
}
export type MediaAsset = {
  id: string;
  url: string;
  path: string;
  width: number;
  height: number;
  alt: string;
  original_name: string;
};
