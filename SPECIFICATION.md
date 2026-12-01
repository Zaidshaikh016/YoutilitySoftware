YOUTILITY SOFTWARE LTD — COMPLETE WEBSITE UPGRADE MASTER PROMPT

1. Objective and implementation instructions

Upgrade the existing Youtility Software Ltd website into a premium, interactive, content-managed corporate software platform.

Repository: "Zaidshaikh016/YoutilitySoftware"

This is a consolidated specification incorporating Phase 1.1, the visual storyboard, dynamic application theming, persistent application navigation, simplified CRUD, reusable component architecture, speech bubble reviews and all subsequent improvements.

Do not assume any previous upgrade phase has already been implemented.

Inspect the existing repository, identify completed functionality and implement all outstanding requirements in this specification.

Preserve working functionality. Do not unnecessarily rebuild the project.

The current website feels too static, generic and visually flat. It lacks sophisticated transitions, glass effects, synchronised application content and straightforward content management.

The upgraded website must feel like a premium technology company rather than a basic corporate landing page.

The founder must be able to manage the entire application portfolio without repeatedly editing source code.

Use the supplied storyboard as a visual reference, but treat all example marketing copy, colours, imagery and product information as editable placeholders.

2. Core principles

- Reusable components.
- Simple and intuitive CRUD.
- Centralised branding.
- Centralised content management.
- Dynamic application-specific themes.
- One synchronised application selection state.
- Smooth transitions.
- Responsive design.
- Lightweight architecture.
- Secure administration.
- Minimal hardcoded content.
- No unnecessary development complexity.

Adding a new application should be a content entry task that takes minutes rather than another development session.

Routine changes must not require editing JSON, CSS, React components, TypeScript or GitHub files.

3. Technology stack

Retain the existing technology stack where appropriate.

Preferred technologies:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Motion for React
- Embla Carousel
- Lucide React
- Zod
- Supabase
- Supabase Auth
- Supabase Storage
- Resend
- Cloudflare Turnstile
- Vercel
- Playwright

Use lightweight native browser functionality where sufficient.

Use CSS custom properties for application themes.

Use CSS for simple transitions and Motion for React for more sophisticated animations.

Maintain and update:

- README.md
- AGENTS.md
- ROADMAP.md
- SPECIFICATION.md
- .env.example
- Database migrations
- Automated tests

Save this consolidated specification as SPECIFICATION.md.

4. Phase 1.1 — Complete visual redesign

Implement all original Phase 1.1 visual improvements.

The corporate website should remain predominantly black and white, with a modern, professional and premium appearance.

Take design inspiration from Apple's product presentations, Nothing's monochromatic branding, Linear's interactions and Vercel's typography.

Do not directly copy these companies.

Implement:

- Floating frosted-glass navigation.
- Backdrop blur.
- Subtle monochromatic background gradients.
- Layered glass surfaces.
- Refined translucent borders.
- Visually impactful hero composition.
- Product screenshots or device previews within the hero.
- Smooth hover animations.
- Button press feedback.
- Section entrance animations.
- Smooth page transitions.
- Animated application carousel selection.
- Animated application content switching.
- Interactive screenshot galleries.
- Fullscreen screenshot lightboxes.
- Professional typography.
- Improved spacing.
- Consistent corner radii.
- Subtle visual depth.
- Responsive layouts.

Avoid:

- Neon effects.
- Excessive gradients.
- Generic AI-generated illustrations.
- Excessive shadows.
- Excessive marketing slogans.
- Overcrowded layouts.
- Unnecessary animations.
- Generic startup templates.
- Gaming-style visual effects.

The website should feel corporate, sophisticated and carefully designed.

Default corporate colours

- Black: #000000
- White: #FFFFFF
- Dark background: #080808
- Dark surface: #111111
- Secondary dark surface: #181818
- Light surface: #F5F5F5
- Muted text: #737373
- Dark border: #292929
- Light border: #E5E5E5

These are initial defaults only and must be editable through global website settings.

5. Visual storyboard

Scene 1 — Corporate homepage

The visitor arrives at a premium corporate homepage containing:

- Floating glass navigation.
- Youtility Software logo.
- Large editable headline.
- Concise supporting description.
- Explore applications button.
- Company information button.
- Layered application previews.
- Subtle background movement.
- Smooth entrance animations.

The hero should not be excessively tall.

Visitors should be able to reach the application portfolio quickly.

Scene 2 — Application carousel

A horizontal application carousel displays the company's software portfolio.

The selected application is visually prominent.

Neighbouring applications may have subtle differences in scale, opacity and elevation.

The carousel should feel smooth and responsive on both mobile and desktop.

Scene 3 — Dynamic product environment

The entire area beneath the carousel belongs to the selected application.

It contains the selected application's branding, background, screenshots, descriptions, features, reviews, use cases, installation links and feedback.

Swiping the carousel changes this entire environment.

Scene 4 — Application content exploration

Visitors scroll through the selected application's content.

Screenshots can be swiped and expanded.

Features and use cases reveal naturally.

Customer reviews progressively appear as speech bubbles.

All content inherits the selected application's theme.

Scene 5 — Persistent application navigation

When the visitor scrolls beyond the main carousel, a compact application switcher remains accessible.

One click reveals an expandable carousel.

The visitor can switch applications without manually returning to the top of the page.

Scene 6 — Upcoming applications

Upcoming applications have individual promotional previews, descriptions, development statuses and registration of interest buttons.

Scene 7 — Careers and business enquiries

