/* eslint-disable */
/* global WebImporter */
/**
 * Parser for columns-feature. Base block: columns.
 * Source: https://www.bbc.co.uk/ (article.IndexPage > section:nth-of-type(N))
 * Generated: 2026-07-06
 *
 * Structure (from library-description.txt + ue/models/blocks/columns.json):
 *   Columns is a "columns" behaviour block. Per the field-hinting rules, Columns
 *   blocks do NOT use <!-- field:* --> comments — cells hold plain default content.
 *   First row = block name. Second row = one cell per column.
 *   This feature is a single dominant story rendered as 2 columns:
 *     Cell 1: the feature image
 *     Cell 2: text (headline + summary), wrapped in the story link
 *
 * Source notes (BBC uses volatile styled-component hash class names):
 *   - The feature is an ".IndexCard..." container.
 *   - Real image: an <img> whose src is NOT a data: URI (excludes inline SVG chevrons).
 *   - Headline: <h2> (CardHeadline). Summary: <p> (Description).
 *   - Story link: nearest <a href> to a real article path.
 */

export default function parse(element, { document }) {
  // The feature card container (falls back to the whole element).
  const card = element.querySelector(
    '[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]',
  ) || element;

  // Headline / summary.
  const heading = card.querySelector('h1, h2, h3, [class*="CardHeadline"]');
  const summary = card.querySelector('p, [class*="Description"]');

  // Real content image only — skip inline data-URI SVG icons/chevrons.
  const img = Array.from(card.querySelectorAll('img[src]')).find(
    (i) => !(i.getAttribute('src') || '').startsWith('data:'),
  );

  // Story link — prefer an anchor that wraps the headline/text, else first real link.
  const headingLink = heading && heading.closest('a[href]');
  const link = headingLink
    || Array.from(card.querySelectorAll('a[href]')).find(
      (a) => !(a.getAttribute('href') || '').startsWith('data:'),
    );

  if (!heading && !summary && !img) {
    element.replaceWith(...element.childNodes);
    return;
  }

  // --- Column 1: image ---
  const imageCell = img || '';

  // --- Column 2: text (heading + summary + link), default content, no field hints ---
  const textCell = [];
  if (heading) {
    const h = document.createElement('h3');
    h.textContent = heading.textContent.trim();
    textCell.push(h);
  }
  if (summary) {
    const p = document.createElement('p');
    p.textContent = summary.textContent.trim();
    textCell.push(p);
  }
  if (link) {
    // CTA linking to the story. BBC promo anchors wrap the headline/summary and have
    // no distinct CTA label, so use a clean generic label (the headline is already shown).
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', link.getAttribute('href'));
    a.textContent = 'Read more';
    p.appendChild(a);
    textCell.push(p);
  }

  // Columns block: one content row with 2 cells (2 columns).
  const cells = [[imageCell, textCell]];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-feature', cells });
  element.replaceWith(block);
}
