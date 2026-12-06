"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import useEmblaCarousel from "embla-carousel-react";
import { X, ChevronLeft, ChevronRight, Maximize2, Vibrate } from "lucide-react";
import type { Product } from "@/lib/schemas";
import { SafeImage } from "./safe-image";

export function ScreenshotGallery({
  screenshots,
  appearance = { style: "cards", aspectRatio: "original", showCaptions: true },
}: {
  screenshots: Product["screenshots"];
  appearance?: Product["screenshotGallery"];
}) {
  const [viewport, api] = useEmblaCarousel({
    align: "center",
    containScroll: false,
    loop: false,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const gesture = useRef(false);
  const haptic = useRef(true);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [haptics, setHaptics] = useState(true);
  const [fill, setFill] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!api) return;
    const update = () => {
      setIndex(api.selectedScrollSnap());
      if (
        gesture.current &&
        haptic.current &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        try {
          navigator.vibrate?.(8);
        } catch {
          /* Optional hardware feedback. */
        }
      }
      gesture.current = false;
    };
    const reset = () => {
      gesture.current = false;
      setIndex(api.selectedScrollSnap());
    };
    const start = () => {
      gesture.current = true;
    };
    api.on("select", update).on("reInit", reset).on("pointerDown", start);
    return () => {
      api.off("select", update).off("reInit", reset).off("pointerDown", start);
    };
  }, [api]);
  useEffect(() => {
    if (!expanded) return;
    const body = dialog.current?.ownerDocument.body;
    if (!body) return;
    const previous = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = previous;
    };
  }, [expanded]);
  if (!screenshots.length)
    return (
      <div className="empty-gallery">
        <p className="eyebrow">A closer look</p>
        <h3>Real screens. Coming soon.</h3>
        <p>Official product screenshots will appear here when supplied.</p>
      </div>
    );
  const selected = Math.min(index, screenshots.length - 1);
  const current = screenshots[selected];
  const details = current.description || current.alt;
  function select(next: number) {
    const target = Math.max(0, Math.min(next, screenshots.length - 1));
    if (target === selected) return;
    gesture.current = true;
    api?.scrollTo(target, expanded);
  }
  function keys(e: KeyboardEvent) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      select(selected + (e.key === "ArrowLeft" ? -1 : 1));
    }
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(e.key === "Home" ? 0 : screenshots.length - 1);
    }
  }
  const arrows = (
    <>
      <button
        className="icon-button"
        aria-label="Previous screenshot"
        disabled={selected === 0}
        onClick={() => select(selected - 1)}
      >
        <ChevronLeft />
      </button>
      <span className="shot-counter">
        {selected + 1} / {screenshots.length}
      </span>
      <button
        className="icon-button"
        aria-label="Next screenshot"
        disabled={selected === screenshots.length - 1}
        onClick={() => select(selected + 1)}
      >
        <ChevronRight />
      </button>
    </>
  );
  return (
    <section
      className={`screenshot-gallery focused-gallery gallery-${appearance.style}`}
      data-ratio={appearance.aspectRatio}
      aria-label="Product screenshots"
      aria-roledescription="carousel"
      onKeyDown={keys}
    >
      <div
        ref={viewport}
        className="shot-viewport"
        tabIndex={0}
        aria-label="Swipe or use arrow keys to select a screenshot"
      >
        <div className="shot-track">
          {screenshots.map((s, i) => (
            <div
              className="shot-slide"
              key={s.image}
              data-selected={i === selected}
              style={
                {
                  "--shot-ratio":
                    appearance.aspectRatio === "9:16"
                      ? 9 / 16
                      : appearance.aspectRatio === "16:9"
                        ? 16 / 9
                        : s.width / s.height,
                } as CSSProperties
              }
            >
              <button
                className="shot-frame"
                aria-label={`Select ${s.title || `screenshot ${i + 1}`}`}
                aria-pressed={i === selected}
                tabIndex={i === selected ? 0 : -1}
                onClick={() => select(i)}
              >
                <SafeImage
                  src={s.image}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  sizes="(max-width:700px) 75vw, 600px"
                  draggable={false}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="shot-details" aria-live="polite" aria-atomic="true">
        <h3>{current.title || `Screenshot ${selected + 1}`}</h3>
        <p>{details}</p>
      </div>
      <div className="shot-toolbar">
        <div className="shot-navigation">{arrows}</div>
        <button
          className="icon-button shot-haptics"
          aria-label="Haptic feedback"
          aria-pressed={haptics}
          title="Haptic feedback on supported devices"
          onClick={() => {
            haptic.current = !haptics;
            setHaptics(!haptics);
          }}
        >
          <Vibrate />
        </button>
        <button
          ref={trigger}
          className="shot-expand"
          aria-label="Expand selected screenshot"
          onClick={() => {
            setFill(false);
            dialog.current?.showModal();
            closeButton.current?.focus();
            setExpanded(true);
          }}
        >
          <Maximize2 size={18} />
          <span>Expand</span>
        </button>
      </div>
      <dialog
        ref={dialog}
        className="lightbox screenshot-viewer"
        aria-label="Enlarged product screenshot"
        onClose={() => {
          setExpanded(false);
          trigger.current?.focus();
        }}
        onCancel={() => setExpanded(false)}
      >
        <div className="viewer-shell">
          <div className="viewer-toolbar">
            <button
              className="viewer-fit"
              aria-pressed={fill}
              onClick={() => setFill(!fill)}
            >
              {fill ? "Fit image" : "Fill screen"}
            </button>
            <span>
              {selected + 1} / {screenshots.length}
            </span>
            <button
              className="icon-button"
              ref={closeButton}
              autoFocus
              aria-label="Close screenshot"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div
            className={`viewer-image${fill ? " is-filled" : ""}`}
            onPointerDown={(e) => {
              if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0))
                return;
              swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
            onPointerUp={(e) => {
              const start = swipe.current;
              swipe.current = null;
              if (!start || start.id !== e.pointerId) return;
              const dx = e.clientX - start.x,
                dy = e.clientY - start.y;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4)
                select(selected + (dx < 0 ? 1 : -1));
            }}
          >
            <SafeImage
              src={current.image}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="100vw"
              draggable={false}
            />
          </div>
          <div className="viewer-caption" aria-live="polite">
            <strong>{current.title}</strong>
            <p>{details}</p>
          </div>
          <div className="shot-navigation viewer-navigation">{arrows}</div>
        </div>
      </dialog>
    </section>
  );
}
