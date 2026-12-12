---
name: Lin Groundwater Hydraulics Group
description: Graphite instrument stages and silver reading pages for groundwater research.
colors:
  on-stage-accent: "#96ebfa"
  action-ink: "#105271"
  stage: "#091621"
  stage-raised: "#132a3a"
  stage-edge: "#597789"
  on-stage: "#f3f9fc"
  on-stage-muted: "#bbcfda"
  page: "#f1f5f6"
  page-depth: "#e4ebee"
  surface: "#fcfdfe"
  surface-strong: "#ffffff"
  text: "#10212d"
  text-soft: "#233b48"
  text-muted: "#455b68"
  rule-strong: "#8197a3"
typography:
  display:
    fontFamily: '"Newsreader Variable", Georgia, serif'
    fontSize: "clamp(3.6rem, 6vw, 5.85rem)"
    fontWeight: 440
    lineHeight: 0.98
    letterSpacing: "-.038em"
  headline:
    fontFamily: '"Newsreader Variable", Georgia, serif'
    fontSize: "clamp(2.35rem, 4.4vw, 4.5rem)"
    fontWeight: 465
    lineHeight: 1.035
    letterSpacing: "-.033em"
  title:
    fontFamily: '"Newsreader Variable", Georgia, serif'
    fontSize: "clamp(2.2rem, 3.45vw, 3.7rem)"
    fontWeight: 470
    lineHeight: 1.055
    letterSpacing: "-.03em"
  body:
    fontFamily: '"Inter Variable", system-ui, sans-serif'
    fontSize: "clamp(1rem, .95rem + .24vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  action:
    fontFamily: '"Inter Variable", system-ui, sans-serif'
    fontSize: ".875rem"
    fontWeight: 550
    lineHeight: 1.5
  label:
    fontFamily: '"JetBrains Mono", ui-monospace, monospace'
    fontSize: ".76rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: ".035em"
rounded:
  control: "3px"
  editorial: "4px"
  pulse: "99px"
  stepper: "50%"
spacing:
  space-4: "1rem"
  space-5: "1.25rem"
  space-6: "1.5rem"
  space-8: "2rem"
  editorial-section: "clamp(5rem, 10vw, 9rem)"
components:
  navigation:
    textColor: "{colors.on-stage-muted}"
    padding: ".5rem clamp(.28rem, .53vw, .7rem)"
  navigation-current:
    textColor: "{colors.on-stage}"
  research-action:
    typography: "{typography.action}"
    backgroundColor: "{colors.on-stage-accent}"
    textColor: "{colors.stage}"
    rounded: "{rounded.control}"
    padding: ".6rem 1.15rem"
  collaboration-action:
    typography: "{typography.action}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.control}"
    padding: ".6rem 1.15rem"
  collaboration-action-hover:
    backgroundColor: "{colors.on-stage-accent}"
    textColor: "{colors.stage}"
  pulse:
    backgroundColor: "{colors.stage-raised}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.pulse}"
    padding: ".65rem 1.15rem"
  topic-selected:
    backgroundColor: "{colors.on-stage-accent}"
    textColor: "{colors.stage}"
    rounded: "{rounded.editorial}"
    padding: ".6rem .8rem"
  paper-stepper:
    textColor: "{colors.on-stage}"
    rounded: "{rounded.stepper}"
    size: "44px"
  publication-search:
    backgroundColor: "{colors.surface-strong}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: ".72rem"
  copy-bibtex:
    textColor: "{colors.action-ink}"
    rounded: "{rounded.editorial}"
    padding: ".65rem .84rem"
  copy-bibtex-hover:
    textColor: "{colors.surface}"
    backgroundColor: "{colors.action-ink}"
  glossary-entry:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.editorial}"
    padding: "1.15rem"
---

# Design System: Lin Groundwater Hydraulics Group

## Overview

**Creative North Star: "The aquifer cutaway"**

The opening question and the illuminated well share a graphite stage. Survey lines and registration marks frame the model. The pumping control leads into a four-step explanation of drawdown.

Silver pages give papers, field notes and people room to read. The publication globe brings the dark stage back for browsing. Each selection pairs a study with its source, so the reader can inspect the original.

This specification supersedes the visual and motion instructions in the [root prototype notes](../../DESIGN.md). The research, attribution and privacy protections still apply. [BaseLayout.astro](../../src/layouts/BaseLayout.astro) loads the shared styles. [mineral.css](../../src/styles/mineral.css) sets the active interface values over the defaults in [tokens.css](../../src/styles/tokens.css) and [global.css](../../src/styles/global.css).

