# Lin Groundwater Hydraulics Group: Design Contract

## Phase 1 homepage prototype

The homepage combines cool mineral paper with a dark aquifer specimen stage. Newsreader sets headings, Inter sets reading text, and JetBrains Mono sets plot labels and publication metadata. The People section holds the conference photograph and its location caption.

The quarter-cutaway shows the well screen across the aquifer interval and the piezometric surface above the strata. The metallic finish, studio reflections, surveyed plinth, and launch and settle curves draw on CYCU_promotion PR #30 at `fbc51ab`. Pumping and plot transitions use a 110 ms local hold and a 260 ms shock ring. A silent render introduces the pumping impulse. Pointer or keyboard interaction loads the live scene. A still from the same camera serves readers who prefer reduced motion. The original films and captions open in a shared dialog with keyboard controls.

The collaboration exhibit uses the CYCU and LSU cutouts with the original night shader. Both photographers and share-alike licenses are credited in the homepage footer.

The tokens live in `src/styles/tokens.css`. Astro handles page transitions. The homepage releases its renderer, observers, media, and input handlers on navigation.

## Craft pass (December 2026)

These rules replace any older statement below that disagrees with them.

- **One grid.** `--measure`, `--gutter` and `--grid-gap` in `src/styles/tokens.css` place the header, heroes, sections and footer on the same left and right edges. `.shell` is that measure. Do not add a page-specific `max-width` to a section.
- **One place per part.** `masthead.css` holds the header, the menu sheet and the footer. `ledger.css` holds the ruled entries, columns and openings of the secondary pages. `craft.css` loads last and holds shared rhythm, buttons and the reading page. Change a rule where it lives instead of overriding it later.
- **Rules, not boxes.** Text entries sit between hairlines. A box is for an instrument the reader operates or for a picture.
- **Chinese type.** The site carries its own Noto Sans TC and Noto Serif TC cuts (`src/styles/cjk.css`, SIL OFL 1.1). After Chinese wording changes, build, run `scripts/subset_cjk_fonts.py` with the two source fonts, and build again. Set Chinese headings with `Phrase.astro`: they turn at punctuation first and never inside a term. Add new terms to `src/lib/phrase.ts`.
- **Type scale.** `--step--1` (13px) to `--step-6` (page titles) in `tokens.css`. Nothing is smaller than 13px outside figures. Only the home hero is larger than step 6. Sections use step 5, entries step 3 or 4.
- **Monospace is for data and code.** Labels, dates and credits use Inter in sentence case.
- **One button, one radius, one ring.** `.btn` in `craft.css` sets 48px, `--radius` and step 0; older button classes take the same rule. Focus is a 2px outline.
- **Home order.** Hero, drawdown figure, AQUIFER WARS, research themes, the group's research, selected publications, research videos, people, notes, collaboration.
- **Drawdown figure.** `src/lib/drawdown-figure.ts` computes the curves and `drawdown.css` styles them. Every curve has a direct label, and the figure is marked "Schematic, not field data".
- **Publications order.** Header, searchable index, research globe, interactive studies, representative papers, retrospective. The index groups records by year, highlights matches and keeps its state in the address. The first record is visible without scrolling. Names in bold come from `src/data/authorNames.ts`, topics from `src/data/publicationTopics.ts`.
- **Paper pages.** Authors, journal, plain-language summary, DOI and figure come first; the interactive model follows.
- **Motion.** Pages change in one cut with the header held in place. State changes take 120 to 200 ms and the menu sheet 200 ms. Hover styles apply only to devices that hover, and only to things that can be pressed. Pictures have a hard lower edge; there is no fade into the page.

## AQUIFER WARS showcase

`GameShowcase.astro` sits directly under the first screen of the home page and after the research themes on the summary pages. It fills about two thirds of one screen; the way into the codex follows, and the four schools and the facts fold away below that. It opens the game in a new tab and never embeds it.

