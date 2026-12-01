import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { appsSchema } from "../src/lib/schemas";
import { settingsSchema } from "../src/lib/content-model";
async function main() {
  if (process.env.WEBSITE_SEED_APPROVED !== "true")
    throw new Error(
      "Set WEBSITE_SEED_APPROVED=true only for the approved empty website project.",
    );
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw new Error("Server credentials are required in the environment.");
  const db = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
  const existing = await db.from("applications").select("id").limit(1);
  if (existing.error) throw new Error("Apply both migrations before seeding.");
  if (existing.data?.length)
    throw new Error("Refusing to overwrite an existing portfolio.");
  const apps = appsSchema.parse(
    JSON.parse(readFileSync("src/content/apps.json", "utf8")),
  );
  const settings = settingsSchema.parse(
    JSON.parse(readFileSync("src/content/settings.json", "utf8")),
  );
  const saved = await db
    .from("applications")
    .insert(
      apps.map((app) => ({
        id: app.id,
        slug: app.slug,
        draft: { ...app, publicationStatus: "draft" },
        state: "draft",
        revision: 1,
      })),
    );
  if (saved.error)
    throw new Error(
      "Application import failed; inspect the project before retrying.",
    );
  const configuration = await db
    .from("website_settings")
    .upsert({ id: "global", draft: settings, published: settings });
  if (configuration.error)
    throw new Error(
      "Settings import failed; applications were imported. Recover settings separately.",
    );
  console.log(
    "Imported application drafts and initial public website settings. Review and publish each application in the authenticated editor.",
  );
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