Professional recruitment and business enquiry pages use the corporate black-and-white visual identity.

Scene 8 — Content Manager

The founder accesses a protected administration dashboard.

They can create applications, replace logos, change colours, upload screenshots, edit descriptions, add reviews, rearrange sections and publish changes.

The editor includes a live preview using the actual public-facing components.

6. Corporate branding and logo management

The current corporate logo uses the following vertically centred arrangement:

YOUTILITY

YS

SOFTWARE

LTD

The final logo will be supplied separately.

Support:

- Primary corporate logo.
- Light logo variant.
- Dark logo variant.
- Compact YS monogram.
- Favicon.
- Social sharing image.
- Configurable logo size.
- Configurable logo corner radius.

Create a reusable CorporateLogo component.

Store corporate branding centrally.

Replacing the corporate logo must automatically update all relevant website locations.

Do not hardcode separate logo paths into individual pages.

Allow administrators to replace logos through a simple upload interface.

7. Editable marketing copy

All existing and previously suggested taglines are placeholders.

Do not treat them as permanent branding.

Every piece of marketing copy must be editable through the CMS.

This includes:

- Corporate headline.
- Homepage description.
- Company information.
- Application names.
- Application taglines.
- Short descriptions.
- Detailed descriptions.
- Section headings.
- Section subtitles.
- Feature descriptions.
- Use cases.
- Navigation labels.
- Button labels.
- Careers content.
- Footer content.
- Registration of interest messages.

Taglines must be optional.

If a tagline is empty or disabled, hide the component entirely without leaving unnecessary whitespace.

Prefer factual descriptions over exaggerated or generic marketing slogans.

Do not invent customer statistics, company achievements, awards, reviews or application functionality.

8. Phase 1.1 — Interactive application explorer

Replace or upgrade the existing application carousel into a fully interactive application explorer.

Create or improve:

- ApplicationExplorer
- ApplicationCarousel
- ApplicationCard
- ApplicationSwitcher
- ApplicationThemeProvider
- ApplicationShowcase
- ApplicationSectionRenderer

Maintain one authoritative active application ID.

The carousel, product showcase, persistent switcher, section navigation and application forms must all consume the same selected application state.

Do not maintain conflicting independent selection states.

When the visitor:

- Swipes the carousel.
- Drags the carousel.
- Clicks an application card.
- Uses previous or next arrows.
- Uses keyboard navigation.
- Selects an application from the persistent switcher.

The entire product showcase must update automatically.

Content that must update

- Application name.
- Logo.
- Category.
- Release status.
- Tagline.
- Description.
- Background colour.
- Background gradient.
- Background image.
- Text colours.
- Card appearance.
- Glass effects.
- Promotional assets.
- Screenshots.
- Features.
- Use cases.
- Customer reviews.
- Google Play URL.
- Apple App Store URL.
- Web application URL.
- Beta access URL.
- Feedback form.
- Registration of interest.
- Support information.
- Section visibility.
- Section ordering.

Do not update only the carousel card.

Do not require a separate confirmation click after swiping.

Do not require full page navigation or reloads.

Ensure rapid application switching cannot produce mismatched content, stale images, incorrect installation links or incorrect feedback application IDs.

9. Carousel design

Support:

- Touch swiping.
- Mouse dragging.
- Keyboard navigation.
- Previous and next controls.
- Smooth snapping.
- Responsive card sizes.
- Selected card emphasis.
- Pagination indicators.
- Optional looping.
- Accessible focus states.

Each card should contain:

- Application logo.
- Application name.
- Optional category.
- Optional release status.
- Selected-state indicator.

Use the actual selected carousel snap to determine the active application.

Do not require users to click a card after swiping to it.

Disable unnecessary controls when only one application exists.

Automatic rotation should be disabled by default because changing applications also changes the entire product environment.

If automatic rotation is supported, make it configurable and provide pause controls.

The carousel must support a growing portfolio without requiring layout changes.

10. Persistent expandable application switcher

Visitors must be able to change applications from anywhere within the application showcase.

When the original carousel scrolls out of view, display a compact sticky or floating control containing:

- Current application logo.
- Current application name.
- Previous application button.
- Next application button.
- Expand or collapse indicator.

One click should reveal the application carousel through a smooth slide-down frosted-glass panel.

On mobile, support a suitable expandable touch-friendly panel.

Allow swiping directly within the expanded carousel.

Selecting another application must:

1. Update the active application ID.
2. Synchronise the original carousel.
3. Synchronise the persistent switcher.
4. Transition the application background.
5. Update all product content.
6. Update application-specific forms.
7. Close the expanded panel where appropriate.

Preserve the current section or tab where possible.

For example, if a visitor is reading Checkmate reviews and switches to AstroLens, show AstroLens reviews if available.

If the selected application does not have that section, navigate to an appropriate available section.

Avoid unexpected scroll jumps.

Do not force visitors to return to the top.

Hide the persistent switcher outside the application showcase.

Ensure it does not obstruct the main navigation or important content.

Support an optional application URL parameter for sharing the currently selected application.

11. Dynamic application-specific environments

The corporate website shell remains predominantly black and white.

However, the entire application showcase beneath the carousel must inherit the selected application's individual visual identity.

For example:

- Checkmate could use a dark green background.
- HistorAI could use a monochromatic background.
- AstroLens could use a midnight navy background or a photograph of the night sky with white text.
- VitAI could use a light green or white background.
- Picture Perfect could use a neutral white background.
- TempoChat could use a dark purple background.

