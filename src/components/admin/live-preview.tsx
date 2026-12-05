"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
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
  const devices = [
    { label: "Mobile", width: 390, height: 844 },
    { label: "Tablet", width: 768, height: 1024 },
    { label: "Desktop", width: 1200, height: 800 },
  ];
  const [deviceIndex, setDeviceIndex] = useState(0);
  const { width, height } = devices[deviceIndex];
  const viewport = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(390);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(1, availableWidth / width);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <div className="editor-preview">
      <div className="editor-preview-controls">
        <span className="category">Live website preview</span>
        {devices.map((device, index) => (
          <button
            key={device.label}
            onClick={() => setDeviceIndex(index)}
            aria-pressed={deviceIndex === index}
          >
            {device.label}
          </button>
        ))}
      </div>
      <p className="muted">
        Unsaved edits update here immediately. Navigation stays in this preview;
        form submissions are disabled.
      </p>
      <p className="preview-size" aria-live="polite">
        {devices[deviceIndex].label} · {width} × {height} ·{" "}
        {Math.round(scale * 100)}% scale
      </p>
      <div className="preview-viewport" ref={viewport}>
        <div
          className="preview-device"
          style={{ width: width * scale, height: height * scale }}
        >
          <iframe
            ref={frame}
            title="Live application preview"
            style={{
              width,
              height,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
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
                .forEach((style) =>
                  doc.head.appendChild(style.cloneNode(true)),
                );
              setBody(doc.getElementById("preview-root"));
            }}
          />
        </div>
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
