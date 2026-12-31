# Paul Sunday — online English tutor

A finished, static landing page for **Paul Sunday**, an online English tutor on Preply.
The current visual direction is clean and modern: a white/alabaster canvas, charcoal text,
bold safety-orange accents and earthy teal, taupe and forest tones. Bodoni Moda display type
is paired with Instrument Sans, real photographs of Paul and a practical, plain-spoken voice.
The page has one primary job: turn a visitor into a click on **“Book a trial lesson”**,
which opens Paul’s Preply profile in a new tab.

- **Audience:** adults preparing for IELTS, working in English, interviewing, or building
  everyday speaking confidence.
- **Primary conversion:** “Book a trial lesson” → Paul’s Preply profile, tagged with UTM.
- **Secondary action:** watch Paul’s short introduction in a native modal dialog.
- **Stack:** hand-written HTML5, CSS custom properties and vanilla JavaScript. The only
  third-party code is a locally vendored, MIT-licensed Three.js scene used by the
  on-demand phrasebook. No framework, package manager, remote asset at load or build step
  is required to serve the site.

## Run locally

From the workspace root:

```powershell
python -m http.server 4173 --directory paul-sunday-tutoring
# open http://127.0.0.1:4173/
```

Any static file server works. Serve over HTTP rather than opening `index.html` from
`file://` so the local fonts and the on-demand ES module load normally. Stop the server
when finished.

For a cache-free preview, use the included zero-dependency Node server from the workspace
root:

```powershell
node paul-sunday-tutoring/serve.mjs
# http://127.0.0.1:4173/ — choose another port with $env:PORT=4174
```

It serves only this folder, sends the right MIME type for each asset (including
`application/manifest+json` for the web manifest), and applies
`Cache-Control: no-store, no-cache, must-revalidate`, `Pragma: no-cache` and `Expires: 0`
on every response, including errors. Text assets (`.html`, `.css`, `.js`, `.mjs`, `.json`,
`.webmanifest`, `.svg`, `.xml`, `.txt`) are gzip-compressed whenever the request accepts
`Accept-Encoding: gzip`, with `Vary: Accept-Encoding`; images, fonts and `.ico` are sent
as-is. It adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin` and a camera/microphone/location
`Permissions-Policy`; it does not set a CSP. It listens on all interfaces (`HOST`, default
`0.0.0.0`); set `$env:HOST=127.0.0.1` to restrict it to loopback. The stylesheet, main
script, icons, manifest and both lazy bundle imports share the release query
`?v=20261229-seo`; bump that tag together when those assets change.

## Files

| Path | What it is |
|---|---|
| `index.html` | One complete semantic page: head/meta, header, sections, footer and the intro video `<dialog>`. All approved copy lives here. |
| `styles.css` | Palette tokens, `@font-face` rules, layout, components, colour treatments (including the graded video poster), responsive rules and motion preferences. |
| `main.js` | Small dependency-free enhancement layer: the video dialog, the lazy-load trigger for the phrasebook, and the scroll-spy for the section nav. |
| `phrase-carousel.js` | Readable source for the on-demand Three.js phrasebook (12 phrase cards on a canvas ring). |
| `phrase-carousel.bundle.js` | Committed production bundle built from the file above plus the local Three.js modules. Imported by `main.js` only when the phrasebook nears the viewport. |
| `favicon.svg` | Original vector sparkle mark; source for the generated favicon set. |
| `favicon.ico`, `favicon-16.png`, `favicon-32.png` | Browser-tab fallbacks rendered from `favicon.svg`. The ICO carries 16, 32 and 48 px PNG frames. |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Opaque install icons: orange sparkle and white dot on forest `#18221B`, full-bleed for mobile home screens. |
| `site.webmanifest` | Install manifest with name, colours, `start_url: "/"`, scope `/` and the 192/512 icons. No origin-dependent fields. |
| `robots.txt` | `User-agent: *` / `Allow: /`. Deliberately has no `Sitemap:` line until a production origin exists. |
| `assets/` | Local photographs, fonts, font licences and the vendored Three.js source (see below). |
| `README.md` | This file. |
| `serve.mjs` | Optional zero-dependency local preview server on port 4173 (`PORT` overrides), with strict no-cache headers, MIME types, gzip, basic security headers and a path-traversal guard. |