These are examples, not permanent themes.

Do not hardcode styling based on application names.

Configurable application theme properties

- Background type.
- Background colour.
- Gradient colours.
- Gradient direction.
- Background image.
- Background image position.
- Background image sizing.
- Background image focal point.
- Background overlay colour.
- Background overlay opacity.
- Primary text colour.
- Secondary text colour.
- Accent colour.
- Card background colour.
- Card opacity.
- Border colour.
- Button background colour.
- Button text colour.
- Secondary button appearance.
- Glass blur intensity.
- Component corner radius.
- Logo corner radius.
- Section spacing.

Support solid, gradient and image backgrounds.

Allow applications to inherit global defaults or override individual properties.

Use application-scoped CSS custom properties.

All reusable components must automatically inherit the selected theme.

Do not create separate stylesheets or duplicate React components for each application.

Validate theme values and prevent arbitrary CSS injection.

Warn administrators when configured text colours have insufficient contrast.

12. Background and content transitions

When switching applications:

- Smoothly transition solid background colours.
- Crossfade gradient backgrounds.
- Crossfade background images.
- Transition overlays.
- Fade and slide text.
- Transition promotional artwork.
- Update screenshot galleries.
- Update reviews.
- Update use cases.
- Update installation links.

Use layered background elements where necessary.

Avoid flashing white or black backgrounds during transitions.

Use a suitable fallback background while images load.

Preload nearby application assets selectively.

Do not download every application's high-resolution images during initial page load.

Ensure rapid switching does not leave stale content visible.

Respect reduced-motion preferences.

13. Phase 1.1 — Product showcase tabs

Retain the original Phase 1.1 requirement for reusable application content tabs.

Provide:

- Overview.
- Screenshots.
- Reviews.
- Use cases.
- Feedback.

Optionally support Features and Support.

Every tab must update when the selected application changes.

Overview should contain the application description, key features, platform availability and installation links.

Screenshots should contain an interactive image gallery.

Reviews should contain the selected application's genuine customer reviews.

Use cases should contain configurable real-world examples.

Feedback should contain an application-specific feedback form.

Reconcile tabs with the scrolling storyboard

Support two configurable presentation modes:

1. Continuous scrolling showcase with sticky section navigation.
2. Traditional tabbed showcase.

The default public experience should use continuous scrolling.

In continuous scrolling mode, clicking a tab or section navigation item smoothly navigates to the corresponding section.

Visitors must be able to encounter reviews naturally by scrolling down the page.

Do not make the Reviews tab mandatory for seeing reviews.

Both presentation modes must reuse the same section components.

14. Reusable application sections

Create a controlled registry of reusable content sections.

Supported sections:

- Application hero.
- Description.
- Promotional artwork.
- Installation links.
- Screenshot gallery.
- Feature grid.
- Use case grid.
- Customer review wall.
- Feedback form.
- Registration of interest.
- Support information.
- Related applications.

Allow administrators to:

- Enable sections.
- Disable sections.
- Reorder sections.
- Edit section headings.
- Edit section descriptions.
- Select layout presets.
- Configure supported appearance settings.

Each application can have a different arrangement of sections.

Missing content should not create empty cards, unnecessary gaps or broken interface elements.

Do not build an unrestricted website builder.

Use a controlled set of reusable components that can be configured visually.

15. Application hero

Create a reusable ApplicationHero component.

Support:

- Logo.
- Application name.
- Optional tagline.
- Description.
- Release status.
- Promotional artwork.
- Device previews.
- Screenshots.
- Installation links.
- Registration of interest.
- Learn more link.

Provide reusable layout presets:

- Text left, imagery right.
- Imagery left, text right.
- Centred presentation.
- Full-width background image.
- Compact product introduction.

Allow administrators to configure text alignment, image positioning, logo size and promotional image size.

Use actual application assets when supplied.

Do not present fictional screenshots as real application interfaces.

16. Installation links

Support:

- Google Play.
- Apple App Store.
- Web application.
- Beta access.
- Other approved platform links.

Use official store badges where appropriate.

Only display installation buttons when valid URLs are supplied.

Do not invent URLs.

Do not display broken buttons.

Upcoming applications should use registration of interest instead of unavailable installation links.

All installation links must update dynamically with the selected application.

17. Screenshot gallery

Create reusable ScreenshotGallery and ScreenshotLightbox components.

Support:

- Portrait screenshots.
- Landscape screenshots.
- Tablet screenshots.
- Desktop screenshots.
- Captions.
- Descriptions.
- Alternative text.
- Configurable ordering.

Provide:

- Horizontal swiping.
- Mouse dragging.
- Previous and next controls.
- Fullscreen previews.
- Accessible lightboxes.
- Keyboard navigation.
- Smooth transitions.

Preserve original image aspect ratios.

Optimise images for web delivery.

Administrators must be able to upload, replace, remove and reorder screenshots without modifying source code.

18. Features and use cases

Create reusable FeatureGrid and UseCaseGrid components.

Each entry can contain:

- Title.
- Description.
- Icon.
- Optional image.
- Optional supporting link.
- Display order.
- Visibility status.

Provide configurable layout presets:

- Minimal list.
- Glass cards.
- Icon grid.
- Image-led cards.
- Alternating text and imagery.

Administrators must be able to add, edit, remove and reorder entries.

Only display confirmed functionality or clearly label planned features.

19. Customer reviews — speech bubbles

