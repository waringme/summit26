/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-news. Base block: cards.
 * Source: https://www.bbc.co.uk/ (article.IndexPage > section:nth-of-type(N))
 * Generated: 2026-07-06
 *
 * Structure (from library-description.txt + ue/models/blocks/cards.json "card" model):
 *   Each row = one card = 2 cells:
 *     Cell 1: image        -> <!-- field:image --> (imageAlt is collapsed onto the <img alt>)
 *     Cell 2: text (rich)  -> <!-- field:text --> heading + summary
 *   Cards without an image get an empty first cell (row still has 2 cells).
 *
 * Source notes (BBC uses volatile styled-component hash class names). Two BBC
 * promo/card DOM families are supported (same styled-component platform):
 *   1. Homepage: ".IndexCard-styles__IndexCardStyled..." container; headline in
 *      an <h2> (CardHeadline); summary in a <p> (Description).
 *   2. Sport landing: "...-Promo" container; headline in a <p> (PromoHeadline)
 *      wrapped by an <h3>/<a class*="PromoLink">; summary in a <p> (Paragraph);
 *      image under a PromoImageContainer wrapper.
 * In both cases:
 *   - Image (may be absent): a real <img> (src not a data: URI); inline data-URI
 *     SVG icons (e.g. LIVE badge) are excluded.
 *   - The wrapping <a href> is the story link; it is folded into the heading text.
 *
 * FIFA.com support (extended 2026-07-06 — same block, different site):
 *   FIFA's story-card grid uses React CSS-module class stems. Each card:
 *     - Container: a "...hero-match-card_wrapper..." <div> (these NEST duplicate
 *       copies, so only TOP-LEVEL wrappers are kept).
 *     - Headline: an <h3 class*="hero-match-card-text_title"> inside an
 *       <a class*="hero-match-card-text_titleLink" href>.
 *     - Summary: a <p class*="hero-match-card-text_description">.
 *     - Image: an <img class*="image_img"> inside "...hero-match-card_image".
 *   FIFA duplicates every text string across responsive twins (".d-md-none" and
 *   ".d-none.d-md-block"); we read the FIRST visible variant only to avoid doubling.
 *   Selectors are ADDED below without removing the BBC ones so both keep working.
 */

