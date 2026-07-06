# BBC Homepage Migration Plan

Migrate the home page of `https://www.bbc.co.uk/` to AEM Edge Delivery Services, matching the original design. Phase 1 (analysis) is ready to run; we pause for review before content import and styling.

## Objectives

- **Source page:** `https://www.bbc.co.uk/` (homepage)
- **Scope:** Single page
- **Design:** Match the original site's visual design (extract design tokens, style blocks)
- **Gate:** Review analysis results before proceeding to full import + styling

## Approach

The migration runs in three phases. Phase 1 is analysis-only — we pause and review before building anything. Phases 2 and 3 execute the actual content import and design migration once you approve.

### Phase 1 — Analysis (READY TO RUN → review gate)
1. Scrape the BBC homepage: capture cleaned HTML, screenshots, metadata, and download images.
2. Identify page structure: detect section boundaries and content sequences.
3. Determine authoring approach per section: default content vs. blocks, and map to available EDS blocks (reusing existing blocks where possible, flagging new variants needed).
4. Produce analysis artifacts (structure JSON, screenshots, block-variant list) and a short summary of effort/blocks required.
5. **Pause for your review** of the proposed structure and block mapping.

### Phase 2 — Content Import (after approval)
6. Generate import infrastructure: block parsers and page transformers for the identified structure.
7. Generate a bundled import script and run it to produce the EDS content.
8. Preview the imported content locally and compare rendering against the original.

### Phase 3 — Design / Styling Migration (after approval)
9. Extract design tokens (colors, typography, spacing) from the original site.
10. Style each block/variant to visually match the original.
11. Visual critique pass: compare migrated page against the original and iterate on fixes.
12. Final review and hand-off.

## Notes & Considerations

- **BBC homepage is complex and dynamic** — heavy JavaScript personalization, many content modules, and possible anti-scraping measures. Some content may render differently than a logged-out static scrape. We'll work from the scraped snapshot.
- **Legal/reproduction:** BBC content is copyrighted. This migration is assumed to be for a technical/demo/evaluation purpose. Confirm you have the right to reproduce the content.
- New block variants may be required for BBC-specific modules (news grids, media promos); these will be flagged during analysis.

## Checklist

### Phase 1 — Analysis (active)
- [ ] Scrape homepage (HTML, screenshots, images, metadata)
- [ ] Identify section structure and content sequences
- [ ] Determine authoring approach and map blocks (flag new variants)
- [ ] Produce analysis artifacts + summary
- [ ] **Review gate:** present analysis for approval before building

### Phase 2 — Content Import (pending approval)
- [ ] Generate import infrastructure (parsers, transformers)
- [ ] Generate and run bundled import script
- [ ] Preview imported content and compare with original

### Phase 3 — Design / Styling (pending approval)
- [ ] Extract design tokens from original site
- [ ] Style blocks/variants to match original
- [ ] Visual critique and iterate on fixes
- [ ] Final review and hand-off

> **Ready to begin Phase 1.** Executing this work (scraping, analysis) requires switching to Execute mode — approve/exit plan mode and I'll start the scrape and structural analysis, then pause at the review gate before any import or styling.