```
assets/
├─ paul-smile.webp        # Paul’s portrait in the About layout (828×1104)
├─ paul-smile-480.webp    # 480×640 responsive candidate
├─ paul-steps.webp        # Paul descending steps — second lesson row (1200×1500)
├─ paul-steps-480.webp    # 480×600 responsive candidate
├─ paul-steps-800.webp    # 800×1000 responsive candidate
├─ paul-video.jpg         # click-to-play poster fallback (1024×576)
├─ paul-video-512.webp    # graded poster candidate 512×288
├─ paul-video-768.webp    # graded poster candidate 768×432
├─ paul-video-1024.webp   # graded poster candidate 1024×576
├─ paul-avatar.webp       # hero byline portrait and closing medallion
├─ paul-street.webp       # supplied alternate — kept, not referenced
├─ fonts/
│  ├─ bodoni-moda-latin-opsz-normal.woff2
│  ├─ bodoni-moda-latin-opsz-italic.woff2
│  ├─ bodoni-moda-latin-ext-opsz-normal.woff2
│  ├─ bodoni-moda-latin-ext-opsz-italic.woff2
│  ├─ instrument-sans-latin-wght-normal.woff2
│  ├─ instrument-sans-latin-wght-italic.woff2
│  ├─ instrument-sans-latin-ext-wght-normal.woff2
│  ├─ instrument-sans-latin-ext-wght-italic.woff2
│  ├─ OFL-BodoniModa.txt
│  └─ OFL-InstrumentSans.txt
└─ vendor/three/
   ├─ three.core.js
   ├─ three.module.js     # Three.js r188, MIT
   └─ LICENSE
```

- **Photographs:** the WebP/JPG files are real photographs of Paul, not stock or generated
  imagery. `paul-smile.webp`, `paul-steps.webp` and `paul-street.webp` are from Paul’s
  public Instagram profile (`instagram.com/miopaul._`); `paul-avatar.webp` is his public
  Preply avatar; `paul-video.jpg` is the public YouTube thumbnail for his Preply
  introduction video; its on-page poster gets a CSS-only warm burnt-orange/earthy colour
  grade (the original JPG is untouched). The smaller WebP variants are locally resized
  from these originals (same photographs, not new imagery); `srcset`/`sizes` selects them
  and the poster uses `<picture>` with WebP `<source>` and the original JPG fallback.
  `paul-street.webp` is an unused alternate. Confirm permission with Paul before a paid
  launch, especially for the Instagram portraits.
- **Fonts:** Bodoni Moda for display type and Instrument Sans for body/UI text. All cuts
  are local WOFF2 files; both families are SIL Open Font License projects, with their
  licence texts stored beside the fonts.
- **Three.js:** r188 is vendored locally under `assets/vendor/three/` with its MIT
  licence. It is only ever imported from the phrasebook bundle, which is fetched when the
  phrases section approaches the viewport.

External requests at page load: **none**. After load, the only request the page can make
on its own is the YouTube privacy-enhanced embed, and only after a visitor opens Paul’s
intro video. Links to Preply, Instagram and YouTube open in a new tab only when clicked.

## The page at a glance

| Area | What is there |
|---|---|
| Sticky header | “Paul Sunday.” wordmark, anchor nav (About, Lessons, Reviews, FAQ) and the compact trial-lesson button. A skip link comes first in the tab order. |
| Hero | An editorial byline — Paul’s portrait, his name and “Online English tutor · IELTS & Business English” — above the oversized “English that sounds like you.” headline. A plain offer line follows: “One-to-one online English lessons for IELTS, Business English and interview preparation.” Then the longer sub-copy, primary trial-lesson CTA and “Meet Paul” link, then the full-width proof band. |
| Proof band | 3,500+ lessons taught · 4.9/5 from 73 Preply reviews · Top 5% of English tutors on Preply · 4+ years teaching experience. Attributed to Paul’s public Preply profile, checked December 2026. |
| About `#about` | “I’m Paul.”, verified bio copy (including Paul as a business analyst with an interest in negotiation), a portrait with the click-to-play intro-video poster overlapping its lower edge and the pull-quote. |
| Lessons `#lessons` | “Two ways to find your voice.” — two alternating anchored articles on alabaster: IELTS preparation `#ielts` (an orange **Part 2** cue card on a teal stage, with “A cue card to practise”) and Business English & interviews `#business` (Paul’s street portrait with a white conversation card). The two service names are now the page’s only `<h3>` headings (`#ielts-title`, `#business-title`), each labelling its article. Each row has its own CTA and a short micro-line. A small line lists other support. |
| Phrases `#phrases` | “Words to keep in your pocket.” — a forest band with a lazy Three.js ring of 12 practical white phrase cards, previous/next controls, a counter and a static fallback card. Orange orbit rings and a dot field sit behind the stage. |
| Reviews `#results` | “The proof sounds like them.” — a featured 5.0 pull-quote from Raquel about passing a job interview, three shorter review excerpts (Faranak, İlkyaz, Emiliano), and a source note explaining that omitted words are marked with ellipses. |
| FAQ `#faq` | “Before you book.” — six native `<details name="faq">` questions with circular plus marks. The first is open on load; the rest open and close without JavaScript. In the answer to “Which lesson should I choose?”, the first mentions of IELTS preparation and Business English link to `#ielts` and `#business`. |
| Closing CTA `#book` | “Ready when you are.” on forest: a left-aligned heading with an orange italic accent and final trial-lesson button, and a circular portrait medallion with an orbit ring, orange offset disc and a white “YOUR TUTOR / Paul Sunday” label. |
| Footer | Wordmark, short description, Explore links, Instagram, Preply profile link, copyright and the Preply source note. |
| Intro dialog `#intro-dialog` | Native modal with a title, close button, YouTube fallback link and an initially empty 16:9 frame. |

