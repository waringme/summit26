/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: BBC homepage site-wide cleanup.
 *
 * Removes non-authorable page shell/chrome and injected third-party widgets so
 * the import contains only page-level authorable content (the story-card grids,
 * feature promos and media carousels inside `article.IndexPage`).
 *
 * All selectors below were verified against migration-work/cleaned.html and are
 * annotated with the line where each was found.
 *
 * ⚠️ Index-safety note: the block parsers key off
 * `article.IndexPage > section:nth-of-type(N)`. `:nth-of-type` only counts
 * sibling `<section>` elements, so every element removed here is a NON-section
 * element (div / header / nav / footer / iframe / hr). Removing them does NOT
 * shift the section indices the parsers depend on.
 */

const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

/**
 * Resolve the helix-importer DOMUtils.remove helper, with a self-contained
 * fallback.
 *
 * In the real import pipeline `WebImporter.DOMUtils.remove` is always present.
 * The live-URL validator, however, injects helix-importer as a UMD bundle; on
 * webpack/AMD single-page apps (BBC ships `window.define.amd`) the UMD wrapper
 * takes the AMD branch and never assigns a `WebImporter` global, which would
 * otherwise throw "WebImporter is not defined". This resolver prefers the real
 * helper wherever it lives and degrades to an equivalent querySelectorAll+remove
 * so the exact same elements are stripped in both environments.
 */
function removeSelectors(root, selectors) {
  const wi = (typeof WebImporter !== 'undefined' && WebImporter)
    || (typeof globalThis !== 'undefined' && globalThis.WebImporter)
    || (typeof window !== 'undefined' && window.WebImporter)
    || null;
  if (wi && wi.DOMUtils && typeof wi.DOMUtils.remove === 'function') {
    wi.DOMUtils.remove(root, selectors);
    return;
  }
  // Fallback: same semantics as WebImporter.DOMUtils.remove.
  selectors.forEach((selector) => {
    root.querySelectorAll(selector).forEach((el) => el.remove());
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Overlays / modals / injected widgets that can block or pollute block parsing.
    removeSelectors(element, [
      '#edr_survey', // eDigitalSurvey "Online Quality Survey" overlay + iframe (cleaned.html:2)
      '.Backdrop-styles__BackdropStyled-sc-9f7d4825-0', // modal/nav backdrops (cleaned.html:13, 178)
      '.Drawer-styles__DrawerBackgroundStyled-sc-211ba7ec-0', // mobile nav drawer + search (cleaned.html:180)
      '#content-setter', // Piano subscription CMS custom component wrapper inside the article (cleaned.html:397)
      '.tp-container-inner', // Piano checkout iframe container (cleaned.html:398)
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    // Non-authorable page chrome: header, nav, footer, ad slots, tracking frames.
    removeSelectors(element, [
      // --- Advertising slots (interstitial, top, spo, mid_1..mid_7) ---
      '.AdSlot-styles__AdSlotContainerStyled-sc-4b576bed-0', // all Google/dotcom ad containers (cleaned.html:18, 33, 373, 3793 ...)
      '.dotcom-ad', // dotcom ad wrappers (cleaned.html:19, 34, 383, 608 ...)
      '.dotcom-slot', // dotcom ad slot inners (cleaned.html:24, 39, 385)
      // --- Site header + primary navigation chrome ---
      '#bbc-header', // global header (logo, subscribe, sign-in, watch-live) (cleaned.html:48)
      '#main-navigation-container', // primary site navigation (cleaned.html:95)
      '.SkipLink-styles__SkipLinkContainerStyled-sc-3b03ee65-0', // "Skip to content" link (cleaned.html:15)
      // --- In-article title/sponsor-ad bar (layout chrome, not authorable) ---
      '.NestedNavigation-styles__NestedNavigationContainerOuterStyled-sc-a1ed20b4-9', // page-title + sponsor ad bar (cleaned.html:377)
      // --- Site footer ---
      'hr.Footer-styles__SeparatorStyled-sc-7046f1ed-2', // separator rule above footer (cleaned.html:3799)
      '#bbc-footer', // global footer (logo, content links, legal/copyright) (cleaned.html:3800)
      // --- Trackers / leftover injected elements ---
      '#subliminal-banner', // empty tracking/banner container (cleaned.html:4153)
      'next-route-announcer', // Next.js a11y route announcer (cleaned.html:4157)
      'iframe', // Optimizely / reCAPTCHA / GPT / about:blank tracking frames (cleaned.html:4161-4176)
      'noscript',
      'link',
    ]);
  }
}
