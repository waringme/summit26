# BBC Sport Page Migration Plan

Migrate `https://www.bbc.co.uk/sport` to AEM Edge Delivery Services with a full end-to-end workflow (analysis → content import → design/styling), pausing once after analysis for your review before anything is built. **Note: executing the work requires Execute mode; in plan mode this artifact stays read-only.**

## Objectives

- **Source page:** `https://www.bbc.co.uk/sport`
- **Scope:** Single page
- **Depth:** Full migration (analysis + content import + design to match original)
- **Review gate:** Pause after analysis for approval before import/styling

## Context From Prior Work

This project already has BBC homepage migration in place, which this page can build on:
- **Existing block variants:** `cards-news`, `columns-feature`, `carousel-media` (with CSS styled to BBC's design)
- **Design system:** `styles/brand.css` with BBC tokens (Reith serif/sans fallbacks, near-black text on white)
- **Project config:** detected as `xwalk`, preview `waringme/summit26`
- **Import tooling fix:** the shared helix-importer `cwd` patch is already applied

The Sport page is structurally similar to the homepage (story-card grids, feature promos, media rows), so analysis will **prioritize reusing the three existing variants** and only create new variants where Sport-specific modules (e.g. live scores, fixtures/results tables, league standings) don't fit.

## Approach

### Phase 1 — Analysis (READY TO RUN → review gate)
1. Scrape the page: cleaned HTML, screenshot, metadata, and downloaded images.
2. Identify section boundaries and content sequences.
3. Determine authoring approach per section (default content vs. blocks); match against the 3 existing variants first (reuse threshold), flag any genuinely new Sport-specific variants.
4. Produce analysis artifacts and a short summary of proposed structure, reused blocks, and any new variants.
5. **Pause for your review** before building.

### Phase 2 — Content Import (after approval)
6. Confirm project config (already `xwalk`); add a `sport` page template.
7. Generate/extend import infrastructure (page template, block mappings, parsers, transformers) — reusing existing parsers where variants are reused.
8. Generate and run the bundled import script to produce EDS content at the `/sport` path.
9. Verify the imported content structure.

### Phase 3 — Design / Styling Migration (after approval)
10. Reuse existing BBC design tokens; extract any additional tokens if Sport introduces new colors/patterns.
11. Style any new block variants to match the original (existing variants already styled).
12. Render and visually verify the migrated page against the original; iterate on fixes.
13. Final review and hand-off.

## Notes & Considerations

- BBC is personalized and bot-protected; as with the homepage, if the live page can't be read cleanly the migration will work from the captured snapshot. Read-only style extraction against the live page worked previously and will be used for design.
- Sport-specific dynamic modules (live scores, in-play data, fixtures) have no static equivalent — these will be captured as static promos/tables and flagged during analysis.
- Header/footer navigation remains out of scope unless requested separately.
- The local preview server needed a repo-rooted instance last time (port 3001); the same approach will be used for visual verification.
- Confirm you have the right to reproduce the source content.

## Checklist

### Phase 1 — Analysis (active)
- [ ] Scrape BBC Sport page (HTML, screenshot, images, metadata)
- [ ] Identify section structure and content sequences
- [ ] Determine authoring approach; reuse existing variants, flag new ones
- [ ] Produce analysis artifacts + summary
- [ ] **Review gate:** present analysis for approval before building

### Phase 2 — Content Import (pending approval)
- [ ] Confirm project config; add `sport` page template
- [ ] Generate/extend import infrastructure (mappings, parsers, transformers)
- [ ] Generate and run bundled import script
- [ ] Verify imported content

### Phase 3 — Design / Styling (pending approval)
- [ ] Reuse/extend design tokens for Sport
- [ ] Style any new block variants to match original
- [ ] Render and visually verify vs. original; iterate
- [ ] Final review and hand-off

> **You asked to execute Phase 1, but the session is currently in plan mode**, which only permits read-only planning. To actually run the scrape and structural analysis, please switch to Execute mode (approve/exit the plan). The moment you do, I'll start Phase 1 and pause at the review gate before any import or styling.