## Design decisions (the palette rebrand)

The latest pass recolours the approved page — copy, information architecture, typography,
photographs and interactions are unchanged — around an owner-supplied palette: crisp
neutrals, a bold burnt-orange accent and earthy photo tones. The grain texture from the
previous paper treatment is removed; surfaces are flat and clean.

- **Palette and roles.** White `#FFFFFF`, alabaster `#F2F2F2`, charcoal `#1A1A1A`, muted
  slate `#666666`, safety orange `#F55B00`, accessible deep burnt orange `#B64500`, teal
  `#007B8A`, warm taupe `#7D624C`, forest shadow `#18221B` and line `#DCDCDC`. The balance
  is roughly 60% white/alabaster, 30% charcoal plus natural photographic contrast, and 10%
  orange reserved for surfaces, italic display accents, rules, bullets, underlines, marks
  and controls. Orange is never a background for normal-size white-labelled buttons;
  primary buttons use charcoal labels and icons on orange.
- **Contrast rules.** `#F55B00` is used for large display italics and non-text graphics only
  (3.29:1 on white, 4.97:1 on forest, 5.29:1 under charcoal text). Small labels, links,
  offer italics and active nav text on light surfaces use deep burnt `#B64500` (5.47:1 on
  white, 4.88:1 on alabaster). Muted copy `#666666` is 5.74:1 on white and 5.13:1 on
  alabaster. Buttons are charcoal on orange (5.29:1) and hover to white on charcoal
  (17.4:1). Focus outlines are orange on white, burnt on alabaster (the `.lessons` scope
  overrides the shared orange outline) and white on charcoal/forest. Orange-on-alabaster at
  2.94:1 appears only as non-informational decorative rules and bullets — never on text,
  focus rings or control boundaries.
- **Type scale.** Bodoni Moda carries the display voice at a tight leading; Instrument
  Sans carries labels and reading text, with uppercase tracked labels used sparingly.
  The hero headline is deliberately fluid (`clamp(2.35rem, 10.7vw, 9.65rem)`) and stays
  on two lines from 320px through 1920px. Long prose is capped by measure, not only by
  column width.
- **Shape and surfaces.** Pills for buttons, 5px print radius, `.7rem` object radius, one
  dialog radius, one card radius, and the shared shadows `--shadow-print`, `--shadow-float`
  and `--shadow-lift`. Hero, About and FAQ are pure white; the proof rail is charcoal with
  orange vertical dividers; lessons are alabaster with orange section rules; the IELTS
  cue-card stage is teal with the cue card as a charcoal-on-orange surface; taupe is the
  offset plate behind the About portrait; the phrasebook is forest with orange orbit lines,
  dot field and italic accent; Results is white with orange rules; the closing band and
  footer are forest. Grain is removed from the design tokens (the `--grain` value is empty)
  and from every surface.
- **Signature details.** The hero has a magazine byline; the proof rail is a full-width
  charcoal strip; the two lesson rows each have their own piece of typographic art; the
  phrasebook sits under orange orbit-line and dot-field decoration; the featured review has
  a short orange bar on an ink top-rule, a pale-orange oversized quote mark and no card;
  the closing band is an endcap with a photographic medallion, orange offset disc and white
  label.