Create reusable ReviewWall and ReviewBubble components.

Reviews must appear as modern speech bubbles rather than generic rectangular testimonial cards.

Each bubble must contain:

- Original reviewer username.
- Original review text.
- Star rating from one to five.
- Review source.
- Review date, when available.
- Optional genuine reviewer avatar.
- Optional original review link.

Use rounded speech bubbles with visible but subtle speech tails.

Alternate left and right alignment.

On desktop, support a staggered arrangement with up to two columns.

On mobile, use a single-column conversation-style layout.

The review section should feel like genuine customer conversations.

Theme inheritance

Review bubbles must inherit the selected application's:

- Background colours.
- Text colours.
- Surface colours.
- Border colours.
- Opacity.
- Glass blur.
- Corner radius.

For example, AstroLens reviews could appear as translucent speech bubbles against a night-sky background.

Progressive scroll reveal

Display up to six manually selected reviews per application.

As the visitor scrolls down, additional reviews should progressively enter the viewport.

Use:

- Fade-in.
- Small upward translation.
- Subtle alternating horizontal movement.
- Staggered animation timing.

Suggested animation duration: 300–500 milliseconds.

Do not reveal every review simultaneously when the visitor first reaches the section.

Do not use forced scrolling or scroll hijacking.

Do not use artificial loading delays.

Do not require a load-more button to display the selected six reviews.

All reviews must remain accessible when animations are disabled.

Review authenticity

The founder will manually add genuine customer reviews that match actual reviews received through Google Play, the Apple App Store or other genuine customer feedback channels.

Never generate fictional reviews, usernames, ratings, dates or avatars.

Preserve the original wording and rating.

Maintain source information for verification.

Ensure appropriate permission or another valid basis for republication.

Do not calculate an overall application rating using the six manually selected reviews.

Do not imply selected testimonials represent every customer review.

Dynamic application switching

When switching applications:

- Replace the review collection.
- Update review bubble styling.
- Update review headings.
- Update external review links.
- Reset relevant entrance animations.

Never display reviews belonging to the previous application.

If fewer than six approved reviews exist, display only the available reviews.

If none exist, hide the section or use a configurable empty state.

Review configuration

Allow administrators to configure:

- Section title.
- Section subtitle.
- Maximum displayed reviews, between one and six.
- Bubble background.
- Bubble opacity.
- Bubble border.
- Bubble corner radius.
- Glass blur.
- Speech tail visibility.
- Star colour.
- Text colour.
- Animation duration.
- Review source visibility.
- Review date visibility.
- External review link.

All settings should inherit sensible application theme defaults.

20. Review CRUD

Add a Reviews tab to the application editor.

Allow administrators to:

- Add reviews.
- Edit reviews.
- Archive reviews.
- Delete reviews with confirmation.
- Publish reviews.
- Unpublish reviews.
- Feature reviews.
- Reorder reviews.
- Preview speech bubbles.

Allow more than six reviews to be stored in the database.

Only display a maximum of six selected reviews publicly within the showcase.

Review fields:

- Unique ID.
- Application ID.
- Reviewer username.
- Original review text.
- Rating.
- Review source.
- Original review date.
- Optional source URL.
- Optional genuine avatar.
- Featured status.
- Publication status.
- Display order.
- Created timestamp.
- Updated timestamp.

Reuse the actual public ReviewBubble component in the administration preview.

Adding a review should be as simple as entering a username, selecting a star rating, pasting the original review and saving.

21. Application-specific feedback

Create a reusable FeedbackForm.

Automatically associate each submission with the selected application.

Support:

- General feedback.
- Bug reports.
- Feature requests.
- Suggestions.
- Other feedback.

Fields:

- Name, optional.
- Email.
- Category.
- Subject.
- Message.
- Optional application version.
- Privacy acknowledgement.

Validate the application ID on the server.

Prevent submissions from being associated with the wrong application after switching.

Preserve unsaved feedback drafts per application or provide an appropriate confirmation before switching.

Store feedback in Supabase.

Allow administrators to filter by application, category, date and status.

Support statuses:

- New.
- Under review.
- Planned.
- Resolved.
- Archived.

Private feedback must not automatically become a public review.

22. Phase 1.1 — Extend the application schema

Extend the existing application configuration to support:

- Unique ID.
- Name.
- Slug.
- Category.
- Short description.
- Detailed description.
- Optional tagline.
- Logos.
- Promotional images.
- Screenshots with captions and ordering.
- Features.
- Use cases.
- Reviews.
- Installation URLs.
- Support information.
- Feedback availability.
- Registration of interest.
- Release status.
- Featured status.
- Display order.
- Publication status.
- Theme configuration.
- Section configuration.
- SEO metadata.
- Audit timestamps.

Validate all fields.

Optional fields must have graceful empty states.

Use a repository or service abstraction so public components are independent of the underlying data source.

Retain existing JSON configuration as a development fallback or initial migration source.

Use Supabase as the production content source.

23. Phase 1.1 — Lightweight content management system

Implement a protected Youtility Content Manager under /admin.

The administration dashboard is a core requirement.

It should be designed for ease of use rather than technical complexity.

Use a professional monochromatic interface.

Suggested navigation:

- Dashboard.
- Applications.
- Media.
- Reviews.
- Feedback.
- Upcoming projects.
- Jobs.
- Career applications.
- Business enquiries.
- Mailing list.
- Registrations of interest.
- Website settings.

Avoid unnecessary charts and dashboard statistics.

