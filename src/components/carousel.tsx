"use client";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Carousel({
  children,
  label,
  count,
}: {
  children: ReactNode;
  label: string;
  count: number;
}) {
  const [ref, api] = useEmblaCarousel({
    align: "start",
    loop: false,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [state, setState] = useState({
    selected: 0,
    snaps: [0],
    previous: false,
    next: false,
  });
  useEffect(() => {
    if (!api) return;
    const update = () =>
      setState({
        selected: api.selectedScrollSnap(),
        snaps: api.scrollSnapList(),
        previous: api.canScrollPrev(),
        next: api.canScrollNext(),
      });
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);
  if (!count) return <p>More products are on the way.</p>;
  return (
    <section
      className="carousel"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <div
        ref={ref}
        className="carousel-viewport"
        tabIndex={0}
        aria-label={`${label}. Use left and right arrow keys to browse.`}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            api?.scrollPrev();
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            api?.scrollNext();
          }
        }}
      >
        <div className="carousel-track">{children}</div>
      </div>
      <div className="carousel-controls">
        <span className="category" aria-live="polite">
          {state.selected + 1} / {state.snaps.length}
        </span>
        <div className="pagination">
          {state.snaps.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === state.selected ? "true" : undefined}
              onClick={() => api?.scrollTo(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="carousel-arrows">
          <button
            className="icon-button"
            aria-label="Previous slide"
            disabled={!state.previous}
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft />
          </button>
          <button
            className="icon-button"
            aria-label="Next slide"
            disabled={!state.next}
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
