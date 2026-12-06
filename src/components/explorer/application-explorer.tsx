"use client";
import { AppViewMarker } from "../audience-messages";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  type ReactNode,
} from "react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Star,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { HomeHero } from "../home-hero";
import { AppVideo } from "../app-video";
import { SecondaryVideo } from "../secondary-video";
import { useWebsiteCopy } from "../website-copy";
import type { Product } from "@/lib/schemas";
import {
  reviewVisible,
  type SiteSettings,
  type Review,
} from "@/lib/content-model";
import { resolveTheme, themeVariables, backgroundStyle } from "@/lib/theme";
import {
  AppIcon,
  icons,
  ProductStatus,
  StoreButtons,
  InstallBadge,
  FeatureGrid,
  AppCard,
} from "../products";
import { ScreenshotGallery } from "../gallery";
import { SafeImage } from "../safe-image";
import { FormPreview } from "../forms";
import { FeedbackForm, type FeedbackDraft } from "./feedback-form";

export function DevicePreview({
  product,
  decorative = false,
}: {
  product: Product;
  decorative?: boolean;
}) {
  const source = product.heroImage ?? product.screenshots[0]?.image;
  const artwork = product.screenshots.find((s) => s.image === source);
  if (source && artwork?.width && artwork?.height) {
    return (
      <div
        className="store-artwork-stage"
        aria-hidden={decorative || undefined}
      >
        <SafeImage
          src={source}
          alt={`${product.name} preview`}
          width={artwork.width}
          height={artwork.height}
          sizes="(max-width:760px) 80vw, 380px"
        />
      </div>
    );
  }
  return (
    <div
      className="device-stage"
      style={
        { "--artwork-size": `${product.artworkSize}px` } as React.CSSProperties
      }
      aria-hidden={decorative || undefined}
    >
      <div className="device-orbit" />
      <div className="device-frame">
        <div className="device-camera" />
        {source ? (
          <SafeImage
            src={source}
            alt={`${product.name} preview`}
            fill
            sizes="(max-width:760px) 70vw, 380px"
          />
        ) : (
          <div className="device-concept">
            <AppIcon product={product} />
            <strong>{product.name}</strong>
            {product.taglineVisible && product.tagline && (
              <span>{product.tagline}</span>
            )}
            <div className="concept-line" />
            <div className="concept-line short" />
            <span className="device-concept-label">
              Concept preview
              <br />
              Official screens coming soon
            </span>
          </div>
        )}
      </div>
      <span className="device-caption">
        {source
          ? "Product preview"
          : "Illustrative device · Not an application screenshot"}
      </span>
    </div>
  );
}
export function ApplicationCarousel({
  apps,
  activeId,
  onSelect,
  compact = false,
}: {
  apps: Product[];
  activeId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const [ref, api] = useEmblaCarousel({
    align: "start",
    containScroll: "keepSnaps",
    skipSnaps: false,
    loop: false,
    breakpoints: {
      "(prefers-reduced-motion: reduce)": { duration: 0 },
      "(max-width:760px)": { align: "center", containScroll: false },
    },
  });
  const current = useRef(activeId);
  useLayoutEffect(() => {
    current.current = activeId;
  }, [activeId]);
  const sync = useRef(false);
  useEffect(() => {
    if (!api) return;
    const select = () => {
      if (sync.current) return;
      const app = apps[api.selectedScrollSnap()];
      if (app && app.id !== current.current) onSelect(app.id);
    };
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api, apps, onSelect]);
  useEffect(() => {
    if (!api) return;
    const index = apps.findIndex((a) => a.id === activeId);
    if (index >= 0 && index !== api.selectedScrollSnap()) {
      sync.current = true;
      api.scrollTo(index, true);
      sync.current = false;
    }
  }, [activeId, apps, api]);
  const index = apps.findIndex((a) => a.id === activeId);
  return (
    <div
      className={`application-carousel ${compact ? "compact" : ""}`}
      aria-label="Application selection"
      role="region"
    >
      <div
        className="application-carousel-viewport"
        ref={ref}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            api?.scrollPrev();
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            api?.scrollNext();
          }
          if (e.key === "Home") {
            e.preventDefault();
            api?.scrollTo(0);
          }
          if (e.key === "End") {
            e.preventDefault();
            api?.scrollTo(apps.length - 1);
          }
        }}
      >
        <div className="application-carousel-track">
          {apps.map((app, i) => (
            <div className="application-carousel-slide" key={app.id}>
              <button
                className={`application-choice ${app.id === activeId ? "selected" : ""}`}
                aria-pressed={app.id === activeId}
                aria-label={`Select ${app.name}`}
                title={app.category}
                onClick={() => {
                  api?.scrollTo(i);
                  onSelect(app.id);
                }}
              >
                <AppIcon product={app} />
                <strong>{app.name}</strong>
                <span aria-hidden="true">{app.category}</span>
                <span className="choice-state" aria-hidden="true">
                  {app.id === activeId ? (
                    <>
                      <Check size={12} /> Selected
                    </>
                  ) : (
                    <ProductStatus product={app} />
                  )}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
      {!compact && (
        <div className="selection-controls">
          <span>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(apps.length).padStart(2, "0")}
          </span>
          <div className="selection-dots">
            {apps.map((a, i) => (
              <button
                aria-label={`Select application ${i + 1}`}
                aria-current={a.id === activeId ? "true" : undefined}
                key={a.id}
                onClick={() => onSelect(a.id)}
              >
                <span />
              </button>
            ))}
          </div>
          <div>
            <button
              className="icon-button"
              aria-label="Previous application"
              disabled={index <= 0}
              onClick={() => api?.scrollPrev()}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon-button"
              aria-label="Next application"
              disabled={index >= apps.length - 1}
              onClick={() => api?.scrollNext()}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export function ReviewBubble({
  review,
  appearance,
  index = 0,
}: {
  review: Review;
  appearance: Product["reviewAppearance"];
  index?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.blockquote
      className={`review-bubble ${appearance.speechTail ? "has-tail" : ""}`}
      initial={reduced ? false : { opacity: 0, y: 16, x: index % 2 ? 8 : -8 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduced ? 0 : appearance.duration }}
      style={
        {
          background: appearance.background
            ? `color-mix(in srgb, ${appearance.background} ${(appearance.opacity ?? 1) * 100}%, transparent)`
            : undefined,
          color: appearance.text ?? undefined,
          borderColor: appearance.border ?? undefined,
          "--review-tail": appearance.background ?? undefined,
          "--review-border": appearance.border ?? undefined,
          borderRadius: appearance.radius ?? undefined,
          backdropFilter:
            appearance.blur !== null ? `blur(${appearance.blur}px)` : undefined,
        } as React.CSSProperties
      }
    >
      {review.isPlaceholder && (
        <p className="category">Sample · not a customer review</p>
      )}
      <div
        className="review-rating"
        aria-label={`${review.rating} out of 5 stars`}
        style={{ color: appearance.starColour ?? undefined }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            size={15}
            fill={i < review.rating ? "currentColor" : "none"}
            aria-hidden="true"
          />
        ))}
      </div>
      <p>“{review.text}”</p>
      <footer>
        {review.avatar && (
          <SafeImage src={review.avatar} alt="" width={32} height={32} />
        )}
        <div>
          <strong>{review.username}</strong>
          <span>
            {appearance.showSource && review.source}
            {appearance.showDate && review.date && ` · ${review.date}`}
          </span>
        </div>
        {review.sourceUrl && (
          <a
            href={review.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Original review by ${review.username} (opens in a new tab)`}
          >
            <ExternalLink size={16} />
          </a>
        )}
      </footer>
    </motion.blockquote>
  );
}
export function ReviewWall({
  product,
  preview = false,
}: {
  product: Product;
  preview?: boolean;
}) {
  const reviews = product.reviews
    .filter((r) => reviewVisible(r, product.id, preview))
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, product.reviewAppearance.maximum);
  return reviews.length ? (
    <>
      <p className="section-disclaimer">
        {reviews.some((r) => r.isPlaceholder)
          ? "Design preview: sample reviews are not customer feedback and will not be published."
          : "Selected customer reviews. These do not represent an overall rating."}
      </p>
      <div className="review-wall">
        {reviews.map((review, index) => (
          <ReviewBubble
            key={`${product.id}-${review.id}`}
            review={review}
            appearance={product.reviewAppearance}
            index={index}
          />
        ))}
      </div>
    </>
  ) : null;
}
const labels: Record<string, string> = {
  hero: "Overview",
  description: "About",
  artwork: "Preview",
  install: "Get the app",
  screenshots: "Screenshots",
  features: "Features",
  "use-cases": "Use cases",
  reviews: "Reviews",
  feedback: "Feedback",
  interest: "Stay informed",
  support: "Support",
  related: "Explore more",
};
export function availableSections(app: Product, preview = false) {
  return app.sections.filter(
    (s) =>
      s.enabled &&
      (s.type !== "features" || app.features.some((f) => f.visible)) &&
      (s.type !== "use-cases" || app.useCases.some((u) => u.visible)) &&
      (s.type !== "reviews" ||
        app.reviews.some((r) => reviewVisible(r, app.id, preview))) &&
      (s.type !== "feedback" || app.feedbackEnabled) &&
      (s.type !== "interest" ||
        (app.interestEnabled &&
          ["coming-soon", "in-development"].includes(app.status))) &&
      (s.type !== "artwork" || !!app.heroImage),
  );
}
export function ApplicationHero({ product }: { product: Product }) {
  const copy = useWebsiteCopy();
  return (
    <div
      className={`application-hero layout-${product.heroLayout}${product.videoUrl ? " has-video" : ""}`}
      style={{ textAlign: product.textAlign }}
    >
      <div className="application-hero-copy">
        <AppViewMarker id={product.id} />
        <div
          className="application-kicker"
          style={
            {
              "--hero-logo-size": `${product.logoSize}px`,
            } as React.CSSProperties
          }
        >
          <AppIcon product={product} />
          <ProductStatus product={product} />
        </div>
        <p className="eyebrow">{product.category}</p>
        <h2>{product.name}</h2>
        {product.taglineVisible && product.tagline && (
          <h3>{product.tagline}</h3>
        )}
        <p>{product.shortDescription}</p>
        <InstallBadge product={product} />
        <StoreButtons product={product} />
        <div className="button-row">
          <Link className="button secondary" href={`/products/${product.slug}`}>
            {copy.applicationDetails || "Application details"}
          </Link>
          {["coming-soon", "in-development"].includes(product.status) &&
            product.interestEnabled && (
              <a className="button" href="#app-interest">
                {copy.registerInterest || "Register interest"}
              </a>
            )}
        </div>
        {product.videoUrl && (
          <AppVideo
            key={`${product.id}:${product.videoUrl}`}
            src={product.videoUrl}
            name={product.name}
          />
        )}
        {product.secondaryVideoUrl && (
          <SecondaryVideo
            key={`${product.id}:secondary:${product.secondaryVideoUrl}`}
            src={product.secondaryVideoUrl}
            title={product.secondaryVideoTitle}
          />
        )}
      </div>
      {!product.videoUrl && product.heroLayout !== "compact" && (
        <DevicePreview product={product} />
      )}
    </div>
  );
}
export function ApplicationSectionRenderer({
  product,
  type,
  apps,
  settings,
  draft,
  onDraft,
  preview,
}: {
  product: Product;
  type: string;
  apps: Product[];
  settings: SiteSettings;
  draft?: FeedbackDraft;
  onDraft?: (draft: FeedbackDraft) => void;
  preview: boolean;
}) {
  switch (type) {
    case "hero":
      return <ApplicationHero product={product} />;
    case "description":
      return (
        <div className="application-description">
          {product.description
            .split(/\r?\n\s*\r?\n/)
            .filter(Boolean)
            .map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
        </div>
      );
    case "artwork":
      return <DevicePreview product={product} />;
    case "install":
      return <StoreButtons product={product} />;
    case "screenshots":
      return product.screenshots.length ? (
        <ScreenshotGallery
          key={product.id}
          screenshots={product.screenshots}
          appearance={product.screenshotGallery}
        />
      ) : (
        <div className="empty-gallery">
          <h3>Real screens. Coming soon.</h3>
          <p>{settings.copy.noScreenshots}</p>
        </div>
      );
    case "features":
      return <FeatureGrid product={product} />;
    case "use-cases":
      return (
        <div className="feature-grid use-case-grid">
          {product.useCases
            .filter((u) => u.visible)
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((u) => (
              <article key={u.id}>
                {u.image && (
                  <SafeImage
                    src={u.image}
                    alt={u.title}
                    width={600}
                    height={400}
                  />
                )}
                {(() => {
                  const Icon = icons[u.icon];
                  return <Icon aria-hidden="true" size={24} />;
                })()}
                <h3>{u.title}</h3>
                <p>{u.description}</p>
                {u.link && (
                  <a
                    className="text-link"
                    href={u.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Learn more
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </article>
            ))}
        </div>
      );
    case "reviews":
      return <ReviewWall product={product} preview={preview} />;
    case "feedback":
      return (
        <FeedbackForm
          key={product.id}
          product={product}
          draft={draft}
          onDraft={onDraft}
          preview={preview}
        />
      );
    case "interest":
      return (
        <div className="showcase-form">
          <p>{settings.copy.interestMessage}</p>
          <FormPreview
            key={product.id}
            kind="interest"
            productId={product.id}
            forcePreview={preview}
          />
        </div>
      );
    case "support":
      return (
        <div className="support-content">
          {product.supportEmail ? (
            <a className="text-link" href={`mailto:${product.supportEmail}`}>
              Contact product support
            </a>
          ) : (
            <p>
              Dedicated support details will be added when confirmed.{" "}
              <Link href="/contact">Contact the company</Link>.
            </p>
          )}
          {product.privacyPolicyUrl && (
            <a
              className="text-link"
              href={product.privacyPolicyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Product privacy policy
            </a>
          )}
        </div>
      );
    case "related":
      return (
        <div className="product-grid related-grid">
          {apps
            .filter((a) => a.id !== product.id)
            .slice(0, 2)
            .map((a) => (
              <AppCard key={a.id} product={a} />
            ))}
        </div>
      );
    default:
      return null;
  }
}
export function ApplicationShowcase({
  product,
  apps,
  settings,
  section,
  onSection,
  draft,
  onDraft,
  preview = false,
}: {
  product: Product;
  apps: Product[];
  settings: SiteSettings;
  section: string;
  onSection: (section: string) => void;
  draft?: FeedbackDraft;
  onDraft?: (draft: FeedbackDraft) => void;
  preview?: boolean;
}) {
  const sections = availableSections(product, preview).filter(
    (s) =>
      (s.type !== "feedback" || settings.visibility.feedback) &&
      (s.type !== "support" || settings.visibility.support),
  );
  const active = sections.some((s) => s.type === section)
    ? section
    : sections[0]?.type;
  const reduced = useReducedMotion();
  return (
    <>
      <nav
        className="application-section-nav"
        aria-label={`${product.name} sections`}
        role={product.presentation === "tabs" ? "tablist" : undefined}
      >
        {sections.map((s) => (
          <button
            key={s.type}
            id={`tab-${s.type}`}
            aria-controls={
              product.presentation === "tabs" ? `app-${s.type}` : undefined
            }
            tabIndex={
              product.presentation === "tabs" && active !== s.type ? -1 : 0
            }
            onKeyDown={(e) => {
              if (
                product.presentation !== "tabs" ||
                !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)
              )
                return;
              e.preventDefault();
              const index = sections.findIndex((item) => item.type === s.type);
              const next =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? sections.length - 1
                    : (index +
                        (e.key === "ArrowRight" ? 1 : -1) +
                        sections.length) %
                      sections.length;
              onSection(sections[next].type);
              e.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>("button")
                [next]?.focus();
            }}
            role={product.presentation === "tabs" ? "tab" : undefined}
            aria-selected={
              product.presentation === "tabs" ? active === s.type : undefined
            }
            aria-current={
              product.presentation === "continuous" && active === s.type
                ? "location"
                : undefined
            }
            onClick={(event) => {
              onSection(s.type);
              if (product.presentation === "continuous")
                event.currentTarget.ownerDocument
                  .getElementById(`app-${s.type}`)
                  ?.scrollIntoView({
                    behavior: reduced ? "instant" : "smooth",
                    block: "start",
                  });
            }}
          >
            {s.heading || labels[s.type]}
          </button>
        ))}
      </nav>
      <div className="application-sections">
        {sections
          .filter(
            (s) => product.presentation === "continuous" || s.type === active,
          )
          .map((s) => (
            <section
              className={`application-section section-layout-${s.layout}`}
              id={`app-${s.type}`}
              key={`${product.id}-${s.type}`}
              data-section={s.type}
              aria-labelledby={
                product.presentation === "tabs" ? `tab-${s.type}` : undefined
              }
              role={product.presentation === "tabs" ? "tabpanel" : undefined}
            >
              <div className="container">
                {s.type !== "hero" && (
                  <div className="showcase-section-heading">
                    <p className="eyebrow">{product.name}</p>
                    <h2>{s.heading || labels[s.type]}</h2>
                    {s.description && <p>{s.description}</p>}
                  </div>
                )}
                <ApplicationSectionRenderer
                  product={product}
                  type={s.type}
                  apps={apps}
                  settings={settings}
                  draft={draft}
                  onDraft={onDraft}
                  preview={preview}
                />
              </div>
            </section>
          ))}
      </div>
    </>
  );
}
export function ApplicationExplorer({
  apps,
  settings,
  initialId,
  homeHero = false,
  standalone = false,
  preview = false,
}: {
  apps: Product[];
  settings: SiteSettings;
  initialId?: string;
  homeHero?: boolean;
  standalone?: boolean;
  preview?: boolean;
}) {
  const [activeId, setActiveId] = useState(
    () =>
      apps.find((a) => a.id === initialId || a.slug === initialId)?.id ??
      apps[0]?.id,
  );
  const [expanded, setExpanded] = useState(false);
  const [floating, setFloating] = useState(false);
  const [section, setSection] = useState("hero");
  const [drafts, setDrafts] = useState<Record<string, FeedbackDraft>>({});
  const root = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ type: string; offset: number } | null>(null);
  const reduced = useReducedMotion();
  const app = apps.find((a) => a.id === activeId) ?? apps[0];
  const select = useCallback(
    (id: string) => {
      if (!apps.some((a) => a.id === id)) return;
      const nodes = [
        ...(root.current?.querySelectorAll<HTMLElement>("[data-section]") ??
          []),
      ];
      const visible = nodes.find((n) => n.getBoundingClientRect().bottom > 160);
      if (
        picker.current &&
        picker.current.getBoundingClientRect().bottom < 100 &&
        visible
      )
        anchor.current = {
          type: visible.dataset.section!,
          offset: visible.getBoundingClientRect().top,
        };
      setActiveId(id);
      setExpanded(false);
      if (!preview && !standalone) {
        const url = new URL(location.href);
        url.searchParams.set("app", id);
        history.replaceState(null, "", url);
      }
    },
    [apps, preview, standalone],
  );
  useLayoutEffect(() => {
    if (anchor.current && root.current) {
      const previous = anchor.current;
      const node =
        root.current.querySelector<HTMLElement>(
          `[data-section="${previous.type}"]`,
        ) ?? root.current.querySelector<HTMLElement>("[data-section]");
      if (node)
        window.scrollBy({
          top: node.getBoundingClientRect().top - previous.offset,
          behavior: "instant",
        });
      anchor.current = null;
    }
  }, [activeId]);
  useEffect(() => {
    if (standalone || preview) return;
    let pickerVisible = true,
      rootVisible = false;
    const refresh = () => setFloating(!pickerVisible && rootVisible);
    const main = new IntersectionObserver(
      ([entry]) => {
        pickerVisible = entry.isIntersecting;
        refresh();
      },
      { rootMargin: "-100px 0px 0px" },
    );
    const area = new IntersectionObserver(
      ([entry]) => {
        rootVisible = entry.isIntersecting;
        refresh();
      },
      { rootMargin: "-160px 0px -90px" },
    );
    if (picker.current) main.observe(picker.current);
    if (root.current) area.observe(root.current);
    return () => {
      main.disconnect();
      area.disconnect();
    };
  }, [standalone, preview]);
  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const e = entries.find((e) => e.isIntersecting);
        if (e) setSection((e.target as HTMLElement).dataset.section ?? "hero");
      },
      { rootMargin: "-160px 0px -60%" },
    );
    root.current
      .querySelectorAll("[data-section]")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [activeId]);
  if (!app)
    return (
      <div className="container empty-state">
        Applications will appear here when published.
      </div>
    );
  const theme = resolveTheme(app.theme, settings.theme);
  const index = apps.findIndex((a) => a.id === app.id);
  return (
    <>
      {homeHero && <HomeHero product={app} settings={settings} />}
      <div
        className={`application-explorer ${standalone ? "standalone" : ""}`}
        ref={root}
        id="applications"
        data-active-application={app.id}
      >
        <div ref={picker} className="main-application-picker">
          {!standalone && (
            <div className="container">
              <div className="explorer-heading">
                <div>
                  <p className="eyebrow">{settings.copy.portfolioEyebrow}</p>
                  <h2>{settings.copy.portfolioTitle}</h2>
                </div>
                <p>{settings.copy.portfolioDescription}</p>
              </div>
              <ApplicationCarousel
                apps={apps}
                activeId={app.id}
                onSelect={select}
              />
            </div>
          )}
        </div>
        <div
          className="application-environment"
          style={themeVariables(theme)}
          data-theme-background={theme.background}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={JSON.stringify(theme)}
              className="application-background"
              style={backgroundStyle(theme)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.5 }}
              aria-hidden="true"
            >
              <div
                style={{
                  background: theme.overlay,
                  opacity:
                    theme.backgroundType === "image" ? theme.overlayOpacity : 0,
                }}
              />
            </motion.div>
          </AnimatePresence>
          <div className="environment-content">
            <p className="sr-only" aria-live="polite">
              Showing {app.name}
            </p>
            <ApplicationShowcase
              product={app}
              apps={apps}
              settings={settings}
              section={section}
              onSection={setSection}
              draft={drafts[app.id]}
              onDraft={(draft) => setDrafts((d) => ({ ...d, [app.id]: draft }))}
              preview={preview}
            />
          </div>
        </div>
        <AnimatePresence>
          {floating && apps.length > 1 && (
            <motion.aside
              className="persistent-switcher"
              aria-label="Persistent application switcher"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setExpanded(false);
              }}
            >
              <div className="switcher-bar">
                <button
                  className="icon-button"
                  aria-label="Previous application in switcher"
                  disabled={index === 0}
                  onClick={() => select(apps[index - 1].id)}
                >
                  <ChevronLeft />
                </button>
                <button
                  className="switcher-expand"
                  aria-expanded={expanded}
                  aria-controls="expanded-applications"
                  onClick={() => setExpanded(!expanded)}
                >
                  <AppIcon product={app} />
                  <span>
                    {app.name}
                    <small>Switch application</small>
                  </span>
                  <ChevronDown className={expanded ? "rotated" : ""} />
                </button>
                <button
                  className="icon-button"
                  aria-label="Next application in switcher"
                  disabled={index === apps.length - 1}
                  onClick={() => select(apps[index + 1].id)}
                >
                  <ChevronRight />
                </button>
              </div>
              {expanded && (
                <motion.div
                  id="expanded-applications"
                  className="expanded-applications"
                  initial={reduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  <ApplicationCarousel
                    compact
                    apps={apps}
                    activeId={app.id}
                    onSelect={select}
                  />
                </motion.div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}