- **Video poster grade.** The public YouTube thumbnail is kept but colour-graded in CSS
  only: `filter: saturate(.78) contrast(1.04) brightness(.96)` on the image plus a
  taupe → burnt-orange → charcoal `linear-gradient` overlay in `mix-blend-mode: color` at
  78% opacity. The original magenta backdrop becomes a warm burnt-orange/earthy field while
  Paul remains recognisable and natural in shape and expression. The white “A quick hello”
  tag and the orange play disc sit above the overlay (`z-index: 2`).
- **Hierarchy and navigation.** Section labels, headings and CTAs follow one reading
  order. On scroll, the section nav marks exactly one link with `aria-current="location"`
  (About → Lessons → Reviews → FAQ) while the phrases band is on screen. Header and hero
  CTAs use the same label and destination, with independent UTM slots.
- **Motion.** Quiet and intentional: a one-pixel button lift on hover, a small arrow
  nudge, phrasebook pointer drag/Next/Previous transitions, and reveal handling.
  `prefers-reduced-motion: reduce` removes or snaps those interactions. There is no
  auto-playing video or looping animation.
- **No new dependencies or remote assets.** Icons are inline SVG, fonts/photos/Three.js
  stay local, and the production bundle replaces the two heavy Three.js module requests
  that used to be fetched alongside the readable source.

Core typography tokens: `--display: "Bodoni Moda", Georgia, "Times New Roman", serif`;
`--sans: "Instrument Sans", "Helvetica Neue", Arial, sans-serif`; `--section-pad:
clamp(4.75rem, 9vw, 8.25rem)`; header height 74px.

## Conversion links and UTM tracking

Every Preply link points to Paul’s profile `https://preply.com/en/tutor/3715593` with the
same campaign and a slot-specific `utm_content`. All open in a new tab with
`rel="noopener noreferrer"`.

- `utm_source=paul_sunday_site`
- `utm_medium=organic`
- `utm_campaign=trial_booking`

| `utm_content` | Where it is |
|---|---|
| `HEADER` | Sticky header “Book a trial lesson” |
| `HERO` | Hero “Book a trial lesson” |
| `IELTS` | IELTS lesson “Book a trial lesson” |
| `BUSINESS` | Business English & interviews lesson “Book a trial lesson” |
| `REVIEWS` | “Preply profile” link in the review source note |
| `CLOSING` | Closing band “Book a trial lesson” |
| `FOOTER` | Footer “Preply profile” link |

If the destination or campaign changes, update all seven hrefs together. The Instagram
link and the YouTube links are not part of the trial-booking campaign and carry no UTMs.

## Interactions and progressive behaviour

- **Intro video dialog.** The portrait-area play button (`[data-video-open]`) calls
  `showModal()` on the native `<dialog id="intro-dialog">`. On first open, `main.js` inserts
  a privacy-enhanced `https://www.youtube-nocookie.com/embed/vtfwz_QTJY8?autoplay=1&rel=0&modestbranding=1`
  iframe; the video is not requested before that. The close button, Escape and a backdrop
  click close the dialog; the iframe is cleared on close so playback stops. The dialog also
  contains a plain “Open on YouTube” link.
- **Phrasebook.** `main.js` observes `[data-carousel]` and dynamically imports
  `phrase-carousel.bundle.js` when the phrases section is within 250px of the viewport (or
  immediately where `IntersectionObserver` is unavailable). The module builds 12 cards
  from a local Three.js r188 scene drawn to one canvas. Visitors can drag the ring with a
  pointer or use the real Previous/Next buttons. The counter reads `01 / 12` … `12 / 12`,
  a polite live region announces the selected phrase, and the scene only animates as it
  eases to a new selection — it does not auto-rotate. `is-ready` on the section and wrap
  reveals the canvas and controls; the static fallback shares the same reserved grid box
  and is hidden with visibility. A soft CSS mask (both `mask-image` and
  `-webkit-mask-image`) fades cards at the stage edges. If WebGL or the module cannot
  start, the white fallback card stays visible and the controls stay hidden.
- **Bundling the phrasebook.** `phrase-carousel.js` is the readable source; edit it, then
  rebuild the committed bundle from this folder:

  ```powershell
  npx --yes esbuild@0.28.2 phrase-carousel.js --bundle --format=esm --minify --legal-comments=eof --outfile=phrase-carousel.bundle.js
  ```

  The bundle includes the local Three.js modules and keeps the Three.js MIT licence at
  the end. It is not re-imported at build time by the page; it is just a static file.
