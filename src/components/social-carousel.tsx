"use client";
import { useEffect, useState, type CSSProperties } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import type { SiteSettings } from "@/lib/content-model";
import {
  socialPlatforms,
  socialUrl,
  type SocialPlatform,
} from "@/lib/social-profiles";

function SocialLogo({ platform }: { platform: SocialPlatform }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {platform === "linkedin" && (
        <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.51V9.2h2.83v1.3h.04c.39-.74 1.36-1.52 2.79-1.52 2.99 0 3.58 1.97 3.58 4.53v5.24Z" />
      )}
      {platform === "instagram" && (
        <>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="17.5" cy="6.5" r="1.2" />
        </>
      )}
      {platform === "tiktok" && (
        <path d="M16.7 1h-3.6v14.6a3.1 3.1 0 1 1-2.7-3.1V8.8a6.8 6.8 0 1 0 6.3 6.8V8.2A9 9 0 0 0 22 9.9V6.3A5.4 5.4 0 0 1 16.7 1Z" />
      )}
      {platform === "x" && (
        <path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.6 22H2.4l8.2-9.4L1 2h6.4l4.5 6.8L18.9 2ZM17.7 20h1.7L6.5 3.9H4.7L17.7 20Z" />
      )}
      {platform === "github" && (
        <path d="M12 .5a12 12 0 0 0-3.79 23.38c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
      )}
    </svg>
  );
}

export function SocialCarousel({
  links,
  preview = false,
}: {
  links: SiteSettings["socialLinks"];
  preview?: boolean;
}) {
  const [ref, api] = useEmblaCarousel({
    align: "center",
    containScroll: false,
    loop: false,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);
  const active = socialPlatforms[selected];
  const href = socialUrl(links, active.id);
  return (
    <section
      id="social-media"
      className="social-section container section"
      aria-label="Social media"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Stay connected</p>
          <h2>Beyond the apps.</h2>
        </div>
        <p>Follow along for ideas, updates and what’s next.</p>
      </div>
      <div
        className="social-carousel"
        aria-roledescription="carousel"
        aria-label="Social profiles"
      >
        <div
          ref={ref}
          className="social-viewport"
          tabIndex={0}
          aria-label="Swipe or use arrow keys to browse social profiles"
          onKeyDown={(event) => {
            if (
              event.key === "ArrowLeft" ||
              event.key === "ArrowRight" ||
              event.key === "Home" ||
              event.key === "End"
            ) {
              event.preventDefault();
              if (event.key === "ArrowLeft") api?.scrollPrev();
              if (event.key === "ArrowRight") api?.scrollNext();
              if (event.key === "Home") api?.scrollTo(0);
              if (event.key === "End")
                api?.scrollTo(socialPlatforms.length - 1);
            }
          }}
        >
          <div className="social-track">
            {socialPlatforms.map((platform, index) => {
              const available = Boolean(socialUrl(links, platform.id));
              return (
                <div
                  className="social-slide"
                  key={platform.id}
                  style={
                    { "--social-colour": platform.colour } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    className={`social-choice${index === selected ? " is-selected" : ""}${available ? "" : " is-unavailable"}`}
                    aria-label={`Select ${platform.label}${available ? "" : " — not available yet"}`}
                    aria-pressed={index === selected}
                    onClick={() => api?.scrollTo(index)}
                  >
                    <span className="social-logo">
                      <SocialLogo platform={platform.id} />
                    </span>
                    <span className="social-name">{platform.label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="social-details" aria-live="polite" aria-atomic="true">
          <h3>{active.label}</h3>
          {href ? (
            <a
              className="button social-follow"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={preview ? (event) => event.preventDefault() : undefined}
            >
              Visit {active.label}
              <ArrowUpRight aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <p>Not available yet</p>
          )}
        </div>
        <div className="social-controls">
          <button
            type="button"
            className="icon-button"
            aria-label="Previous social profile"
            disabled={selected === 0}
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft />
          </button>
          <span>
            {selected + 1} / {socialPlatforms.length}
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Next social profile"
            disabled={selected === socialPlatforms.length - 1}
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