- Media near the viewport only: a silent 7.4 s loop under 1.5 MB. The loop pauses off screen and has its own pause control. Reduced motion gets a still picture.
- The film window creates its player on opening and removes it on closing. The opening film streams from the game site; the two trailers are 720p files under 10 MB. Masters stay out of this repository.
- Styles sit in `src/styles/game-showcase.css` and are written into the page beside the section, because a separate stylesheet held back the first screen.
- Chinese text uses a cut-down Noto Sans TC (SIL OFL 1.1) in `public/media/aquifer-wars/fonts/`. New Chinese wording needs a new cut.

## AQUIFER WARS codex

`/aquifer-wars-codex/` is the field dossier of the game: four schools, 16 units, 20 buildings, four ultimates, and the six story missions. It is in Chinese only, like the game; the English home page says so beside the link.

- **Sources**: `scripts/build_aquifer_codex.mjs <game folder>` reads names, values, lines, and the script of the missions from the game into `src/data/aquiferCodex.generated.json`. Explanations sit in `src/data/aquiferCodexNotes.ts` and follow the physics audit of the standard rules of the game. Free matches can choose a mode that solves the flow equation, so a claim that is not true of that mode names the standard mode. Every file states what the game simplifies. A unit that the game models on a paper shows that paper, taken from the data of the game, and links to its DOI when it is not in the archive. Papers are given by id, and an unknown id stops the build.
- **Look**: near-black blue, one tint per school, cut corners, GenYoMin2 for titles, Noto Sans TC for text, and Oxanium for numbers. The background figure of each school (Theis curves, mesh and contours, calibration rings, variogram) is computed in `src/lib/codex-textures.ts` during the build.
- **Pictures**: renders and line drawings come from the same 3D models. Dossiers wait in `<template>` elements, so their pictures load on opening. Voice files load on a click and never play by themselves.
- **Story**: the outcome of each mission is sealed until the reader opens it. The seals are `<details>`, and a map shows its fault only after unsealing. Without JavaScript all four schools are listed and the seals still open; dossiers need JavaScript.
- **Fonts**: `scripts/aquifer_codex_fonts.py` cuts the fonts of the codex and of the showcase. Run it after a change of wording; `node --experimental-strip-types --test tests/aquifer-codex.test.mjs` names missing characters.
- **Entry**: a text link in the showcase and the band `.aw-codex` above the fold-out with the four schools. The home page loads one lazy picture for it and nothing from the codex.

## 0. Research Log

- **Reference structure**: reviewed the public EARTHE Lab / EARTH Lab pattern of a clear mission, people, research areas, engagement, and outputs. The site borrows the sequence of ideas, not its code, copy, branding, or imagery.
- **Design practice**: reviewed `Owl-Listener/designer-skills` (accessed 2026-07-14). The implementation uses its research-to-IA, hierarchy, typography, colour, responsive, motion, and visual-critique prompts; it does not install the full external suite into the public website.
- **Accessibility**: reviewed `AccessLint/skills` (accessed 2026-07-14). The implementation keeps native headings, links, captions, keyboard focus, reduced-motion rules, and a separate live-DOM audit step. AccessLint remains an audit dependency, not a visual template.
- **Animation**: reviewed the local `research-manim-video-summarizer` contract. Public films are pre-rendered, source-bounded, user-initiated, captioned where available, and paired with an evidence boundary.
- **Publication-film update (2026-07-16)**: the homepage no longer carries a four-film grid. Every public publication appears once in a left-text/right-film archive row, and all 41 public records now have a paper-specific visual explanation.
- **Decision**: the homepage uses one editorial narrative rather than a dashboard: team presence → research evidence → people and practice → four research lines → outputs → collaboration. Visual abstracts belong to the publication archive, where their paper, film, transcript, and evidence boundary can be inspected together.