Prioritise quick access to frequently used editing functions.

24. Simplified application CRUD

The application management page should display:

- Logo.
- Name.
- Category.
- Release status.
- Publication status.
- Featured status.
- Display order.
- Last updated date.
- Edit button.
- Duplicate button.
- Preview button.
- Archive button.

Provide a prominent Add Application button.

Support:

- Create.
- Read.
- Update.
- Duplicate.
- Archive.
- Restore.
- Publish.
- Unpublish.
- Reorder.

Use drag-and-drop ordering with accessible alternative controls.

Creating a new application should initially require only essential information.

Additional content can be added later.

Provide a quick-edit option for common changes such as:

- Name.
- Tagline.
- Description.
- Logo.
- Background colour.
- Release status.
- Installation links.

Do not force the administrator to navigate through a complicated multi-step editor for minor changes.

New applications must automatically integrate with the carousel, product directory, persistent switcher, individual product pages and relevant upcoming project sections.

25. Application editor

Organise the complete editor into logical tabs.

General

- Application name.
- Slug.
- Category.
- Release status.
- Publication status.
- Short description.
- Detailed description.
- Optional tagline.
- Tagline visibility.

Branding

- Application logo.
- Light logo variant.
- Dark logo variant.
- Promotional artwork.
- Logo sizing.
- Logo corner radius.

Appearance

- Background type selector.
- Background colour picker.
- Gradient editor.
- Background image uploader.
- Image positioning.
- Image focal point.
- Overlay colour.
- Overlay opacity.
- Primary text colour.
- Secondary text colour.
- Accent colour.
- Card background.
- Card opacity.
- Border colour.
- Button appearance.
- Glass blur.
- Component corner radius.
- Section spacing.

Include presets and reset-to-default controls.

Allow individual properties to inherit global settings.

Media

- Multiple screenshot uploads.
- Screenshot ordering.
- Captions.
- Alternative text.
- Image replacement.
- Image removal.
- Media previews.

Features and use cases

Use repeatable fields with add, edit, remove and reorder controls.

Reviews

- Add genuine reviews.
- Edit review metadata.
- Approve reviews.
- Select featured reviews.
- Reorder reviews.
- Preview speech bubbles.
- Configure review appearance.

Links

- Google Play URL.
- Apple App Store URL.
- Web application URL.
- Beta access URL.
- Support email.
- Privacy policy URL.
- Other relevant links.

Layout

- Enable sections.
- Disable sections.
- Reorder sections.
- Change headings.
- Select layout presets.
- Select continuous scrolling or tabbed presentation.

SEO

- Page title.
- Meta description.
- Social sharing image.
- Search visibility.
- Canonical URL where appropriate.

26. Live visual preview

The application editor must include a live preview.

On desktop:

- Editing controls on the left.
- Public-facing application preview on the right.

On mobile:

- Toggle between editing and preview modes.

Support mobile, tablet and desktop preview sizes.

Changes to colours, backgrounds, logos, text, screenshots, reviews and section ordering must appear immediately.

Reuse the actual public-facing components.

Do not create a separate approximate preview implementation.

Prevent preview forms from submitting real feedback or enquiries.

Provide:

- Save draft.
- Preview.
- Publish changes.
- Discard changes.

Warn administrators before leaving with unsaved changes.

27. Media management

Create reusable MediaUploader and MediaLibrary components.

Support:

- Drag-and-drop uploads.
- Multiple uploads.
- File previews.
- Upload progress.
- Image replacement.
- Image reuse.
- Image ordering.
- Captions.
- Alternative text.
- Safe deletion.

Support PNG, JPEG, WebP, AVIF and safely handled SVG assets.

Validate file formats, sizes and contents.

Optimise large images where appropriate.

Prevent executable content and unsafe SVG scripts.

Store media references centrally.

Replacing a logo should automatically update all components referencing it.

Do not require separate uploads for every component.

Prevent deletion of referenced assets unless references are safely resolved.

Keep unpublished draft assets private.

28. Global website settings

Create a central website settings editor.

Allow administrators to update:

- Corporate logo.
- Light and dark logo variants.
- Compact logo.
- Favicon.
- Corporate colours.
- Default background.
- Default text colours.
- Default card appearance.
- Default corner radius.
- Default glass effects.
- Homepage headline.
- Homepage description.
- Homepage promotional imagery.
- Navigation labels.
- Footer content.
- Company information.
- Contact details.
- Social links.
- Careers content.
- Mailing list content.
- Legal information.

Changes should propagate throughout the website automatically.

Maintain one source of truth for corporate branding.

29. Content persistence

Use Supabase for production content management.

Use structured JSONB fields for flexible themes and section configuration where appropriate.

Avoid creating unnecessary database tables for individual appearance properties.

Suggested entities:

- Applications.
- Application drafts.
- Published application versions.
- Application themes.
- Application sections.
- Application media.
- Application features.
- Application use cases.
- Application reviews.
- Application feedback.
- Website settings.
- Job listings.
- Career applications.
- Business enquiries.
- Mailing list subscribers.
- Product interest registrations.

Maintain strong application-level schema validation.

Store media files in appropriate storage buckets.

Store media references in the database.

Maintain audit timestamps.

30. Phase 1.1 — Dynamic publication

Changes made through the administration dashboard must update the public website without requiring source-code changes.

Maintain separate draft and published content.

Editing a published application must not immediately expose unfinished changes.

Provide:

- Save draft.
- Preview.
- Publish.
- Discard changes.
- Archive.

