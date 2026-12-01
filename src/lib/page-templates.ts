import { appSchema, type Product } from "./schemas";
import { sectionTypes } from "./content-model";
export const pageTemplates = [
  {
    id: "showcase",
    name: "Product showcase",
    description:
      "A spacious hero, capability grid and use cases for a complete product story.",
    accent: "#b9d8c7",
    hero: "text-left",
    layout: "glass",
    sections: [
      "hero",
      "description",
      "features",
      "use-cases",
      "screenshots",
      "support",
      "related",
    ],
  },
  {
    id: "launch",
    name: "Coming soon",
    description:
      "A focused announcement with planned capabilities and an interest section.",
    accent: "#c4b5fd",
    hero: "centered",
    layout: "minimal",
    sections: ["hero", "description", "features", "interest", "related"],
  },
  {
    id: "editorial",
    name: "Editorial story",
    description:
      "Lead with the purpose, then alternate benefits and practical use cases.",
    accent: "#f3c98b",
    hero: "image-left",
    layout: "alternating",
    sections: [
      "hero",
      "description",
      "use-cases",
      "features",
      "support",
      "related",
    ],
  },
  {
    id: "compact",
    name: "Compact overview",
    description: "A concise tabbed page for visitors who want quick answers.",
    accent: "#93c5fd",
    hero: "compact",
    layout: "icons",
    sections: ["hero", "features", "use-cases", "support"],
  },
] as const;
export function createFromTemplate(
  templateId: string,
  name: string,
  id: string,
  order: number,
): Product {
  const t = pageTemplates.find((t) => t.id === templateId);
  if (!t) throw new Error("Unknown page template");
  const title = name.trim();
  if (!title) throw new Error("Enter a page name");
  return appSchema.parse({
    id,
    slug: `${
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "application"
    }-${id}`,
    name: title,
    category: "Utilities",
    shortDescription:
      "Replace this introduction with the main benefit of your application.",
    description:
      "Explain who this application is for, the problem it addresses, and what visitors can expect. Confirm all capabilities before publishing.",
    status: "in-development",
    publicationStatus: "draft",
    featured: false,
    displayOrder: order,
    logo: null,
    heroImage: null,
    themeColor: t.accent,
    theme: {
      backgroundType: "gradient",
      gradientStart: "#17212b",
      gradientEnd: "#080808",
      accent: t.accent,
    },
    heroLayout: t.hero,
    textAlign: t.hero === "centered" ? "center" : "left",
    presentation: t.id === "compact" ? "tabs" : "continuous",
    platforms: { android: null, ios: null, web: null },
    screenshots: [],
    reviews: [],
    supportEmail: null,
    privacyPolicyUrl: null,
    releaseDate: null,
    seo: {
      title: `${title} | Youtility Software`,
      description: "Add a factual search description.",
      index: false,
    },
    sections: [
      ...t.sections,
      ...sectionTypes.filter((s) => !t.sections.includes(s as never)),
    ].map((type) => ({
      type,
      enabled: t.sections.includes(type as never),
      layout: t.layout,
    })),
    features: ["Core capability", "Everyday workflow", "Useful outcome"].map(
      (title, i) => ({
        title,
        description: "Describe this planned capability and its benefit.",
        icon: ["brain", "activity", "check"][i],
        availability: "planned",
        displayOrder: i,
      }),
    ),
    useCases: [
      {
        id: `${id}-use-case`,
        title: "Who this helps",
        description:
          "Describe a real audience and the task they want to complete.",
        icon: "user",
        visible: true,
      },
    ],
  });
}