**Audit note (2026-07-14):** Playwright checks passed for the six primary routes, including one `h1`, a `main` landmark, image alternative text, text links, language metadata, responsive overflow, and video playback. `@accesslint/cli@0.10.0` could not complete its live scan because its CDP bridge returned `Unexpected token 'v', "var Access"... is not valid JSON`; this is recorded as a tooling blocker, not an accessibility pass.

## Purpose

This site is the public research front door for international collaborators, groundwater practitioners, students, and research readers. It should answer four questions in a short visit:

1. What does the group study?
2. What evidence supports the research direction?
3. Who is doing the work, and how is the group active?
4. How can a technically serious collaboration begin?

The visual reference is the clarity of a strong university research group site, including the information density and direct navigation of Stanford-style lab directories. The site is not a code or copy replica of Stanford, EARTHE, or another group.

## Homepage narrative

The homepage follows this order:

1. **Team presence**: a real conference image and one sentence that states the research domain.
2. **Research evidence**: publication count, trajectory, and an explicit evidence boundary.
3. **People and practice**: public team roles and activity photographs.
4. **Four research lines**: analytical well hydraulics; Lagging Theory and groundwater memory; transformation uncertainty; groundwater-informed subsurface energy.
5. **Selected outputs and collaboration**: a searchable publication path and a specific invitation to bring a technical question.

The home page has one `h1`. Section headings use `h2`, and item headings use `h3`. Navigation remains short:

`Home / Projects / Publications / People / Notes / Collaborate / About`

Training, Network, Open Tools, Glossary, Explain­ers, and About remain available through the footer and relevant contextual links.

## Team page proof sequence

The People page is an evidence-led group record rather than a directory of equal profile cards. It follows this order:

1. **Shared identity**: one real team photograph and a direct statement of the group's research practice.
2. **Research direction**: the faculty lead and the four connected research lines.
3. **Graduate work**: completed student topics, with thesis titles shown in both English and Traditional Chinese when supplied.
4. **Published evidence**: verified journal metadata, DOI links, and first-page previews from the published papers.
5. **Group life**: real conference, poster, and working-meal photographs.

Graduated researchers are not shown as current students. Publication author names follow the journal record, while roster names follow the group record supplied for the website.

## Visual system

- **Base**: paper white and pale mineral green, with deep ink for headings.
- **Primary signal**: groundwater teal for links and measured hydraulic content.
- **Semantic accents**: brick for lagging or caution, ochre for uncertainty, and muted thermal red for energy.
- **Xiaolin shared room**: notebook paper, mineral green, and brick remain the base. Counterclaw's opposition layer uses carapace ink (`#2b1718`), shell red (`#8f2f2f`), ember red (`#c64a3c`), and pale shell wash (`#f6e5df`). These colors identify the fictional rival and never carry meaning without a resident or action label.
- **Typography**: a readable system sans for body text and navigation; the existing serif display face is reserved for major research statements and publication titles.
- **Measure**: body text stays near 65–75 characters per line; paragraph line-height remains at least 1.6.
- **Geometry**: square or lightly rounded controls, full-width bands, editorial rows, and image-led figures. Avoid nested cards and repeated dashboard tiles.
- **Publication-film labels**: use reader-facing labels such as `Visual explanation`, `In preparation`, and `Based on the published study`. Keep QA and production terminology out of public copy. Do not imply field validation where none exists.

### Xiaolin shared-room primitives

- **Resident label**: a compact text label naming `Xiaolin` or
  `Counterclaw / 對鉗`; color is secondary to the written identity.
- **Action label**: a monospaced label for one defined rival action. It appears
  only on Counterclaw work and must remain legible at 200% zoom.
- **Exchange pair**: an editorial two-column row linking one Xiaolin target to
  one Counterclaw response. A visible rule and directional claw mark express
  the relationship; the row stacks target first and response second below
  900 CSS pixels.