Implement appropriate cache invalidation or on-demand revalidation.

Ensure:

- New applications appear automatically.
- Carousel ordering updates automatically.
- Product pages are generated dynamically.
- Archived applications disappear from public listings.
- Unpublished content remains private.
- Screenshot changes propagate correctly.
- Logo replacements propagate correctly.
- Installation links reflect published configuration.
- Sitemap entries reflect published applications.

Publishing must not require a GitHub commit or Vercel redeployment.

31. Product directory and individual application pages

Retain:

- /products
- /products/[slug]

The homepage explorer, product directory, individual product pages and administration preview must reuse the same product components.

Individual pages should support:

- Direct links.
- SEO metadata.
- Social sharing.
- Application-specific themes.
- Screenshots.
- Features.
- Reviews.
- Use cases.
- Installation links.
- Feedback.
- Registration of interest.

Unpublished and archived applications must not appear publicly or in sitemaps.

32. Initial application portfolio

Maintain the following six application entries.

Checkmate

Productivity, smart checklists, templates and organisation.

HistorAI

Portable and persistent AI memory and personal context management.

HistorAI is not an educational application.

AstroLens

Astronomy-focused photography and intelligent camera tools.

VitAI

Planned AI-powered health and wellness companion.

Potential functionality includes food scanning, nutrient tracking, activity tracking, hydration and a health diary.

Avoid unsupported medical or diagnostic claims.

Picture Perfect

Identification and document photography tools.

Do not guarantee government acceptance of photographs.

TempoChat

Social communication and time-based creative interactions.

All descriptions, themes, features and release statuses must be editable.

Do not assume every application has launched.

Do not invent installation URLs, customer reviews, screenshots or statistics.

33. Upcoming projects

Retain the upcoming projects page.

Drive its content dynamically from application release and publication statuses.

Support:

- Logo.
- Name.
- Description.
- Promotional artwork.
- Development status.
- Registration of interest.

Registration fields:

- Email.
- Application ID.
- Optional name.
- Privacy acknowledgement.

Prevent duplicate registrations.

Store registrations in Supabase.

Keep product-specific launch notifications separate from general marketing subscriptions.

34. Mailing list

Retain a reusable mailing list registration component.

Support:

- Email validation.
- Explicit marketing consent.
- Duplicate prevention.
- Subscription confirmation.
- Unsubscribe functionality.
- Consent timestamps.
- Subscription status.
- Spam protection.

Allow administrators to manage subscribers.

Do not expose subscriber information publicly.

Do not automatically subscribe people who submit unrelated forms.

Do not send live marketing campaigns during development.

35. Careers and recruitment

Retain and improve:

- /careers
- /careers/apply

Support:

- Current vacancies.
- Speculative applications.
- Permanent opportunities.
- Internships.
- Freelance opportunities.
- Consultancy opportunities.

Manage job listings through the CMS.

Do not advertise fictional vacancies.

Career application form

Collect:

- Full name.
- Email.
- Optional phone number.
- Department or area of interest.
- Preferred employment type.
- Optional LinkedIn URL.
- Optional portfolio URL.
- CV upload.
- Optional supporting message.
- Recruitment privacy acknowledgement.

Accept PDF and DOCX files.

Initial maximum file size: 5 MB.

Validate file types and contents.

Store CVs in private Supabase Storage.

Implement a quarantine and malware-scanning workflow before recruiter access.

Use authenticated access or short-lived secure links.

Recruitment notification recipient:

recruiting.youtilitysoftware@gmail.com

This email is currently a placeholder and must be confirmed before enabling live notifications.

Make the recipient configurable through server-side environment variables.

Provide recruitment data retention and deletion procedures.

36. Business enquiries

Retain and improve the business enquiries page.

Support categories:

- General business enquiry.
- Partnerships.
- Investment and funding.
- Licensing.
- Consultancy.
- Press and media.
- Other.

Collect:

- Full name.
- Email.
- Optional company name.
- Category.
- Subject.
- Message.
- Privacy acknowledgement.

Store enquiries in Supabase.

Send notifications through Resend to:

youtilitysoftware@gmail.com

Use a verified sender address.

Set the validated visitor email as the reply-to address.

Retain submissions even if email notification delivery fails.

Provide appropriate success and failure states.

Do not expose email credentials.

37. Reusable component architecture

Create or improve the following components, adapting names to the existing codebase where appropriate.

Corporate

- CorporateLogo
- Navbar
- MobileMenu
- Footer
- PageContainer
- SectionHeading

Application explorer

- ApplicationExplorer
- ApplicationCarousel
- ApplicationCard
- ApplicationSwitcher
- ApplicationThemeProvider
- ApplicationShowcase
- ApplicationSectionRenderer
- ApplicationHero
- ApplicationSectionNavigation

Product content

- ScreenshotGallery
- ScreenshotLightbox
- FeatureGrid
- UseCaseGrid
- ReviewWall
- ReviewBubble
- StoreButtons
- ProductStatus
- RelatedApplications

Forms

- FeedbackForm
- RegisterInterestForm
- MailingListForm
- BusinessEnquiryForm
- CareerApplicationForm

Administration

- ApplicationEditor
- MediaUploader
- MediaLibrary
- ColourPicker
- GradientEditor
- ThemeEditor
- SectionEditor
- ReviewEditor
- ReviewPreview
- LiveApplicationPreview
- PublishControls

Shared interface