export default function parse(element, { document }) {
  const fieldComment = (name) => document.createComment(` field:${name} `);
  // Supports BBC (homepage IndexCard + sport Promo) and FIFA (hero-match-card) families.

  // Read text without FIFA's duplicated responsive twin. FIFA wraps the same string
  // in a ".d-md-none" span AND a ".d-none.d-md-block" span; keep only the first.
  const cleanText = (el) => {
    if (!el) return '';
    const clone = el.cloneNode(true);
    // Drop the desktop twin so the mobile copy (or vice-versa) isn't concatenated.
    clone.querySelectorAll('.d-none.d-md-block').forEach((n) => n.remove());
    const t = clone.textContent.replace(/\s+/g, ' ').trim();
    return t || el.textContent.replace(/\s+/g, ' ').trim();
  };

  // A "card container" is a hashed-class element whose class token is exactly the
  // family name (IndexCardStyled or Promo — BBC) or a FIFA hero-match-card wrapper —
  // NOT a sub-part such as PromoLink, PromoHeadline, PromoContent, etc.
  const isCardContainer = (el) => {
    if (!el.classList) return false;
    return Array.from(el.classList).some(
      (c) => /(^|-)Promo$/.test(c)
        || /IndexCardStyled/.test(c)
        || /IndexCard-styles__IndexCardStyled/.test(c)
        || /hero-match-card_wrapper/.test(c), // FIFA
    );
  };

  const CARD_CANDIDATE_SELECTOR = [
    '[class*="IndexCard-styles__IndexCardStyled"]',
    '[class*="IndexCardStyled"]',
    '[class*="Promo"]',
    '[class*="hero-match-card_wrapper"]', // FIFA
  ].join(', ');

  // Select candidates, restrict to genuine card containers. BBC containers are flat,
  // so keep "leaf" containers. FIFA wrappers NEST duplicate copies, so for those keep
  // only the TOP-LEVEL wrapper (the outermost carries full content). We satisfy both:
  // keep a container unless it is a FIFA wrapper nested inside another FIFA wrapper, or
  // a BBC container wrapping another BBC container.
  const containers = Array.from(element.querySelectorAll(CARD_CANDIDATE_SELECTOR)).filter(isCardContainer);
  const isFifaWrapper = (el) => Array.from(el.classList || []).some((c) => /hero-match-card_wrapper/.test(c));
  let cards = containers.filter((card) => {
    if (isFifaWrapper(card)) {
      // FIFA: keep only top-level wrappers (not nested inside another FIFA wrapper).
      return !card.parentElement || !card.parentElement.closest('[class*="hero-match-card_wrapper"]');
    }
    // BBC: keep only leaf containers (not wrapping another BBC container).
    return !Array.from(card.querySelectorAll(CARD_CANDIDATE_SELECTOR))
      .some((c) => isCardContainer(c) && !isFifaWrapper(c));
  });

  // Fallback: if the hashed-class anchors change, treat each headline as a card unit.
  if (cards.length === 0) {
    const headings = Array.from(element.querySelectorAll('h1, h2, h3'));
    cards = headings
      .map((h) => h.closest('a[href]')?.parentElement || h.closest('div') || h.parentElement)
      .filter((c, i, arr) => c && arr.indexOf(c) === i);
  }

  const cells = [];

  cards.forEach((card) => {
    // Heading (story headline). Homepage: h2 (CardHeadline). Sport: p (PromoHeadline).
    // FIFA: h3 (hero-match-card-text_title).
    const heading = card.querySelector(
      'h1, h2, h3, h4, [class*="CardHeadline"], [class*="PromoHeadline"], [class*="hero-match-card-text_title"]',
    );
    // Summary paragraph. FIFA has an explicit description node — prefer it. Otherwise
    // fall back to BBC's Description/Paragraph or a generic <p>, excluding the headline
    // and FIFA's "Next Up"/roofline chrome (nextUpLabel, nextRoofline, roofline).
    const EXCLUDE_SUMMARY = '[class*="nextUpLabel"], [class*="nextRoofline"], [class*="hero-match-card-text_roofline"]';
    const summary = card.querySelector('[class*="hero-match-card-text_description"]')
      || Array.from(
        card.querySelectorAll('p, [class*="Description"], [class*="Paragraph"]'),
      ).find((p) => p !== heading
        && !(heading && heading.contains(p))
        && !(p.matches && p.matches(EXCLUDE_SUMMARY))
        && !(p.closest && p.closest('[class*="hero-match-card_nextItemTextWrapper"]')));
    // Story link. FIFA: prefer the title link so the headline href is used.
    const link = card.querySelector('[class*="hero-match-card-text_titleLink"], a[href]');

    // Real content image only — exclude inline data-URI SVG icons (e.g. LIVE badge,
    // FIFA story ring). FIFA's card image lives under "...hero-match-card_image".
    const img = card.querySelector('[class*="hero-match-card_image"] img[src]:not([src^="data:"])')
      || Array.from(card.querySelectorAll('img[src]')).find(
        (i) => !(i.getAttribute('src') || '').startsWith('data:'),
      );

    const headingText = cleanText(heading);
    const summaryText = cleanText(summary);

    if (!headingText && !summaryText) return; // skip empty/non-story units

    // --- Cell 1: image ---
    let imageCell = '';
    if (img) {
      const frag = document.createDocumentFragment();
      frag.appendChild(fieldComment('image'));
      frag.appendChild(img);
      imageCell = frag;
    }

    // --- Cell 2: text (rich: heading + summary) ---
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(fieldComment('text'));
    if (headingText) {
      // Preserve the headline as a heading; wrap in the story link when present.
      const h = document.createElement('h3');
      if (link && link.getAttribute('href')) {
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = headingText;
        h.appendChild(a);
      } else {
        h.textContent = headingText;
      }
      textFrag.appendChild(h);
    }
    if (summaryText) {
      const p = document.createElement('p');
      p.textContent = summaryText;
      textFrag.appendChild(p);
    }

    cells.push([imageCell, textFrag]);
  });

  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-news', cells });
  element.replaceWith(block);
}
