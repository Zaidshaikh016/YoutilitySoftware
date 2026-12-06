import { z } from "zod";
import { featureIconNames } from "./icons";
import {
  mediaPath,
  themeSchema,
  sectionSchema,
  defaultSections,
  reviewSchema,
  reviewAppearanceSchema,
} from "./content-model";

export const safeUrl = z
  .string()
  .url()
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use an HTTPS URL");
const asset = mediaPath;
export const appSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: z.string().default(""),
  taglineVisible: z.boolean().default(true),
  publicationStatus: z
    .enum(["draft", "published", "archived"])
    .default("published"),
  theme: themeSchema.partial().default({}),
  sections: z
    .array(sectionSchema)
    .refine(
      (v) => new Set(v.map((s) => s.type)).size === v.length,
      "Sections must be unique",
    )
    .default(() => defaultSections),
  presentation: z.enum(["continuous", "tabs"]).default("continuous"),
  heroLayout: z
    .enum(["text-left", "image-left", "centered", "background", "compact"])
    .default("text-left"),
  textAlign: z.enum(["left", "center", "right"]).default("left"),
  logoSize: z.number().min(32).max(160).default(64),
  artworkSize: z.number().min(200).max(700).default(460),
  logoLight: asset.nullable().default(null),
  logoDark: asset.nullable().default(null),
  useCases: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        icon: z.enum([...featureIconNames, "heart"]).default("check"),
        image: asset.nullable().default(null),
        link: safeUrl.nullable().default(null),
        visible: z.boolean().default(true),
        displayOrder: z.number().int().default(0),
      }),
    )
    .default([]),
  reviews: z
    .array(reviewSchema)
    .refine(
      (reviews) =>
        reviews.every(
          (r) =>
            !r.isPlaceholder ||
            (!r.permissionConfirmed && r.publicationStatus !== "published"),
        ),
      "Placeholder reviews must remain unapproved drafts or archived.",
    )
    .default([]),
  reviewAppearance: reviewAppearanceSchema.default(() =>
    reviewAppearanceSchema.parse({}),
  ),
  feedbackEnabled: z.boolean().default(true),
  interestEnabled: z.boolean().default(true),
  otherLinks: z
    .array(z.object({ label: z.string().min(1), url: safeUrl }))
    .default([]),
  createdAt: z.string().default(""),
  updatedAt: z.string().default(""),
  shortDescription: z.string().min(1),
  installBadge: z.string().max(100).default(""),
  videoUrl: safeUrl.nullable().default(null),
  secondaryVideoUrl: safeUrl.nullable().default(null),
  secondaryVideoTitle: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .default("Additional walkthrough"),
  description: z.string().min(1),
  category: z.string(),
  status: z.enum([
    "released",
    "coming-soon",
    "in-development",
    "beta",
    "hidden",
  ]),
  featured: z.boolean(),
  displayOrder: z.number().int(),
  logo: asset.nullable(),
  heroImage: asset.nullable(),
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  platforms: z.object({
    android: safeUrl.nullable(),
    ios: safeUrl.nullable(),
    web: safeUrl.nullable(),
  }),
  betaUrl: safeUrl.nullable().default(null),
  screenshotGallery: z
    .object({
      style: z.enum(["cards", "store"]).default("cards"),
      aspectRatio: z.enum(["original", "9:16", "16:9"]).default("original"),
      showCaptions: z.boolean().default(true),
    })
    .default(() => ({
      style: "cards" as const,
      aspectRatio: "original" as const,
      showCaptions: true,
    })),
  screenshots: z.array(
    z.object({
      image: asset,
      title: z.string(),
      description: z.string(),
      alt: z.string().min(1),
      width: z.number().positive(),
      height: z.number().positive(),
    }),
  ),
  features: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      icon: z.enum([...featureIconNames, "heart"]),
      availability: z.enum(["planned", "available"]),
      visible: z.boolean().default(true),
      displayOrder: z.number().int().default(0),
      image: asset.nullable().default(null),
      link: safeUrl.nullable().default(null),
    }),
  ),
  supportEmail: z.string().email().nullable(),
  privacyPolicyUrl: safeUrl.nullable(),
  releaseDate: z.iso.date().nullable(),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    image: asset.nullable().default(null),
    index: z.boolean().default(true),
    canonical: safeUrl.nullable().default(null),
  }),
});
export const appsSchema = z.array(appSchema).superRefine((apps, ctx) => {
  for (const key of ["id", "slug"] as const) {
    const values = new Set<string>();
    apps.forEach((app, index) => {
      if (values.has(app[key]))
        ctx.addIssue({
          code: "custom",
          path: [index, key],
          message: `Duplicate product ${key}: ${app[key]}`,
        });
      values.add(app[key]);
    });
  }
});
export type Product = z.infer<typeof appSchema>;
const email = z.string().trim().email("Enter a valid email address").max(254);
const name = z.string().trim().min(2, "Enter your full name").max(120);
const acknowledgement = z.literal(true, {
  error: "Please acknowledge the privacy notice",
});
export const subscribeSchema = z.object({
  email,
  consent: z.literal(true, { error: "Please opt in to company marketing" }),
});
export const interestSchema = z.object({
  email,
  name: z.string().trim().max(120),
  productId: z.string().min(1),
  consent: acknowledgement,
});
export const contactSchema = z.object({
  name,
  email,
  company: z.string().trim().max(160),
  category: z.enum([
    "General business enquiry",
    "Partnerships",
    "Investment and funding",
    "Licensing",
    "Consultancy",
    "Press and media",
    "Other",
  ]),
  subject: z.string().trim().min(3).max(180),
  message: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters")
    .max(5000),
  consent: acknowledgement,
});
const optionalUrl = z.union([z.literal(""), safeUrl]);
export const departments = [
  "Software Engineering",
  "Artificial Intelligence and Machine Learning",
  "Product Management",
  "UI/UX Design",
  "Marketing",
  "Business Operations",
  "Legal and Compliance",
  "Data and Analytics",
  "Consultancy",
] as const;
export const employmentTypes = [
  "Permanent",
  "Internship",
  "Freelance",
  "Consultancy",
] as const;
export const careerSchema = z.object({
  name,
  email,
  phone: z.string().trim().max(40),
  department: z.enum(departments),
  employmentType: z.enum(employmentTypes),
  linkedin: optionalUrl,
  portfolio: optionalUrl,
  message: z.string().trim().max(5000),
  consent: acknowledgement,
});
export function validateCvMetadata(file: {
  name: string;
  size: number;
  type: string;
}) {
  if (!file.size || file.size > 5 * 1024 * 1024)
    return "Choose a non-empty CV no larger than 5 MB.";
  if (
    !(/\.pdf$/i.test(file.name) && file.type === "application/pdf") &&
    !(
      /\.docx$/i.test(file.name) &&
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
  )
    return "Choose a PDF or DOCX file with the matching file type.";
  return null;
}