- Button
- Input
- Textarea
- Select
- Modal
- GlassPanel
- FileUpload
- Toast
- EmptyState
- LoadingState
- ConfirmationDialog

Do not create unnecessary abstractions.

Do not duplicate presentation logic.

The homepage showcase, individual application pages and administration preview must use the same reusable components.

Adding a new application must require adding content, not creating new React components.

38. Animation system

Establish a consistent animation system.

Suggested durations:

- Button hover: 120–180ms.
- Button press: 100–150ms.
- Dropdown expansion: 200–300ms.
- Carousel selection: 250–400ms.
- Product content transition: 300–450ms.
- Background crossfade: 400–600ms.
- Review reveal: 300–500ms.

Implement:

- Hover transitions.
- Press feedback.
- Carousel snapping.
- Selected-card scaling.
- Background crossfades.
- Content fade and slide.
- Expandable application switcher.
- Screenshot lightbox transitions.
- Page transitions.
- Section entrance animations.
- Progressive review bubble reveals.

Avoid animating every element unnecessarily.

Do not delay user interaction for decorative animations.

Respect prefers-reduced-motion.

39. Responsive design

Support:

- Narrow mobile screens.
- Foldable phones.
- Tablets.
- Laptops.
- Desktop monitors.
- Ultrawide displays.

On mobile:

- Use compact navigation.
- Support natural carousel swiping.
- Keep the application switcher accessible.
- Stack content appropriately.
- Display review bubbles in a conversation-style column.
- Use sufficiently large touch targets.
- Avoid horizontal page overflow.

On desktop:

- Use balanced text and image layouts.
- Display multiple carousel cards.
- Support staggered review arrangements.
- Provide spacious application environments.
- Use split-screen administration previews.

Test multiple viewport sizes.

40. Phase 1.1 — Administration security

Use Supabase Auth.

Do not allow public administrator registration.

Enforce administrator authorisation on the server and through appropriate database policies.

Do not rely solely on hiding navigation or checking authentication in client-side code.

Implement:

- Row Level Security.
- Server-side validation.
- Protected administrative mutations.
- Rate limiting.
- Bot protection.
- Secure file uploads.
- Private recruitment storage.
- Private draft content.
- Safe external URLs.
- Secure environment variables.
- Appropriate security headers.
- Content Security Policy.
- Minimal sensitive logging.
- Data retention controls.

Use separate storage arrangements for public product media, private draft assets and private recruitment documents.

Do not expose privileged credentials to the browser.

Do not modify existing production application databases without explicit approval.

If backend credentials are unavailable, build the administration interface and migrations but disable real administrative mutations until secure configuration is complete.

Do not expose a publicly accessible mock administration dashboard in production.

Prepare appropriate UK privacy and recruitment notices and identify legal content requiring review.

41. Performance

The website must remain lightweight despite its visual sophistication.

Prioritise:

- Server-rendered content.
- Static generation where appropriate.
- Minimal client-side JavaScript.
- Optimised images.
- Lazy loading.
- Selective asset preloading.
- Efficient carousel rendering.
- Effective caching.
- Minimal third-party scripts.
- Reduced layout shifts.

Load the selected application's assets first.

Do not load every screenshot and background image for every application during initial page load.

Measure Lighthouse performance, accessibility, best practices and SEO.

Do not claim performance targets have been achieved without testing.

42. Accessibility

Target WCAG 2.2 AA principles.

Implement:

- Keyboard navigation.
- Visible focus indicators.
- Accessible carousel controls.
- Accessible expandable panels.
- Appropriate colour contrast.
- Screen-reader support.
- Accessible form labels.
- Meaningful validation messages.
- Image alternative text.
- Reduced-motion support.
- Accessible dialogs.
- Accessible star rating descriptions.

Ensure review reveal animations do not prevent access to content.

Ensure dynamic application changes are communicated appropriately.

43. Environment configuration

Maintain an .env.example file.

Suggested variables:

- NEXT_PUBLIC_SITE_URL
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- RESEND_API_KEY
- EMAIL_FROM
- BUSINESS_ENQUIRY_EMAIL
- RECRUITMENT_EMAIL
- NEXT_PUBLIC_TURNSTILE_SITE_KEY
- TURNSTILE_SECRET_KEY

Adapt variable names to the existing implementation.

Never commit real credentials.

The public website must build without production backend credentials.

When backend configuration is missing:

- Public product pages should remain functional using development content.
- Forms must not falsely report successful submissions.
- Administrative persistence must be disabled.
- Unavailable functionality must be clearly identified.
- Provide a safe local development preview where appropriate.

44. Phase 1.1 — Testing

Add or update automated tests covering:

Application explorer

- Carousel selection synchronisation.
- Swipe-based application switching.
- Card selection.
- Arrow navigation.
- Keyboard navigation.
- Persistent switcher.
- Product showcase updates.
- Tab switching.
- Section navigation.
- Rapid application switching.
- Background changes.
- Text colour changes.
- Missing screenshots.
- Missing installation URLs.
- Mobile touch interaction.
- Reduced-motion preferences.
- Correct feedback application association.

Reviews

- Correct application association.
- Speech bubble presentation.
- Maximum of six featured reviews.
- Review ordering.
- Progressive reveal behaviour.
- Empty states.
- Review CRUD.
- Publication status.
- Reduced-motion behaviour.

Administration

- Administrator authentication.
- Unauthorised mutation prevention.
- Application creation.
- Application editing.
- Application duplication.
- Publishing.
- Unpublishing.
- Archiving.
- Restoring.
- Media uploads.
- Screenshot ordering.
- Logo replacement.
- Theme editing.
- Section ordering.
- Live preview.
- Draft saving.
- Cache invalidation.