- **Section navigation.** `main.js` uses an `IntersectionObserver` (root margin tuned to a
  reading line around 42% of viewport height) to toggle `aria-current="location"` on the
  matching nav link. At the top and while the phrasebook band is reading, no nav link is
  marked.
- **No JavaScript.** All copy, photographs, headings, links and the native FAQ render and
  work. The phrasebook shows its static fallback card. The intro-video button is inactive
  without JavaScript; the video can still be opened from its fallback link. Nothing
  required for reading depends on a script.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, phrase changes snap instead of
  easing, smooth scrolling is disabled and CSS animations/transitions are cut to near
  zero. There is no auto-playing motion on the page. The endcap and byline are static.
- **Accessibility.** One `<h1>`, semantic landmarks, a first-in-DOM skip link, labelled
  sections, real `<button>`/`<a>` controls, a native modal dialog, a live region for the
  phrasebook and labelled decorative SVG/CSS artwork where it is hidden from assistive
  technology. Decorative repeats of the avatar (hero byline beside Paul’s visible name,
  closing medallion beside its visible label) use empty alt text; content images have
  descriptive alt text. Focus-visible styling is part of the shared control styles, and
  the section-nav state is exposed with `aria-current`.

## Quality checks

### Palette rebrand verification (28 December 2026, historical)

These numbers predate the 29 December SEO pass; keep them as the palette decision record
and use the final section below for current state. The harness and artefacts live outside the deliverable:
the rebrand run is `_tmp/palette-rebrand/qa.mjs` with `qa/report.json` + screenshots;
`qa/axe-detail.json` holds the detailed desktop/mobile axe scans;
`contrast-audit.mjs` writes `qa/contrast-audit.json` and `.log`; the pre-rebrand backup is
`_tmp/paul-before-orange-palette/`. Nothing in the site folder depends on them.

- **Viewports:** 1440×900, 1920×1080, 768×1024, 390×844, 360×800 and 320×568. At every
  size the layout has zero horizontal overflow, `scrollWidth` equals the viewport width,
  no content spills out of the header, and the H1 renders on **two lines**. Page heights
  were 7394 / 7529 / 8300 / 8867 / 8904 / 9122px respectively.
- **First view:** the trial-lesson and “Meet Paul” actions are inside the opening view at
  all six sizes (CTA bottom: 589 / 607 / 539 / 459 / 448 / 448px). The proof band is
  fully inside the opening view at 1440×900 (top 645, bottom 846), 1920×1080 (663–868),
  768×1024 (574–730), 390×844 (494–721) and 360×800 (483–744). At the short 320×568
  viewport the CTA is visible and the proof band starts at y≈534, inside the bottom of
  the fold but not fully visible (it ends at y≈796); no horizontal scroll exists at 320px.
- **Typography/layout checks:** hero byline portrait 50×50px at desktop with name and role
  each on one line; closing band 656px tall with a 344×344 medallion and the white label
  over it; closing title is left-aligned, two lines at 1440; featured review is **three
  lines** at 1440 at ≈38px/44px type. The hero bypass, section headings and poster/tag text
  sit on crisp flat surfaces with no grain texture (computed `--grain` is empty; hero,
  results and closing `background-image` are `none`).
- **Phrasebook:** Previous/Next and pointer drag change the counter (01 → 02 → 01; drag to
  03); the canvas renders (735×533 desktop, 350×359 mobile at 390) and `is-ready` lands
  at all six viewports. Reduced-motion and no-JS contexts keep the fallback usable. After
  scrolling, the only phrasebook scripts fetched are `/phrase-carousel.bundle.js`; the
  initial page load fetches neither the bundle nor any Three.js module.
- **Axe:** after the palette rebrand, automated WCAG 2 A/AA + best-practice scans report
  **0 violations** on desktop and mobile. The QA run at 1440×900 before scrolling reports
  40 passes and 15 colour-contrast nodes “incomplete”; after the phrasebook is ready, the
  detailed scans report `axe-detail.json` desktop 1440×900 = 40 passes / 0 violations /
  13 incomplete and mobile 390×844 = 40 passes / 0 violations / 15 incomplete. Every
  incomplete is `color-contrast` where a background image, pseudo-element, gradient or
  partial overlap prevents axe from computing the backdrop (targets include `#phrases-title`,
  rating stars, quote marks, `.video-launch-tag`, `.cta-card__label`); these are not counted
  as passes and do not replace a screen-reader or real-device test.