**Key Characteristics:**

- A single research question beside an operable cutaway.
- Cyan controls on graphite, blue links on silver.
- Flat reading pages with credited figures on white mounts.

## Colors

### Primary

Use cyan for the main action, selection and registration marks on dark stages. Use deep blue for links and controls on light pages.

### Neutral

Graphite carries the model, globe, masthead and footer. Raised surfaces separate controls from the stage. Use silver for the page and a deeper silver for filters and supporting material. White preserves the background of a printed figure.

**The Figure Rule.** Apply the interface palette to the frame. Preserve the source colors, axes, units, legend and labels inside it.

## Typography

Newsreader sets the opening question, field-note headlines and paper titles. Inter carries reading text and actions. JetBrains Mono aligns dates, identifiers and counts. Use the Traditional Chinese font stacks from `tokens.css` with `lang="zh-Hant"`.

The type scale is fluid. The home display shifts to `clamp(2.65rem, 11.6vw, 4.65rem)` at 740px and below. Long paper titles use `clamp(2rem, 2.95vw, 3.12rem)` with 1.09 line height. Keep the complete title and allow the DOI to wrap.

## Layout

- **Home.** A centered width of `min(1280px, 91vw)` divides into 0.93fr for text and 1.07fr for the model. At 740px and below, place the model below the question and keep the two actions side by side.
- **Reading.** The standard shell caps at 1180px with 1.25rem side padding. Field-note bodies cap at 72ch, with direct paragraphs and lists at 58ch. At 900px and below, stack project details, paper headers and timeline rows.
- **Publications.** The globe sits left of the selected study in a 1.32fr to 1fr grid. At 720px and below, a labelled select replaces the topic buttons. The globe and stepper precede the plate and citation.
- **Arena.** At 820px and below, stack the introduction and artwork. Keep the roster, journal and game controls distinct from the research archive.

## Elevation & Depth

Fine rules separate reading rows. The shared shadow (`0 18px 46px -28px rgb(14 44 63 / .32)`) lifts mounted figures and photographs. The 2.5D preview can separate planes. The enlarged reader shows the source image without filters or blending.

Use the timings in [juice.js](../../src/utils/juice.js) for the local response to input. The hold lasts 34ms, the flash 92ms and the ring 260ms. Under reduced motion, skip page travel and animated feedback, keep the cutaway still and retain direct selection.

## Shapes

Use 3px corners for home actions and archive fields, 4px for plates, topic controls and glossary entries. The pumping control is a capsule. Circular previous and next controls flank the paper count. Keep registration marks outside the printed image.

## Components

- **Navigation.** The sticky masthead has a 76px minimum height. At 1120px and below it uses 66px and an expandable menu. Mark the current route with `aria-current`. Escape closes the menu and returns focus. Without JavaScript, links wrap.
- **Actions.** The filled research link and outlined collaboration link have a 48px minimum height. Hover fills the outlined link. The shared keyboard focus style has a 2px blue outline offset by 4px with a light surround. The masthead uses cyan focus.
- **Pumping.** Keep the well section, aquifer, well screen and piezometric surface identifiable. Retain the conceptual description of the plot and the labels `Q(t)` and `s(t)` through all four steps.
- **Globe and plates.** Support drag, arrow keys and previous or next buttons. Keep the selected title, credit, adaptation notice, license where supplied, flat view and enlargement together. [PaperPlate.astro](../../src/components/PaperPlate.astro) links previews to studies and detail images to the full plate.
- **Archive and glossary.** Label search and filters, announce result counts and retain Reset. Glossary entries use a flat border that darkens on hover or focus within. Copy BibTeX disables during the clipboard request and announces success. On failure it opens and selects the citation for manual copying.
- **Films and residents.** Preserve user-initiated research films and available captions. Retain resident names, pause controls, roster filters, game rules and scoring.

## Do's and Don'ts

### Do:

- **Do** keep all 49 studies reachable. The figure filter includes 48 studies. The remaining study, `2025-02-14`, carries an author-manuscript title block.
- **Do** preserve the DOI, BibTeX, credits, source links and licenses supplied for each record.
- **Do** keep keyboard and touch controls available and preserve the distinction between current members and graduates.

### Don't:

- **Don't** present conceptual curves or simulated results as field observations.
- **Don't** count the title block as a figure or replace a source plate with a stylized preview.
- **Don't** expose private manuscripts, reviewer material, student records or internal notes.