- **Tension note**: a short, bordered statement of the unresolved creative
  problem. It uses shell wash, carapace ink, and a written `Unresolved
  tension` label rather than relying on red alone.
- **States**: links retain the site's underline treatment, receive a visible
  focus outline, and use transform only for the existing arrow affordance.
  There is no decorative looping motion in the rival layer.

### Shared-room personas and accepted debt

- A first-time reader must understand that both residents are fictional and
  that opposition concerns creative work, not a real person.
- A returning reader must be able to follow target, response, action, and open
  tension without opening repository files.
- A keyboard or screen-reader user receives the same sequence and labels as a
  visual reader; exchange order is target before response.
- Accepted debt for the first release: the archive shows one chronological
  stream rather than a filterable conversation graph. The explicit target
  link and latest exchange panel preserve comprehension without client-side
  code.

## Media rules

- Team photographs are real project or conference images with specific alt text and captions.
- The homepage hero is one full-bleed team photograph with the research statement set directly over the image. It is not a split text/media layout and the copy is not enclosed in a card.
- The hero's pumping-test trace is explicitly labelled as conceptual. It may explain the sequence from pumping to measured drawdown and interpretation, but it must not imply that a schematic curve is field data.
- Hero motion uses GSAP only to reveal existing content and draw the conceptual trace. The static HTML/SVG is complete without JavaScript, and `prefers-reduced-motion` leaves every element visible in its final state.
- The hero image is eager; the activity mosaic and publication-film posters are lazy-loaded.
- Video never autoplays. Its poster uses a dedicated play control; after activation, the native controls provide seeking, captions, volume, and full-screen playback. The no-JavaScript fallback retains native controls.
- Manim output may be used only when the source paper or bounded concept ledger supports the storyboard. Public pages expose the finished visual and its evidence boundary, not private manuscript drafts.
- No publication page may describe a conceptual curve as a field observation.

## Content and evidence rules

- A publication claim must point to a DOI, public bibliographic record, or the publication feature data.
- A developing framework is labelled as a concept or demonstration.
- Do not publish unpublished manuscript files, reviewer material, internal notes, private student records, or unsupported rankings.
- The publication archive is the source of truth for the public list. Each record should appear once; themes are tags, not duplicate copies.
- English is the primary site language. `/zh/` provides a Traditional Chinese summary of the research direction and collaboration entry point.

## Implementation and accessibility

- Astro remains static-first. Do not add a client-side framework for the homepage unless the interaction cannot be expressed with native HTML/CSS.
- Use real links, headings, lists, captions, and video controls before adding JavaScript.
- Keep entrance motion between 0.5 and 1.4 seconds, animate transforms and opacity rather than layout properties, and avoid continuous decorative loops.
- The publication-film player is a reusable progressive-enhancement primitive: poster and native controls are the baseline, while JavaScript replaces the resting controls with one keyboard-operable play button and restores native controls after activation.
- Keyboard focus must be visible. Text and controls must meet WCAG 2.2 AA contrast. Reduced-motion users receive no transform or autoplay effects.
- Use the selected information-architecture, hierarchy, type, colour, motion, and critique guidance from `Owl-Listener/designer-skills` as design review prompts, not as a reason to copy a template.
- Use `@accesslint/cli` or equivalent local audit tooling for accessibility checks. Do not install the entire AccessLint skill repository into the public website.

## Maintenance boundaries

- Preserve existing concept, publication detail, field-note, tool, training, and service routes unless a redirect is explicitly documented.
- Keep `base: /yflin_web` and the GA4/Search Console/visibility assets intact.
- Exclude `.codex-review`, `.omo/evidence`, `.superpowers`, `media-qa`, `test-results`, `reports`, environment files, and local preview artifacts from any public source repository.
- Every visual redesign must pass `npm.cmd run build`, the evidence gate, prose lint, Lighthouse, and browser QA at 375, 768, 1280, and 1440 CSS pixels.