- **Independent contrast audit:** the computed-colour audit in
  `_tmp/palette-rebrand/qa/contrast-audit.json` covers **75 static text/graphic pairs,
  13 palette token pairs, 11 hover states and 60 keyboard-focus stops — 0 failures**. Key
  ratios: charcoal/white 17.4:1; muted/white 5.74:1; muted/alabaster 5.13:1; burnt/white
  5.47:1; burnt/alabaster 4.88:1; charcoal/orange 5.29:1; white/forest 16.36:1;
  orange/forest 4.97:1; orange/white 3.29:1 (large italics and graphics only); white/teal
  5.0:1. Buttons hover from charcoal-on-orange 5.29:1 to white-on-charcoal 17.4:1; the
  closing button hovers to charcoal-on-white 17.4:1 with an orange arrow disc (5.29:1);
  the phrasebook Previous control hovers to charcoal-on-orange 5.29:1; dialog close hovers
  to white-on-charcoal 17.4:1. Focus-visible outlines are orange on white (3.29:1),
  burnt on alabaster (4.88:1) and white on dark (≥16.36:1). The orange-on-alabaster value
  is 2.94:1 and is deliberately limited to decorative rules and bullets, never text,
  focus outlines or control boundaries.
- **Palette residue scan:** `_tmp/palette-rebrand/qa/palette-scan.json` reports zero old
  palette hex/rgb values, zero old colour-name terms and zero old CSS variable names across
  the seven shipped text files (HTML, CSS, readable and bundled JS, SVG, README). The
  current neutral divider token is named `--line`.
- **Interactions:** video dialog opens with the YouTube-nocookie iframe, focus lands on
  its button, Escape closes and removes the iframe; the FAQ moves the single open state
  to the clicked `<details>`; scroll-spy marks About, Lessons, Reviews and FAQ exactly
  once at their sections and nothing at the top/phrases; the skip link is the first tab
  stop and is visibly revealed; the second tab stop is the wordmark; no-JS fallback is
  present; all local resources return 200; no page errors. The only console entries in
  headless runs are Chromium GPU-stack warnings from the Three.js WebGL readback (4),
  not application exceptions. The mobile wordmark `label-content-name-mismatch` found
  before the fix is gone: the logo now exposes its visible “Paul S.” text instead of a
  conflicting `aria-label`.
- **Screenshots:** `_tmp/palette-rebrand/qa/` holds 25 fresh PNGs: fold and full-page
  captures at 1440 and 390, folds at 1920 / 768 / 360 / 320, every section at 1440 and
  390, plus the video dialog, phrasebook after interaction and no-JS states. The graded
  video poster is visible in `desktop-1440x900-section-3.png` and
  `mobile-390x844-section-3.png`.

### Performance (the bundle change)

Measured locally against `python -m http.server` with headless Chromium. These are
`transferSize` values from one run, not field data; wall-clock timings on this shared
host varied widely between runs, so only byte counts, CLS and page heights are quoted.

| Measurement | Before | After |
|---|---|---|
| Initial resources (HTML/CSS/JS/fonts/images/favicon) | 9 | 10 |
| Initial transfer | 342,315 B | 381,605 B (**+39,290 B / +11.5%**) |
| Phrasebook code loaded on scroll | 2,189,324 B (`phrase-carousel.js` 12,724 + `three.module.js` 675,306 + `three.core.js` 1,501,294) | **550,474 B** (one bundled file) |
| Phrasebook code saved | — | **1,638,850 B / ≈74.9%** |
| CLS on initial load | 0 | 0.011 |
| Page height before / after phrasebook | 7132 / 7346 px | 7180 / 7394 px |

The extra initial bytes are the new 29,032 B hero avatar (now visible above the fold),
plus small CSS/JS changes. The after-scroll phrasebook transfer includes the same
304,700 B `paul-steps.webp` as before; that photo was already lazy-loaded in the second
lesson and is not part of the code saving. The bundle is the same tree-shaken Three.js
scene minified with esbuild and still local-only.

The table’s “After” column was captured during the `/upscale` pass. After the palette
rebrand, the bundle was 550,196 B (22 B smaller) and `styles.css` was 44,636 B as served;
the palette QA run at 1440 measured 381,476 B of initial resource transfer (129 B less
than the table’s after total). The palette changes never touch the loading strategy. The
29 December SEO pass changes these byte counts again; see the current figures below.

