# FIFA.com Migration Plan

Migrate the FIFA website homepage (`https://www.fifa.com/`) to AEM Edge Delivery Services with a full end-to-end workflow (analysis → content import → design/styling), running straight through without a review gate.

## Objectives

- **Source page:** `https://www.fifa.com/` (homepage)
- **Scope:** Single page
- **Depth:** Full migration (analysis + content import + design to match original)
- **Review gate:** None — runs end to end

## Context From Prior Work

This project already contains two BBC migrations (homepage + Sport) with existing infrastructure that *may* partially apply — but **FIFA.com is a different site with its own design system**, so this migration will largely start fresh:
- **Existing block variants** (`cards-news`, `columns-feature`, `carousel-media`, `carousel-fixtures`): candidates for reuse only where FIFA's modules genuinely match; expect new FIFA-specific variants.
- **Design system** (`styles/brand.css`): currently BBC tokens — FIFA has a distinct brand (blue palette, different typography), so new design tokens will be extracted. To avoid clobbering the BBC design, FIFA styling will be scoped carefully (new brand tokens / block CSS).
- **Project config:** `xwalk`, preview `waringme/summit26` (reused as-is).
- **Import tooling fix:** the shared helix-importer `cwd` patch is already applied.

## Approach

### Phase 1 — Analysis
1. Scrape the page: cleaned HTML, screenshot, metadata, and downloaded images.
2. Identify section boundaries and content sequences.
3. Determine authoring approach per section (default content vs. blocks); reuse existing variants only where they truly match, create new FIFA-specific variants otherwise.
4. Produce analysis artifacts.

### Phase 2 — Content Import
5. Confirm project config; add a `fifa-home` page template with block mappings.
6. Generate/extend import infrastructure (page template, parsers, transformers — FIFA-specific cleanup transformer for its own page shell/ads).
7. Generate and run the bundled import script to produce EDS content.
8. Verify the imported content structure.

### Phase 3 — Design / Styling Migration
9. Extract FIFA design tokens (colors, typography, spacing) from the original; keep them scoped so BBC pages aren't affected.
10. Style new block variants to match FIFA's design.
11. Render and visually verify the migrated page against the original; iterate on fixes.
12. Final review and hand-off.

## Notes & Considerations

- **Different brand from prior work:** FIFA's palette and typography differ from BBC. Design-token changes will be applied carefully so the existing BBC homepage/Sport pages keep their look (e.g. FIFA-scoped tokens or a separate brand layer).
- **Bot protection / dynamic content:** Like most large sites, FIFA may be bot-protected and heavily dynamic (live scores, video, personalized modules). If the live page can't be read cleanly, the migration works from the captured snapshot; design tokens are extracted read-only from the live page. Dynamic modules are captured as static snapshots.
- **URL assumption:** Interpreting `fifa.com` as `https://www.fifa.com/` (homepage). If you meant a specific inner page (e.g. a tournament or news page), tell me and I'll adjust.
- Header/footer navigation is out of scope unless requested separately.
- A repo-rooted preview instance (port 3001) is used for visual verification.
- Confirm you have the right to reproduce the source content.

## Checklist

### Phase 1 — Analysis
- [ ] Scrape FIFA.com homepage (HTML, screenshot, images, metadata)
- [ ] Identify section structure and content sequences
- [ ] Determine authoring approach; reuse existing variants where matching, create new FIFA variants otherwise
- [ ] Produce analysis artifacts

### Phase 2 — Content Import
- [ ] Confirm project config; add `fifa-home` page template + block mappings
- [ ] Generate import infrastructure (parsers, FIFA-specific cleanup transformer)
- [ ] Generate and run bundled import script
- [ ] Verify imported content

### Phase 3 — Design / Styling
- [ ] Extract FIFA design tokens (scoped so BBC pages are unaffected)
- [ ] Style new block variants to match FIFA original
- [ ] Render and visually verify vs. original; iterate
- [ ] Final review and hand-off

> **Ready to begin.** This plan is finalized for `https://www.fifa.com/`. Switch to Execute mode to start Phase 1 (scrape + structural analysis) and I'll run straight through all three phases without stopping. If you actually meant a specific FIFA inner page rather than the homepage, let me know before execution.
