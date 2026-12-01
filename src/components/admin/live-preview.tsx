"use client";
import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { ApplicationExplorer } from "../explorer/application-explorer";
import { WebsiteCopyProvider } from "../website-copy";
import type { Product } from "@/lib/schemas";
import type { SiteSettings } from "@/lib/content-model";
export function LiveApplicationPreview({
  product,
  settings,
}: {
  product: Product;
  settings: SiteSettings;
}) {
  const [width, setWidth] = useState(390);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <div className="editor-preview">
      <div className="editor-preview-controls">
        <span className="category">Live preview</span>
        {[390, 768, 1200].map((w) => (
          <button
            key={w}
            onClick={() => setWidth(w)}
            aria-pressed={width === w}
          >
            {w === 390 ? "Mobile" : w === 768 ? "Tablet" : "Desktop"}
          </button>
        ))}
      </div>
      <div style={{ overflow: "auto" }}>
        <iframe
          ref={frame}
          title="Live application preview"
          style={{
            width,
            height: 650,
            border: 0,
            display: "block",
            maxWidth: "none",
          }}
          srcDoc="<!doctype html><html lang='en'><head><meta name='viewport' content='width=device-width, initial-scale=1'></head><body><div id='preview-root'></div></body></html>"
          onLoad={() => {
            const doc = frame.current?.contentDocument;
            if (!doc) return;
            document
              .querySelectorAll('link[rel="stylesheet"],style')
              .forEach((style) => doc.head.appendChild(style.cloneNode(true)));
            setBody(doc.getElementById("preview-root"));
          }}
        />
        {body &&
          createPortal(
            <WebsiteCopyProvider copy={settings.copy}>
              <ApplicationExplorer
                key={product.id}
                apps={[product]}
                initialId={product.id}
                settings={settings}
                standalone
                preview
              />
            </WebsiteCopyProvider>,
            body,
          )}
      </div>
    </div>
  );
}