## Pre-launch SEO pass (29 December 2026)

This pass adds the on-page/semantic and technical items that do not need a domain. It keeps
the orange palette, copy voice, five booking CTAs and all UTM values intact.

### What changed

- **Hero offer + outline.** The hero now follows the H1 with one plain offer sentence:
  “One-to-one online English lessons for IELTS, Business English and interview preparation.”
  The two service names are the page’s only `<h3>` headings (`#ielts-title`,
  `#business-title`), each inside an anchored article (`#ielts`, `#business`) and wired by
  `aria-labelledby` to its own heading. The FAQ answer to “Which lesson should I choose?”
  links to those two articles. The older audit checklist mentions three H3s; the page has
  two service names, so there are two. Headings remain one H1 and seven H2s.
- **Metadata / structured data.** Title is `Paul Sunday | Online English Tutor for IELTS &
  Business` (55 characters); the existing description is kept (147 characters). `og:title`,
  `og:description`, `twitter:card`, `twitter:title`, `twitter:description` and
  `theme-color` are present. One valid JSON-LD `@graph` describes the `WebSite`, `Person`
  (same public Preply/Instagram/YouTube links) and two `Service` offers (IELTS preparation,
  Business English & interviews) using only public, verifiable facts. No price or rating
  aggregate is invented. No `canonical`, `og:url`, `og:image` or `sitemap.xml` is added
  because there is no production origin yet (see the go-live checklist below).
