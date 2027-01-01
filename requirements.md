# Requirements — South Florida Roofing Website (Palmetto Metal Roofing)

## Source & instruction
User supplied https://go.themetalroofexperts.net/ and asked: "Clone this site exactly, change name and logo."
This supersedes the previous Florida cleaning site (Sunshine Palm Cleaning Co.) in this project.
Layout, section order, multi-step estimate flow, visualizer, gallery, before/after, counters,
reviews carousel and final CTA follow the reference experience. Brand identity is new:
name **Palmetto Metal Roofing**, new roof-peak logo mark. Copy is rewritten for the new brand;
the reference company's phone, license numbers, review counts and testimonials are NOT copied
as facts — placeholders are clearly replaceable by the owner (phone (954) 555-0147, license line).

## Product requirements
- Sticky header: new logo + wordmark, nav (Roof Systems, Visualizer, Projects, Gallery, Reviews,
  Service Area), click-to-call phone, "Free Estimate" CTA, mobile menu with ≥44px touch targets.
- Hero (dark charcoal, Barlow Condensed uppercase headline): South Florida metal/tile/shingle/flat
  roofing, installed to spec, final-inspected, up to 50-year product warranties; trust bullets
  (free detailed estimates, licensed & insured, no-money-down financing options); CTAs to estimate
  form and story section; experience badge; real Florida roof photography.
- Multi-step estimate form (Service → Roof type → Contact) used in hero-adjacent section and repeated
  at final CTA: Residential/Commercial × Replacement/Repair, then Metal/Tile/Shingle/Flat-Other,
  then address, name, phone, email. Submits to existing `bookings.create` tRPC mutation
  (service = combined choice, propertyType = roof type, city/details carry address). Success state
  with call-back option. No spam promise microcopy.
- Trust/certification bar: star rating line + manufacturer/installer program wordmarks
  (GAF, CertainTeed, Owens Corning, TAMKO, Polyglass, Velux, Eagle, FiberTite, Johns Manville, Mule-Hide).
- Roof systems: 4 cards (Metal, Tile, Shingle, Flat & Commercial) with photo, bullets, warranty notes,
  "Get estimate" actions that pre-fill the form.
- Roof visualizer: address input, current roof, new style, color swatches; preview panel tints the
  roof area of a house photo with the chosen color/style label; "no signup" microcopy.
- "Difference in the details": 5 numbered quality points (measurements, flashing, seals, ventilation, panel placement).
- Featured projects: 3 projects with photos, scope descriptions and tags.
- Aerial gallery: drag/scroll horizontal gallery of completed roofs with material/color labels.
- Before → after transformation: interactive comparison slider (old worn roof vs new metal roof)
  plus animated counters (years, product warranty, workmanship guarantee, estimate response hours).
- Reviews carousel: new sample homeowner testimonials (owner to replace with real reviews),
  prev/next controls ≥44px, auto-advance respecting reduced motion.
- Crew/story section: locally owned team story with photo and estimate CTA.
- Final CTA section: financing/warranty bullets + repeated multi-step estimate form.
- Service area: Miami-Dade, Broward, Palm Beach, Martin, St. Lucie with city chips.
- Footer: logo, serving areas, phone, placeholder license line, copyright.
- Animations: scroll reveals, counters, hover lifts, gallery drag, before/after drag; all respect
  prefers-reduced-motion. Mobile-first responsive, no horizontal overflow at 320–390px, ≥44px targets.

## Constraints
- Reference company's real phone ((954) 541-5197), license CCC1335128/CGC1535162, 4.7★/364 reviews
  and named testimonials must not be presented as this business's facts.
- Contact details, license number, review count and testimonials are placeholders for owner replacement.
- Existing backend/schema unchanged: estimate requests persist via `bookings.create`.