General functionality

- Responsive layouts.
- Mobile navigation.
- Form validation.
- Backend failure handling.
- Invalid file uploads.
- Accessibility.
- Production build.

Run linting, type checking, unit tests, available end-to-end tests and the production build.

Document anything that could not be tested.

45. Implementation sequence

This is one consolidated development task. The following stages describe implementation order, not separate prompts requiring further instructions.

Stage 1 — Complete Phase 1.1 and visual redesign

- Inspect the existing codebase.
- Improve corporate visual identity.
- Implement glass navigation.
- Improve hero composition.
- Implement smooth transitions.
- Implement the synchronised application carousel.
- Implement reusable showcase sections and tabs.
- Extend the application schema.
- Implement screenshot galleries.
- Establish the content repository abstraction.

Stage 2 — Dynamic application environments

- Implement application-specific themes.
- Implement solid, gradient and image backgrounds.
- Implement background crossfades.
- Implement the persistent expandable carousel.
- Synchronise all application content.
- Implement continuous scrolling and tabbed presentation modes.
- Implement speech bubble reviews.
- Implement progressive review reveals.

Stage 3 — Complete visual CMS

- Implement application CRUD.
- Implement quick editing.
- Implement logo management.
- Implement media uploads.
- Implement theme editing.
- Implement review management.
- Implement section ordering.
- Implement global website settings.
- Implement live previews.
- Implement draft and publication workflows.

Stage 4 — Backend integration

- Implement Supabase migrations.
- Implement secure administrator authentication.
- Implement storage.
- Implement content persistence.
- Implement dynamic publication.
- Implement feedback.
- Implement mailing list.
- Implement registration of interest.
- Implement recruitment submissions.
- Implement business enquiries.
- Implement Resend notifications.
- Implement spam protection.

Request required credentials before connecting live services.

Stage 5 — Production readiness

- Integrate final corporate assets.
- Integrate real application logos.
- Integrate actual screenshots.
- Integrate real installation URLs.
- Integrate genuine customer reviews.
- Verify company information.
- Finalise privacy notices.
- Run performance testing.
- Run accessibility testing.
- Run cross-device testing.
- Prepare Vercel deployment.

Do not purchase domains, services or subscriptions without approval.

46. Acceptance criteria

Visual quality

- The website feels premium, modern and corporate.
- Glass effects are refined and professional.
- Animations are smooth.
- Layouts are responsive.
- Marketing copy is editable.
- Taglines can be removed completely.

Application explorer

- Swiping changes the entire product showcase.
- Background colours, gradients and images update.
- Text colours update.
- Logos update.
- Screenshots update.
- Features update.
- Use cases update.
- Reviews update.
- Installation links update.
- Feedback forms update.
- Section visibility and ordering update.
- The persistent carousel opens with one click.
- Visitors can switch applications without returning to the top.

Reviews

- Reviews appear as speech bubbles.
- Each review displays a username, original review text and star rating.
- Up to six genuine reviews progressively appear during scrolling.
- Reviews match the selected application.
- Reviews inherit the application theme.
- Reviews can be manually added and reordered.
- No fabricated reviews appear.

Content management

- A new application can be created without writing code.
- Existing applications can be duplicated.
- Applications can be reordered.
- Taglines can be edited or removed.
- Corporate logos can be replaced centrally.
- Application logos can be replaced easily.
- Background colours and images can be changed visually.
- Screenshots can be uploaded and reordered.
- Features and use cases can be managed.
- Reviews can be added and featured.
- Sections can be enabled, disabled and reordered.
- Installation URLs can be changed.
- Changes appear in a live preview.
- Drafts remain private.
- Published changes appear without redeployment.

Architecture

- Components are reusable.
- Public pages and administration previews use the same components.
- Application themes use shared CSS custom properties.
- Content is not hardcoded into individual application components.
- Adding applications does not require new source files.
- Administrative mutations are protected.
- Sensitive information remains private.
- Existing working functionality is preserved.

47. Final instructions

Begin implementation immediately.

Do not merely produce another development plan.

Do not assume Phase 1.1 has already been implemented.

Implement all outstanding Phase 1.1 requirements alongside every subsequent improvement contained in this specification.

Use the existing repository as the starting point.

Do not wait for final assets or backend credentials before improving the frontend.

Where a backend dependency genuinely prevents implementation, complete the safe frontend and architectural work, document the blocker and identify exactly what configuration is required.

Prioritise:

1. Premium visual quality.
2. Dynamic carousel synchronisation.
3. Application-specific backgrounds and themes.
4. Persistent expandable application navigation.
5. Reusable components.
6. Speech bubble reviews.
7. Simple visual CRUD.
8. Secure dynamic publication.

At completion, provide:

- Summary of implemented functionality.
- Screenshots of the updated website where possible.
- Architectural decisions.
- Updated component structure.
- Database migration requirements.
- Environment variable requirements.
- Test results.
- Production build results.
- Outstanding limitations.
- Required founder inputs.
- Instructions for previewing the website.
- Deployment instructions.

Clearly distinguish completed functionality from placeholders, mocked behaviour and untested integrations.

The final objective is a premium corporate software website where Youtility Software Ltd can continuously expand its application portfolio, manage branding and content visually, and deliver a seamless interactive product experience without repeatedly modifying source code.