- **Icons / install metadata.** The original sparkle mark in `favicon.svg` is now the source
  for `favicon-16.png`, `favicon-32.png`, a 16/32/48 px `favicon.ico`,
  `apple-touch-icon.png` (180×180, opaque #18221B), `icon-192.png`, `icon-512.png` and
  `site.webmanifest`. `robots.txt` allows crawling and waits for a real sitemap origin.
- **Responsive images.** The About portrait and the steps photograph use `srcset`/`sizes`
  with 480 px candidates (steps also 800 px). The video poster uses `<picture>` with
  512/768/1024 px WebP candidates and the untouched JPG as fallback. Every candidate is
  local and derived from Paul’s real supplied photos. Images keep explicit dimensions,
  below-the-fold `loading="lazy" decoding="async"` stays in place, and the CSS colour grade
  applies to every poster candidate.
- **Phrasebook layout stability.** The stage and the static fallback share one reserved
  grid box on a `.phrases-stage` of `height: var(--phrase-stage-h)`. Before the bundle is
  ready the fallback is visible inside that box while the stage is `visibility: hidden`
  (not `display: none`); Previous/Next, count and hint are revealed by `.phrases.is-ready`.
  When Three.js mounts, the fallback only changes to `visibility: hidden` — no height is
  added or removed. Decoration stays on the existing `::before`/`::after`, with no extra DOM.
  The bundle is re-exported from `phrase-carousel.js` as `phrase-carousel.bundle.js`
  (550,095 B; Three.js MIT notice retained).
- **Preview server.** `serve.mjs` now gzips text assets when the request accepts gzip
  (adding `Vary: Accept-Encoding`), sends `application/manifest+json` for the manifest, and
  adds `Referrer-Policy`, `X-Frame-Options` and a camera/microphone/location
  `Permissions-Policy`. The cache headers remain no-store. Every local asset URL and both
  lazy-import URLs carry the single release token `20261229-seo`.

### Evidence (local, headless Chromium)

Harness: `_tmp/seo-vision-qa/qa.mjs`; final report `paul-seo-audit/after/qa-report.json`
(finished 2026-12-29T11:59:03Z); screenshots `paul-seo-audit/after/screenshots/`;
static checks `_tmp/seo-vision-qa/static-check.json`; anchor/network probe
`_tmp/seo-vision-qa/probe.json`.

- **Layout:** at 1440×900, 1920×1080, 768×1024, 390×844, 360×800 and 320×568 there is no
  horizontal overflow, one H1 that wraps to two lines at all six widths, five CTA labels
  reading “Book a trial lesson”, and every image loaded after scroll-through. Page heights:
  7,419 / 7,555 / 8,321 / 8,913 / 8,974 / 9,193 px. The offer plus proof rail fits the first
  view at 1440 (proof 670–872, CTA bottom 614) and 390 (proof 540–766, CTA bottom 504); it
  also fits at 1920 and 768. At 360×800 and 320×568 the rail starts in view but runs below
  the fold, as before.
- **CLS — the phrasebook jump:** the pre-fix audit measured **0.0281 at 1440** and **0.0159
  at 390**, driven by inserting/replacing the fallback in the layout. After the reserved-box
  fix, scrolling straight to `#phrases` and waiting for `is-ready` produces **ΔCLS 0.00000
  at all six widths**. The phrase section’s height is identical before and after readiness
  at every width (780.5 / 800 / 873.1 / 851.8 / 845.9 / 826.7 px), and the stage height is
  532.8 / 544 / 445.4 / 358.8 / 331.2 / 312 px. Initial-load CLS (before scrolling) is
  0.01152 / 0.00587 / 0.01198 / 0.00460 / 0.00474 / 0.01572; these small font-loading
  shifts are unchanged by the phrasebook swap. No CLS entry after the phrases in any run.
- **Phrasebook:** ready at all six widths, one canvas, controls and hint visible after
  readiness, fallback hidden, counter `01 / 12`. Final interaction: 01 → 02 (Next) → 01
  (Previous) → after drag 02 → after keyboard Next 03. The only code request is
  `/phrase-carousel.bundle.js?v=20261229-seo`; the old unbundled `phrase-carousel.js` and
  `three.*.js` are not requested.
- **Semantics/anchors:** the FAQ “Which lesson should I choose?” link scrolls to `#ielts`,
  landing the article at 94.1 px with the 75 px sticky header clear (19.1 px gap); the
  Business link lands at 94.2 px. The FAQ keeps one-open-at-a-time `<details name="faq">`.
- **Interactions/a11y:** skip link is first Tab and becomes visible, then moves to `#main`;
  video dialog opens one `youtube-nocookie.com` iframe only on click, focus lands on the
  close button; Escape closes, removes the iframe and returns focus to `.video-launch`;
  initial external requests = 0. Reduced-motion context stays ready, steps immediately
  01 → 02, reports `scroll-behavior: auto` and a 0.00001 s transition. No-JS keeps the H1,
  fallback card text and no controls or canvas. Six-viewport console errors = 0, page errors
  = 0, failed local requests = 0. After the dialog is opened, the only external requests
  are the YouTube embed resources.
- **Axe (wcag2a/2aa/21a/21aa/22aa/best-practice):** desktop 40 passes / **0 violations**,
  mobile 40 passes / **0 violations**. 16 desktop and 17 mobile `color-contrast` checks
  remain “incomplete” because axe cannot determine a backdrop over gradients/pseudo-elements;
  these are not passes or failures and were not manually counted as either here. The earlier
  mobile wordmark `label-content-name-mismatch` is absent.
- **Metadata/static:** title 55 chars, description 147 chars; JSON-LD parses and has
  WebSite + Person + two Service entries; no canonical/og:url/og:image; 18 local
  `src`/`href` references resolve; all manifest icons exist; `node --check` passes for
  `main.js`, `phrase-carousel.js`, the bundle and `serve.mjs`.
- **Gzip (level 6, measured):** index.html 25,052 → 6,394 B; styles.css 45,490 → 9,825 B;
  main.js 3,714 → 1,527 B; phrase-carousel.bundle.js 550,095 → 139,224 B;
  site.webmanifest 634 → 324 B. The preview server was also checked on an ephemeral port:
  gzip/`Vary` and the 404 path work, fonts/WebP/ICO are not compressed, manifest is sent as
  `application/manifest+json; charset=utf-8`, and `nosniff` / `X-Frame-Options: DENY` /
  referrer / permissions headers are present. A CSP is not set.

### Remaining before a public launch (domain-gated)

1. Choose the production origin and URLs, then add an absolute `rel="canonical"`, `og:url`,
   `og:image` (plus image dimensions and alt) and a real Twitter image; generate
   `sitemap.xml` with that origin and add its absolute `Sitemap:` line to `robots.txt`.
   Do not invent a domain; these were intentionally not added.
2. Have the production host serve the same clean-URL index, correct manifest MIME type,
   HTTPS, HSTS, and ideally brotli/HTTP cache policy. `serve.mjs` is only a local preview.
3. Re-run the external Rich Results Test, Google Search Console / Bing Webmaster
   verification, and field Core Web Vitals after the domain is live. The numbers above are
   local lab evidence, not ranking or field-CWV claims. No deployment, push or domain was
   performed in this pass; the live preview process needs a restart to pick up `serve.mjs`.
