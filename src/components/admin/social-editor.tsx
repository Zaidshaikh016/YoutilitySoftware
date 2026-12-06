"use client";
import type { SiteSettings } from "@/lib/content-model";
import { socialPlatforms } from "@/lib/social-profiles";
import { SocialCarousel } from "../social-carousel";

export function SocialEditor({
  links,
  onChange,
}: {
  links: SiteSettings["socialLinks"];
  onChange: (links: SiteSettings["socialLinks"]) => void;
}) {
  return (
    <section className="social-editor">
      <h3>Social media carousel</h3>
      <p>
        Update these links when your business accounts are ready. Leave a URL
        empty to grey out that profile. Changes go live when you publish
        settings.
      </p>
      {socialPlatforms.map((platform) => (
        <label className="field" key={platform.id}>
          {platform.label} profile URL
          <input
            type="url"
            placeholder="https://"
            value={
              links.find(
                (link) => link.label.trim().toLowerCase() === platform.id,
              )?.url ?? ""
            }
            onChange={(event) => {
              const remaining = links.filter(
                (link) => link.label.trim().toLowerCase() !== platform.id,
              );
              onChange(
                event.target.value.trim()
                  ? [
                      ...remaining,
                      { label: platform.label, url: event.target.value.trim() },
                    ]
                  : remaining,
              );
            }}
          />
        </label>
      ))}
      <div className="section-preview">
        <SocialCarousel links={links} preview />
      </div>
    </section>
  );
}
