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
import type { Campaign } from "@/lib/campaigns";
import { MessageCard } from "../message-card";
import { HomeSections } from "../home-sections";
export function LiveApplicationPreview({
  product,
  settings,
  applications = [],
  home = false,
  message,
  onDismissMessage,
  fitViewport = false,
}: {
  product: Product;
  settings: SiteSettings;
  applications?: Product[];
  home?: boolean;
  message?: Campaign | null;
  onDismissMessage?: () => void;
  fitViewport?: boolean;
}) {
  const previewApps = applications.some((a) => a.id === product.id)
    ? applications.map((a) => (a.id === product.id ? product : a))
    : [...applications, product];
  const devices = [
    { label: "Mobile", width: 390, height: 844 },
    { label: "Tablet", width: 768, height: 1024 },
    { label: "Desktop", width: 1200, height: 800 },
  ];
  const [deviceIndex, setDeviceIndex] = useState(0);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [fullscreen, setFullscreen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  function exitFullscreen() {
    if (!panel.current?.matches(":modal")) return;
    panel.current.close();
    panel.current.show();
    setFullscreen(false);
    fullscreenButton.current?.focus();
  }
  function enterFullscreen() {
    if (!panel.current) return;
    // Promote the existing preview to the top layer without remounting its iframe.
    panel.current.close();
    panel.current.showModal();
    setFullscreen(true);
    fullscreenButton.current?.focus();
  }
  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [fullscreen]);
  const { width, height } = devices[deviceIndex];
  const viewport = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(390);
  const [availableHeight, setAvailableHeight] = useState(584);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = () => {
      setAvailableWidth(element.clientWidth);
      setAvailableHeight(
        fullscreen
          ? element.clientHeight
          : Math.max(240, window.innerHeight - 300),
      );
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [fullscreen]);
  const fitScale = Math.min(
    1,
    availableWidth / width,
    fitViewport || fullscreen ? availableHeight / height : 1,
  );
  const scale = zoom === "fit" ? fitScale : zoom / 100;
  const changeZoom = (delta: number) =>
    setZoom(
      Math.max(25, Math.min(200, Math.round((scale * 100) / 25) * 25 + delta)),
    );
  const [body, setBody] = useState<HTMLElement | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <dialog
      open
      ref={panel}
      className={`editor-preview${fullscreen ? " is-fullscreen" : ""}`}
      aria-label="Live website preview"
      aria-modal={fullscreen || undefined}
      onCancel={(event) => {
        event.preventDefault();
        exitFullscreen();
      }}
    >
      <div className="editor-preview-controls">
        <span className="category">Live website preview</span>
        {devices.map((device, index) => (
          <button
            key={device.label}
            type="button"
            onClick={() => setDeviceIndex(index)}
            aria-pressed={deviceIndex === index}
          >
            {device.label}
          </button>
        ))}
        <button
          ref={fullscreenButton}
          type="button"
          onClick={fullscreen ? exitFullscreen : enterFullscreen}
        >
          {fullscreen ? "Exit fullscreen" : "Fullscreen"}
        </button>
        <div
          className="preview-zoom-controls"
          role="group"
          aria-label="Preview zoom"
        >
          <button
            type="button"
            aria-label="Zoom out"
            disabled={scale <= 0.25}
            onClick={() => changeZoom(-25)}
          >
            −
          </button>
          <select
            aria-label="Preview zoom"
            value={zoom}
            onChange={(event) =>
              setZoom(
                event.target.value === "fit"
                  ? "fit"
                  : Number(event.target.value),
              )
            }
          >
            <option value="fit">Fit to screen</option>
            {[25, 50, 75, 100, 125, 150, 175, 200].map((value) => (
              <option key={value} value={value}>
                {value}%
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={scale >= 2}
            onClick={() => changeZoom(25)}
          >
            +
          </button>
          <button
            type="button"
            aria-pressed={zoom === "fit"}
            onClick={() => setZoom("fit")}
          >
            Fit to screen
          </button>
          <button
            type="button"
            aria-pressed={zoom === 100}
            onClick={() => setZoom(100)}
          >
            100%
          </button>
        </div>
      </div>
      <p className="muted">
        Unsaved edits update here immediately. Navigation stays in this preview;
        form submissions are disabled.
      </p>
      <p className="preview-size" aria-live="polite">
        {devices[deviceIndex].label} · {width} × {height} ·{" "}
        {Math.round(scale * 100)}% scale
      </p>
      <div
        className="preview-viewport"
        ref={viewport}
        style={fullscreen ? undefined : { maxHeight: availableHeight }}
        tabIndex={0}
        role="region"
        aria-label="Scrollable website preview"
      >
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
              doc.addEventListener("keydown", (event) => {
                if (
                  event.key === "Escape" &&
                  panel.current?.matches(":modal")
                ) {
                  event.preventDefault();
                  exitFullscreen();
                }
              });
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
                  {!home && (
                    <div className="container detail-heading">
                      <nav aria-label="Breadcrumb" className="breadcrumbs">
                        <Link href="/products">Applications</Link>
                        <span>/</span>
                        <span>{product.name}</span>
                      </nav>
                      <h1 className="sr-only">{product.name}</h1>
                    </div>
                  )}
                  <ApplicationExplorer
                    key={`${home ? "home" : "app"}-${product.id}`}
                    apps={previewApps}
                    initialId={product.id}
                    settings={settings}
                    standalone={!home}
                    homeHero={home}
                    preview
                  />
                  {home && (
                    <HomeSections apps={previewApps} settings={settings} />
                  )}
                </main>
                <SiteFooter
                  settings={settings}
                  applications={previewApps}
                  preview
                />
                {message && onDismissMessage && (
                  <MessageCard message={message} onClose={onDismissMessage} />
                )}
              </div>
            </WebsiteCopyProvider>,
            body,
          )}
      </div>
    </dialog>
  );
}
