import { z } from "zod";
export const colour = z.string().regex(/^#[\da-fA-F]{6}$/);
export const mediaPath = z
  .string()
  .regex(
    /^\/(?:media\/[\da-f-]{36}|(?:[\w-]+\/)*[\w .-]+\.(?:webp|avif|png|jpe?g|svg))$/,
  )
  .refine((v) => !v.includes(".."), "Invalid asset path");
const url = z
  .string()
  .url()
  .refine((v) => new URL(v).protocol === "https:", "HTTPS required");
export const themeSchema = z.object({
  backgroundType: z.enum(["solid", "gradient", "image"]).default("solid"),
  background: colour.default("#080808"),
  gradientStart: colour.default("#15171c"),
  gradientEnd: colour.default("#080808"),
  gradientAngle: z.number().min(0).max(360).default(135),
  backgroundImage: mediaPath.nullable().default(null),
  imageSize: z.enum(["cover", "contain"]).default("cover"),
  focalX: z.number().min(0).max(100).default(50),
  focalY: z.number().min(0).max(100).default(50),
  overlay: colour.default("#000000"),
  overlayOpacity: z.number().min(0).max(1).default(0.45),
  text: colour.default("#ffffff"),
  muted: colour.default("#b7b7b7"),
  accent: colour.default("#c7c9d1"),
  card: colour.default("#181818"),
  cardOpacity: z.number().min(0.1).max(1).default(0.72),
  border: colour.default("#353535"),
  button: colour.default("#ffffff"),
  buttonText: colour.default("#080808"),
  secondaryButton: z.enum(["outline", "glass"]).default("glass"),
  blur: z.number().min(0).max(32).default(16),
  radius: z.number().min(0).max(40).default(22),
  logoRadius: z.number().min(0).max(40).default(16),
  spacing: z.number().min(24).max(160).default(80),
});
export type AppTheme = z.infer<typeof themeSchema>;
export const sectionTypes = [
  "hero",
  "description",
  "artwork",
  "install",
  "screenshots",
  "features",
  "use-cases",
  "reviews",
  "feedback",
  "interest",
  "support",
  "related",
] as const;
export const sectionSchema = z.object({
  type: z.enum(sectionTypes),
  enabled: z.boolean().default(true),
  heading: z.string().max(120).default(""),
  description: z.string().max(600).default(""),
  layout: z
    .enum(["default", "minimal", "glass", "icons", "image-led", "alternating"])
    .default("default"),
});
export const defaultSections = sectionTypes.map((type) =>
  sectionSchema.parse({
    type,
    enabled: !["description", "artwork", "install"].includes(type),
  }),
);
export const reviewSchema = z.object({
  isPlaceholder: z.boolean().default(false),
  id: z.string().min(1),
  applicationId: z.string().min(1),
  username: z.string().min(1).max(100),
  text: z.string().min(1).max(3000),
  rating: z.number().int().min(1).max(5),
  source: z.string().min(1).max(120),
  date: z.iso.date().nullable().default(null),
  sourceUrl: url.nullable().default(null),
  avatar: mediaPath.nullable().default(null),
  featured: z.boolean().default(false),
  publicationStatus: z
    .enum(["draft", "published", "archived"])
    .default("draft"),
  displayOrder: z.number().int().default(0),
  permissionConfirmed: z.boolean().default(false),
  createdAt: z.string().default(""),
  updatedAt: z.string().default(""),
});
export type Review = z.infer<typeof reviewSchema>;
export function reviewVisible(
  review: Review,
  applicationId: string,
  preview = false,
) {
  return (
    review.applicationId === applicationId &&
    review.featured &&
    (review.isPlaceholder
      ? preview && review.publicationStatus === "draft"
      : review.publicationStatus === "published" && review.permissionConfirmed)
  );
}
export const reviewAppearanceSchema = z.object({
  maximum: z.number().int().min(1).max(6).default(6),
  showSource: z.boolean().default(true),
  showDate: z.boolean().default(true),
  speechTail: z.boolean().default(true),
  duration: z.number().min(0.1).max(1).default(0.4),
  starColour: colour.nullable().default(null),
  background: colour.nullable().default(null),
  text: colour.nullable().default(null),
  opacity: z.number().min(0.1).max(1).nullable().default(null),
  border: colour.nullable().default(null),
  radius: z.number().min(0).max(40).nullable().default(null),
  blur: z.number().min(0).max(32).nullable().default(null),
});
export const visibilitySchema = z.object({
  careers: z.boolean().default(false),
  about: z.boolean().default(false),
  newsletter: z.boolean().default(false),
  feedback: z.boolean().default(true),
  support: z.boolean().default(true),
  footerApps: z.boolean().default(false),
  footerCompany: z.boolean().default(false),
});
export const settingsSchema = z.object({
  visibility: visibilitySchema.default(() => visibilitySchema.parse({})),
  name: z.string().min(1).default("Youtility Software Ltd"),
  logo: mediaPath.nullable().default(null),
  logoLight: mediaPath.nullable().default(null),
  logoDark: mediaPath.nullable().default(null),
  monogram: mediaPath.nullable().default(null),
  favicon: mediaPath.nullable().default(null),
  socialImage: mediaPath.nullable().default(null),
  heroImage: mediaPath.nullable().default(null),
  logoSize: z.number().min(32).max(120).default(64),
  logoRadius: z.number().min(0).max(40).default(0),
  theme: themeSchema.default(() => themeSchema.parse({})),
  navigation: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.enum([
          "/",
          "/products",
          "/upcoming",
          "/about",
          "/careers",
          "/contact",
        ]),
      }),
    )
    .default(() =>
      [
        ["Home", "/"],
        ["Applications", "/products"],
        ["Upcoming", "/upcoming"],
        ["Company", "/about"],
        ["Careers", "/careers"],
        ["Contact", "/contact"],
      ].map(([label, href]) => ({ label, href: href as "/" })),
    ),
  copy: z.record(z.string(), z.string().max(15000)).default({}),
  businessEmail: z.string().email().default("youtilitysoftware@gmail.com"),
  registrationNumber: z.string().nullable().default(null),
  registeredOffice: z.string().nullable().default(null),
  socialLinks: z.array(z.object({ label: z.string(), url })).default([]),
});
export type SiteSettings = z.infer<typeof settingsSchema>;
export const feedbackSchema = z.object({
  productId: z.string().min(1),
  name: z.string().max(120).default(""),
  email: z.string().trim().email().max(254),
  category: z.enum([
    "General feedback",
    "Bug report",
    "Feature request",
    "Suggestion",
    "Other",
  ]),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(5000),
  version: z.string().max(50).default(""),
  consent: z.literal(true),
});
export const jobSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  department: z.string().min(1),
  location: z.string(),
  employmentType: z.string(),
  description: z.string(),
  active: z.boolean(),
});
export function contrastRatio(a: string, b: string) {
  function lum(hex: string) {
    const rgb = hex
      .slice(1)
      .match(/../g)!
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
