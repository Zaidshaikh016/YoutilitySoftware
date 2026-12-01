"use client";
import Link from "next/link";
import { useState, useRef } from "react";
import { SiteHeader, SiteFooter } from "../site-chrome";
import { themeVariables, backgroundStyle } from "@/lib/theme";
import { createPortal } from "react-dom";
import { ApplicationExplorer } from "../explorer/application-explorer";
import { WebsiteCopyProvider } from "../website-copy";
import type { Product } from "@/lib/schemas";
import type { SiteSettings } from "@/lib/content-model";
export function LiveApplicationPreview({
  product,
  settings,
  applications = [],
}: {
  product: Product;
  settings: SiteSettings;
  applications?: Product[];
}) {
  const previewApps = [
    ...applications.filter((a) => a.id !== product.id),
    product,
  ];
  const [width, setWidth] = useState(390);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <div className="editor-preview">
      <div className="editor-preview-controls">
        <span className="category">Live website preview</span>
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
      <p className="muted">
        Unsaved edits update here immediately. Navigation stays in this preview;
        form submissions are disabled.
      </p>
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
            doc.addEventListener(
              "click",
              (event) => {
                if ((event.target as Element).closest?.("a")) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              },
              true,
            );
            document
              .querySelectorAll('link[rel="stylesheet"],style')
              .forEach((style) => doc.head.appendChild(style.cloneNode(true)));
            setBody(doc.getElementById("preview-root"));
          }}
        />
        {body &&
          createPortal(
            <WebsiteCopyProvider copy={settings.copy}>
              <div
                style={{
                  ...themeVariables(settings.theme),
                  ...backgroundStyle(settings.theme),
                }}
              >
                <SiteHeader settings={settings} />
                <main id="main">
                  <div className="container detail-heading">
                    <nav aria-label="Breadcrumb" className="breadcrumbs">
                      <Link href="/products">Applications</Link>
                      <span>/</span>
                      <span>{product.name}</span>
                    </nav>
                    <h1 className="sr-only">{product.name}</h1>
                  </div>
                  <ApplicationExplorer
                    key={product.id}
                    apps={previewApps}
                    initialId={product.id}
                    settings={settings}
                    standalone
                    preview
                  />
                </main>
                <SiteFooter
                  settings={settings}
                  applications={previewApps}
                  preview
                />
              </div>
            </WebsiteCopyProvider>,
            body,
          )}
      </div>
    </div>
  );
}
