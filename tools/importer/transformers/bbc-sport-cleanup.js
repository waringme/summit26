/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: BBC Sport landing-page site-wide cleanup.
 *
 * Removes non-authorable page shell/chrome (global header, product navigation,
 * global footer, cookie/survey overlays, ad iframes and injected tracking
 * frames) so the import contains only the page-level authorable content: the
 * story/video promo grids, the scores & fixtures carousel and the podcasts
 * media row that live as direct children of <main id="main-content">.
 *
 * A separate homepage transformer already exists (bbc-cleanup.js) but it is NOT
 * reused here for two reasons:
 *   1. Selector mismatch — the Sport page ships a different shell. Its header is
 *      <header id="header-content"> (not #bbc-header), its nav is
 *      #product-navigation-menu (not #main-navigation-container) and its footer
 *      is <footer id="footer-content"> (not #bbc-footer). None of the homepage
 *      chrome selectors match this page, so bbc-cleanup.js would leave the Sport
 *      header/nav/footer behind.
 *   2. Index safety — bbc-cleanup.js removes '.dotcom-ad'. On the Sport page
 *      `main > div:nth-child(1)` (#dotcom-interstitial) itself carries the
 *      `dotcom-ad` class, so that removal would delete a direct child of <main>
 *      and shift every subsequent :nth-child index.
 *
 * ⚠️ INDEX-SAFETY CONTRACT (critical):
 * The `sport` template block selectors in tools/importer/page-templates.json use
 * `main > div:nth-child(N)` (content at children 4-18). `:nth-child` counts ALL
 * sibling <div>s, so removing ANY direct child of <main> shifts those indices
 * and breaks every block selector.
 *
 * The 20 direct children of <main> (verified against migration-work/cleaned.html)
 * are, in order:
 *   1  div#dotcom-interstitial            (ad, non-authorable)      — KEPT as husk
 *   2  div#sticky-leaderboard             (ad, non-authorable)      — KEPT as husk
 *   3  div.visually-hidden > h1 BBC Sport (a11y heading)            — KEPT as husk
 *   4-18 authorable content mapped by the sport template            — UNTOUCHED
 *   19 div.StaticLinks "Find us here"     (social links, unmapped)  — KEPT as husk
 *   20 div.StaticLinks "Find out more"    (help links, unmapped)    — KEPT as husk
 *
 * Therefore this transformer NEVER removes a direct child of <main>. Instead:
 *   - All shell/chrome (header, nav, footer, overlays) lives OUTSIDE <main>, so
 *     it is removed at the document level and cannot affect `main >` indexing.
 *   - The non-authorable ad divs (children 1-2) are emptied of their heavy
 *     iframe/ad content but the placeholder <div> element is left in place so
 *     positions 1-2 are preserved. Children 3, 19 and 20 are left intact; the
 *     template never maps them, so they produce no authorable output, and
 *     leaving them keeps children 4-18 at their expected :nth-child indices.
 *
 * All selectors below were verified against migration-work/cleaned.html and are
 * annotated with the line where each was found.
 */

const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

/**
 * Resolve the helix-importer DOMUtils.remove helper, with a self-contained
 * fallback (same rationale as bbc-cleanup.js: the live-URL validator injects
 * helix-importer as a UMD bundle, and BBC's AMD loader can prevent the
 * WebImporter global from being assigned).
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
  selectors.forEach((selector) => {
    root.querySelectorAll(selector).forEach((el) => el.remove());
  });
}

/**
 * Return the widest available search root. The validator invokes transform with
 * `element` set to <main>; the shell chrome (header/footer/overlays) lives
 * outside <main>, so we search the whole document when reachable. This never
 * removes anything from <main> itself — only the annotated shell selectors.
 */
function documentRoot(element) {
  return (element && element.ownerDocument && element.ownerDocument.body)
    || (typeof document !== 'undefined' && document.body)
    || element;
}

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Overlays / injected widgets that can block or pollute block parsing.
    // These live outside <main>, so removing them cannot shift `main >` indices.
    const docRoot = documentRoot(element);
    removeSelectors(docRoot, [
      '#edr_survey', // eDigitalSurvey "Online Quality Survey" overlay container (cleaned.html:2)
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    const docRoot = documentRoot(element);

    // --- Non-authorable page shell / chrome (all OUTSIDE <main>) ---
    // Removing these does NOT affect `main > div:nth-child(N)` indexing.
    removeSelectors(docRoot, [
      '#header-content', // global BBC header: logo, sign-in, top-level nav (cleaned.html:9)
      '#footer-content', // global BBC footer: content links, legal/copyright (cleaned.html:6300)
      '#subliminal-banner', // empty tracking/banner container (cleaned.html:6392)
      // Injected third-party frames that trail the footer (cleaned.html:6394-6416):
      // Piano checkout iframe, GPT/DFP ad frames, reCAPTCHA, about:blank frames.
      'iframe',
      'noscript',
      'link',
    ]);

    // --- Ad divs that ARE direct children of <main> (children 1 & 2) ---
    // ⚠️ We must NOT remove these divs (that would shift the :nth-child indices
    // the sport template depends on). Instead we strip their inner ad/iframe
    // payload but leave the placeholder <div> husk in place so positions 1 & 2
    // are preserved and content stays at children 4-18.
    // Verified: #dotcom-interstitial (cleaned.html:475), #sticky-leaderboard
    // (cleaned.html:488). We scope strictly to `:scope > #id` so only true
    // direct children of <main> are affected — never a nested match.
    if (element && typeof element.querySelector === 'function') {
      ['#dotcom-interstitial', '#sticky-leaderboard'].forEach((id) => {
        const adChild = element.querySelector(`:scope > ${id}`);
        if (adChild) {
          // Empty the ad husk (drops the nested google_ads iframe wrappers)
          // without detaching the div itself.
          adChild.textContent = '';
        }
      });
    }
  }
}
