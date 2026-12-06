"use client";
import { useState } from "react";
import type { SiteSettings } from "@/lib/content-model";
import type { Product } from "@/lib/schemas";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { LiveApplicationPreview } from "./live-preview";
export function VisibilityEditor({
  settings,
  onChange,
  applications,
}: {
  settings: SiteSettings;
  onChange: (patch: Partial<SiteSettings>) => void;
  applications: Product[];
}) {
  const [section, setSection] = useState("footer");
  const labels = {
    careers: "Careers",
    about: "About the company",
    newsletter: "Stay in the loop",
    feedback: "Feedback",
    support: "Support",
    footerApps: "Footer application links",
    footerCompany: "Footer company links",
  };
  return (
    <section>
      <h3>Website visibility & preview</h3>
      <p>
        Changes remain a draft until you publish settings. Hidden Careers/About
        pages also stop being publicly accessible.
      </p>
      {Object.entries(labels).map(([key, label]) => (
        <label className="admin-section-toggle" key={key}>
          <input
            type="checkbox"
            checked={settings.visibility[key as keyof typeof labels]}
            onChange={(e) =>
              onChange({
                visibility: { ...settings.visibility, [key]: e.target.checked },
              })
            }
          />
          {label}
        </label>
      ))}
      <label className="field">
        Preview section
        <select value={section} onChange={(e) => setSection(e.target.value)}>
          <option value="home">Homepage — including social media</option>
          <option value="footer">Header and footer — live components</option>
          <option value="about">About — content mock</option>
          <option value="careers">Careers — content mock</option>
          {applications.map((a) => (
            <option value={a.id} key={a.id}>
              {a.name} — live page (including feedback/support)
            </option>
          ))}
        </select>
      </label>
      {section === "home" && applications[0] ? (
        <LiveApplicationPreview
          product={applications[0]}
          settings={settings}
          applications={applications}
          home
          fitViewport
        />
      ) : section === "footer" ? (
        <div className="section-preview">
          <SiteHeader settings={settings} />
          <SiteFooter settings={settings} applications={applications} preview />
        </div>
      ) : section === "about" || section === "careers" ? (
        <div className="section-preview">
          <p className="eyebrow">
            {settings.visibility[section]
              ? "Visible after publication"
              : "Hidden / locked"}
          </p>
          <p className="eyebrow">Homepage section</p>
          <h2>
            {section === "about"
              ? settings.copy.companyTitle
              : settings.copy.careersTitle}
          </h2>
          <p>
            {section === "about"
              ? settings.copy.companyDescription
              : settings.copy.careersDescription}
          </p>
          <p className="eyebrow">Dedicated page introduction</p>
          <h2>
            {section === "about"
              ? settings.copy.aboutCopy2
              : settings.copy.careersPageTitle}
          </h2>
          <p>
            {section === "about"
              ? settings.copy.aboutCopy3
              : settings.copy.careersCopy1}
          </p>
        </div>
      ) : (
        applications.find((a) => a.id === section) && (
          <LiveApplicationPreview
            product={applications.find((a) => a.id === section)!}
            settings={settings}
            applications={applications}
          />
        )
      )}
    </section>
  );
}
