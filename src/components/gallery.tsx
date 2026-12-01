"use client";
import { useRef, useState, type CSSProperties } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/schemas";
import { SafeImage } from "./safe-image";
import { Carousel } from "./carousel";
export function ScreenshotGallery({
  screenshots,
  appearance = { style: "cards", aspectRatio: "original", showCaptions: true },
}: {
  screenshots: Product["screenshots"];
  appearance?: Product["screenshotGallery"];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const trigger = useRef<HTMLButtonElement | null>(null);
  if (!screenshots.length)
    return (
      <div className="empty-gallery">
        <p className="eyebrow">A closer look</p>
        <h3>Real screens. Coming soon.</h3>
        <p>Official product screenshots will appear here when supplied.</p>
      </div>
    );
  const current = screenshots[Math.min(index, screenshots.length - 1)];
  function change(direction: number) {
    setIndex((i) => (i + direction + screenshots.length) % screenshots.length);
  }
  return (
    <div
      className={`screenshot-gallery gallery-${appearance.style}`}
      data-ratio={appearance.aspectRatio}
    >
      <Carousel label="Product screenshots" count={screenshots.length}>
        {screenshots.map((s, i) => (
          <figure
            className="carousel-slide screenshot-slide"
            key={s.image}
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
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setIndex(i);
                dialog.current?.showModal();
              }}
              aria-label={`Enlarge ${s.title || `screenshot ${i + 1}`}`}
            >
              <SafeImage
                src={s.image}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(max-width:700px) 85vw, 40vw"
              />
            </button>
            {appearance.showCaptions && (
              <figcaption>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </figcaption>
            )}
          </figure>
        ))}
      </Carousel>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Enlarged product screenshot"
        onClose={() => trigger.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") change(-1);
          if (e.key === "ArrowRight") change(1);
        }}
      >
        <div>
          <button
            className="icon-button close-dialog"
            autoFocus
            aria-label="Close screenshot"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <SafeImage
            src={current.image}
            alt={current.alt}
            width={current.width}
            height={current.height}
            sizes="90vw"
          />
          <p aria-live="polite">
            {current.title} · {index + 1} of {screenshots.length}
          </p>
          <div className="dialog-controls">
            <button
              className="icon-button"
              aria-label="Previous screenshot"
              disabled={screenshots.length < 2}
              onClick={() => change(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon-button"
              aria-label="Next screenshot"
              disabled={screenshots.length < 2}
              onClick={() => change(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
