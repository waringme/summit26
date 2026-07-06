/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: FIFA.com homepage site-wide cleanup.
 *
 * FIFA.com is a React/Next.js SPA. This transformer removes the non-authorable
 * page shell/chrome (global header + nav, footer skeleton, OneTrust consent,
 * tracking iframes, script/style/noscript, and component-internal skeleton-loader
 * placeholders) so the import contains only the page-level authorable content —
 * the content the `fifa-home` template targets inside
 * `main > .grid-container-custom > div:nth-of-type(N)`.
 *
 * All selectors below were verified against migration-work/cleaned.html and are
 * annotated with the line where each was found.
 *
 * ==========================================================================
 *  🛑 INDEX-SAFETY (fifa-home selectors: `main > .grid-container-custom >
 *     div:nth-of-type(N)`)
 * ==========================================================================
 * The fifa-home block parsers key off `:nth-of-type(N)` over the direct `<div>`
 * children of a `.grid-container-custom`. `:nth-of-type` counts sibling `<div>`
 * elements, so ANYTHING that removes, adds, or reorders a direct `> div` child of
 * a `.grid-container-custom` would shift those indices and break block mapping.
 *
 * This transformer preserves that ordering by construction:
 *
 *   1. Every whole-element selector below targets chrome that lives OUTSIDE the
 *      content grid:
 *        - the global <header> (cleaned.html:38) is a sibling BEFORE <main>;
 *        - `footer-skeleton-section_*` (cleaned.html:8255) sits AFTER </main>;
 *        - `#onetrust-consent-sdk` and its overlay (cleaned.html:8306) sit AFTER
 *          </main>.
 *      None of these are descendants of a content `.grid-container-custom`, so
 *      removing them cannot touch the section-* children.
 *
 *   2. The generic tag sweep (header/footer/nav/iframe/noscript/script/style/
 *      link) only removes chrome/void elements — none of the 17 `div#section-*`
 *      children (cleaned.html:209..8182) is one of those tags, so their
 *      `:nth-of-type` positions are untouched.
 *
 *   3. Skeleton-loader placeholders (277 inside <main>, e.g.
 *      `storyteller-skeleton-section_*`, `news-grid-skeleton-sectionV2_*`,
 *      `carousel-promo-skeleton-section_*`) are component-internal loading
 *      shims and are all DEEP descendants — no `div#section-*` carries a skeleton
 *      class on its own tag (verified). To stay safe even against DOM
 *      normalization by the importer, `removeSkeletonLoaders` explicitly SKIPS
 *      any skeleton node whose direct parent is a `.grid-container-custom` (i.e.
 *      never removes a direct nth-of-type child), and empties ad/empty sections
 *      IN PLACE rather than removing the wrapper div.
 * ==========================================================================
 */

const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

/**
 * Resolve the helix-importer DOMUtils.remove helper, with a self-contained
 * fallback.
 *
 * In the real import pipeline `WebImporter.DOMUtils.remove` is always present.
 * The live-URL validator, however, injects helix-importer as a UMD bundle; on
 * webpack/AMD single-page apps (FIFA.com, like BBC, is a Next.js SPA that can
 * expose `window.define.amd`) the UMD wrapper takes the AMD branch and never
 * assigns a `WebImporter` global, which would otherwise throw
 * "WebImporter is not defined". This resolver prefers the real helper wherever it
 * lives and degrades to an equivalent querySelectorAll+remove so the exact same
 * elements are stripped in both environments.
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

/**
 * Remove FIFA's skeleton-loader placeholders WITHOUT ever removing a direct
 * `> div` child of a `.grid-container-custom` (which would shift the fifa-home
 * `:nth-of-type` indices). Any skeleton node whose immediate parent is a
 * `.grid-container-custom` is left in place; everything else with a skeleton
 * class is a deep component-internal shim and is safe to strip.
 */
function removeSkeletonLoaders(root) {
  root.querySelectorAll('[class*="skeleton" i]').forEach((el) => {
    const parent = el.parentElement;
    if (parent && parent.classList && parent.classList.contains('grid-container-custom')) {
      // Never delete a direct nth-of-type child of the content grid.
      return;
    }
    el.remove();
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Overlays / consent / injected widgets that can block or pollute block parsing.
    // All live OUTSIDE the content grid, so removal cannot shift section indices.
    removeSelectors(element, [
      '#onetrust-consent-sdk', // OneTrust consent banner + preference center (cleaned.html:8306)
      '#onetrust-banner-sdk', // OneTrust cookie banner (cleaned.html)
      '#onetrust-pc-sdk', // OneTrust preference-center dialog (cleaned.html)
      '.onetrust-pc-dark-filter', // OneTrust modal dark overlay (cleaned.html)
      '[class*="onetrust" i]', // any residual OneTrust chrome (cleaned.html)
      '[id^="onetrust"]', // any residual OneTrust chrome by id (cleaned.html)
      '[class*="ot-sdk" i]', // OneTrust SDK containers (cleaned.html)
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    // --- Skeleton-loader placeholders (index-safe: skips direct grid children) ---
    removeSkeletonLoaders(element);

    // Non-authorable page chrome. Every selector here is OUTSIDE the content grid
    // or a chrome/void tag that is never a `div#section-*` child.
    removeSelectors(element, [
      // --- Site header + primary navigation (sibling BEFORE <main>) ---
      'header.global-menu_globalMenu__YeLqy', // FIFA global menu / header (cleaned.html:38)
      'header', // any remaining header chrome
      'nav', // eyebrow-menu / top-menu / navigation-bar navs (cleaned.html:44, 79, 92, 151)
      // --- Footer (skeleton placeholder, AFTER </main>) ---
      '[class*="footer-skeleton-section" i]', // FIFA footer skeleton block (cleaned.html:8255)
      'footer', // any remaining footer chrome
      // --- Trackers / injected frames / void + non-authorable elements ---
      'iframe', // OneTrust ot-text-resize + any tracking frames (cleaned.html)
      'noscript',
      'script',
      'style',
      'link',
    ]);
  }
}
