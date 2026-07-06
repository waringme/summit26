/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-tournament. Base block: hero.
 * Source: https://www.fifa.com/ (main > .grid-container-custom > div:nth-of-type(1))
 * Generated: 2026-07-06
 *
 * Structure (from library-description.txt + blocks/hero-tournament/_hero-tournament.json
 * "hero-tournament" model). This is a 1-COLUMN block, one cell per row:
 *   Row 1: block name.
 *   Row 2: image        -> <!-- field:image --> tournament logo/background (imageAlt
 *          is collapsed onto the <img alt>). Optional — omitted if absent.
 *   Row 3: text (rich)  -> <!-- field:text --> heading (title) + tagline (subheading)
 *          + call-to-action link.
 *
 * Source notes (FIFA "fan qualified" tournament banner — stable, human-readable
 * class names, NOT hashed CSS-module names):
 *   - Logo/background image: img inside ".cwc-fan-qualified-embed-logo"
 *     (e.g. alt="FIFA World Cup 2026 Logo").
 *   - Heading: "h2.cwc-fan-qualified-embed-title" ("FIFA World Cup 2026™").
 *   - Tagline: "p.cwc-fan-qualified-embed-text".
 *   - CTA: "a.cwc-fan-qualified-cta" ("Take me there") — carries an inline data-URI
 *     SVG arrow icon that must be stripped so only the label text survives.
 * Fallbacks (generic hero anchors) are added so the parser survives class churn.
 */

export default function parse(element, { document }) {
  const fieldComment = (name) => document.createComment(` field:${name} `);

  // --- Image: tournament logo/background (real <img>, not an inline data-URI icon) ---
  const img = Array.from(
    element.querySelectorAll(
      '.cwc-fan-qualified-embed-logo img, [class*="embed-logo"] img, img[class*="logo"], img',
    ),
  ).find((i) => !(i.getAttribute('src') || '').startsWith('data:')) || null;

  // --- Heading (title) ---
  const heading = element.querySelector(
    '.cwc-fan-qualified-embed-title, [class*="embed-title"], h1, h2',
  );

  // --- Tagline (subheading) ---
  const tagline = element.querySelector(
    '.cwc-fan-qualified-embed-text, [class*="embed-text"], p',
  );

  // --- CTA link ("Take me there") ---
  const ctaEl = element.querySelector('.cwc-fan-qualified-cta, a[class*="cta"], a[href]');

  if (!heading && !tagline && !ctaEl) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];

  // --- Row 2: image (optional) ---
  if (img) {
    const frag = document.createDocumentFragment();
    frag.appendChild(fieldComment('image'));
    frag.appendChild(img);
    cells.push([frag]); // 1-column row: one cell holding the image
  }

  // --- Row 3: text (rich: heading + tagline + CTA) ---
  const textFrag = document.createDocumentFragment();
  textFrag.appendChild(fieldComment('text'));

  if (heading) {
    const h = document.createElement('h1');
    h.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    textFrag.appendChild(h);
  }
  if (tagline) {
    const p = document.createElement('p');
    p.textContent = tagline.textContent.replace(/\s+/g, ' ').trim();
    textFrag.appendChild(p);
  }
  if (ctaEl && ctaEl.getAttribute('href')) {
    // Strip the inline SVG icon: use text content only for the CTA label.
    const label = (ctaEl.textContent || '').replace(/\s+/g, ' ').trim();
    if (label) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', ctaEl.getAttribute('href'));
      a.textContent = label;
      p.appendChild(a);
      textFrag.appendChild(p);
    }
  }

  cells.push([textFrag]); // 1-column row: one cell holding heading + tagline + CTA

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-tournament', cells });
  element.replaceWith(block);
}
