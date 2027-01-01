# Architecture — Palmetto Metal Roofing (South Florida)

## Design Movement
Reference-matched "Roof Experts" experience from https://go.themetalroofexperts.net/ per user instruction
("clone exactly, change name and logo"): dark charcoal industrial sections alternating with warm paper
light sections, oversized condensed uppercase headlines, red accent rules/kickers, photographic proof
(aerial roofs, projects, gallery), and a persistent multi-step estimate flow. New brand identity:
**Palmetto Metal Roofing** with a peaked-roof chevron logo mark (red peak over white roofline).

## Core Principles
- Proof over promises: aerial photography, before/after slider, numbered quality details, counters.
- One conversion path everywhere: 30-second multi-step estimate (Service → Roof type → Contact).
- Florida-specific: hurricane-rated systems, coastal materials, Miami-Dade/Broward/Palm Beach/Martin/St. Lucie.
- Motion with intent: scroll reveals, count-ups, draggable gallery, before/after wipe; reduced-motion safe.

## Color Philosophy (from reference CSS)
- Ink #0D0E11 / Coal #15171B / Steel #1D2025 dark sections; Paper #F6F5F2 light sections.
- Signal red #E32726 (hover #BF1E1E) for kickers, CTAs, rules — energy of a roofing crew truck.
- Text on dark #E8E9EB, dim #A7ABB3; on light #181A1E / gray #5D646E. Line #2B2F36 on dark.

## Layout Paradigm
Single-page anchored flow matching reference order: header → hero → estimate form → trust bar →
roof systems → visualizer → details → featured projects → aerial gallery → before/after + counters →
reviews → crew story → final CTA/form → service area → footer.

## Signature Elements
- Red kicker with side rules; huge Barlow Condensed uppercase headlines.
- Roof-peak logo mark; red/white chevron motif echoing standing-seam ridges.
- Numbered detail rows (01–05), project index numbers, dark/light section alternation.

## Interaction Philosophy
Estimate form steps advance on selection; visualizer tints roof preview by chosen color/style;
gallery drags horizontally; before/after slider wipes on drag; counters animate in view;
review carousel auto-advances unless reduced motion. All targets ≥44px on mobile.

## Typography System
- Display: Barlow Condensed (600/700, uppercase) for headlines.
- Body/UI: Barlow (400–700) for copy, forms, chips.
Loaded via Google Fonts in index.html.

## Brand Essence
Palmetto Metal Roofing — South Florida metal, tile, shingle and flat roofing installed to spec and
final-inspected. Personality: direct, exacting, storm-ready. Placeholder facts (phone, license,
reviews) are owner-replaceable constants at the top of Home.tsx.

## Wordmark & Logo
Inline SVG mark: twin roof-peak chevrons (red over white) in a dark rounded square + "PALMETTO METAL"
condensed wordmark with "ROOFING CO. • SOUTH FLORIDA" subline. Favicon: /logo.svg; project icon PNG
generated at assets/images/icon.png and referenced from app.config.ts.

## Technical Architecture
- Stack unchanged: React + Vite + Tailwind v4 + framer-motion + lucide-react; Express/tRPC/MySQL backend.
- Data: estimate submissions reuse `bookings.create` (name, phone required; email, city=address,
  propertyType=roof type, service=combined need+roof type, details). No schema migration.
- Media: real Florida roof photos from image search (Manus CDN URLs) + generated photos for
  shingle/flat/crew/old-roof scenes, stored under /manus-storage/public/.
- Pages: single `/` homepage with hash anchors; public/manus-routes.json lists `/`.
- SEO: new title/meta in index.html, semantic headings, descriptive alt text.
