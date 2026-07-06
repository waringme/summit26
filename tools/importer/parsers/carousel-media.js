/* eslint-disable */
/* global WebImporter */
/**
 * Parser for carousel-media. Base block: carousel.
 * Source: https://www.bbc.co.uk/ (article.IndexPage > section:nth-of-type(N))
 * Generated: 2026-07-06
 *
 * Structure (from library-description.txt + ue/models/blocks/carousel.json "carousel-item"):
 *   First row = block name. Each subsequent row = one slide = 2 cells:
 *     Cell 1: backgroundImage -> <!-- field:backgroundImage --> (backgroundImageAlt collapsed onto <img alt>)
 *     Cell 2: text (rich)     -> <!-- field:text --> programme title + episode title
 *
 * Source notes (BBC uses volatile styled-component hash class names). Two BBC
 * promo/card DOM families are supported (same styled-component platform):
 *   1. Homepage: ".IndexCard-styles__IndexCardStyled..." container; programme/brand
 *      title in an <h2> (BrandName); episode title in an <h3> (EpisodeName).
 *   2. Sport landing ("Our latest podcasts"): "...-Promo" container; programme
 *      title in a <p> (PromoHeadline); episode title in a <span>
 *      (PromoSecondaryTitle / PromoAdditionalTitles); artwork under a
 *      PromoImageContainer wrapper.
 * In both cases:
 *   - Artwork image: an <img> whose src is NOT a data: URI (excludes inline SVG
 *     audio/type/save icons).
 *   - The wrapping <a href> is the audio play link.
 *   - Audio play affordances (Save button, "27 mins" progress) cannot be reproduced
 *     statically and are intentionally omitted — image + title text only.
 *
 * FIFA.com support (extended 2026-07-06 — same block, different site):
 *   FIFA's "storyteller"/scores strip is a horizontally-scrollable row of square
 *   story tiles (React app, human-readable-ish CSS-module class stems). Each tile:
 *     - Container: an <a class*="storyCellContainer"> (the tile IS the link).
 *     - Square artwork: img[class*="roundBackground"] (a real .jpg); the circular
 *       progress ring is an inline data-URI SVG <img> that is excluded.
 *     - Short label/score: a <div class*="storyTitle"> (e.g. "MEX 2-3 ENG").
 *   FIFA tiles have no separate episode/secondary title, so only the label maps to
 *   the text cell. Selectors are added below WITHOUT removing the BBC ones so both
 *   BBC (homepage + sport) and FIFA keep working. Field hints remain backgroundImage
 *   / text per this project's base carousel model (ue/models/blocks/carousel.json).
 */

export default function parse(element, { document }) {
  const fieldComment = (name) => document.createComment(` field:${name} `);

  // A "slide container" is a hashed-class element whose class token is exactly the
  // family name (IndexCardStyled or Promo — BBC) or a FIFA storyCellContainer tile —
  // NOT a sub-part such as PromoLink, PromoHeadline, PromoContent, etc.
  const isSlideContainer = (el) => {
    if (!el.classList) return false;
    return Array.from(el.classList).some(
      (c) => /(^|-)Promo$/.test(c)
        || /IndexCardStyled/.test(c)
        || /IndexCard-styles__IndexCardStyled/.test(c)
        || /storyCellContainer/.test(c), // FIFA tile
    );
  };

  const SLIDE_CANDIDATE_SELECTOR = [
    '[class*="IndexCard-styles__IndexCardStyled"]',
    '[class*="IndexCardStyled"]',
    '[class*="Promo"]',
    '[class*="storyCellContainer"]', // FIFA
  ].join(', ');

  // Select candidates, restrict to genuine slide containers, then keep only "leaf"
  // containers (those not wrapping another container) so a wrapping grid isn't
  // emitted as a slide.
  const containers = Array.from(element.querySelectorAll(SLIDE_CANDIDATE_SELECTOR)).filter(isSlideContainer);
  let slides = containers.filter(
    (card) => !Array.from(card.querySelectorAll(SLIDE_CANDIDATE_SELECTOR)).some(isSlideContainer),
  );

  // Fallback: treat each programme-title heading's card as a slide unit.
  if (slides.length === 0) {
    const headings = Array.from(element.querySelectorAll('h2, h3'));
    slides = headings
      .map((h) => h.closest('a[href]')?.parentElement || h.closest('div') || h.parentElement)
      .filter((c, i, arr) => c && arr.indexOf(c) === i);
  }

  const cells = [];

  slides.forEach((slide) => {
    // Artwork image — first real (non-data-URI) image in the slide. FIFA's square
    // background carries the label as alt; prefer the explicit background image when present.
    const img = slide.querySelector('img[class*="roundBackground"]:not([src^="data:"])')
      || Array.from(slide.querySelectorAll('img[src]')).find(
        (i) => !(i.getAttribute('src') || '').startsWith('data:'),
      );

    // Programme/brand title. Homepage: h2 (BrandName). Sport: p (PromoHeadline).
    // FIFA: div (storyTitle), e.g. "MEX 2-3 ENG".
    const brand = slide.querySelector(
      'h2, [class*="BrandName"], [class*="PromoHeadline"], [class*="storyTitle"]',
    );
    // Episode title. Homepage: h3 (EpisodeName). Sport: span (PromoSecondaryTitle).
    // (FIFA tiles have none.)
    let episode = slide.querySelector(
      'h3, [class*="EpisodeName"], [class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]',
    );
    // Guard: don't reuse the brand node (or its descendants) as the episode.
    if (episode && brand && (episode === brand || brand.contains(episode) || episode.contains(brand))) {
      episode = slide.querySelector('[class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]');
      if (episode && (brand.contains(episode) || episode.contains(brand))) episode = null;
    }

    // Story link (audio play page / FIFA story). The FIFA tile is itself an <a>.
    const link = (slide.matches && slide.matches('a[href]')) ? slide : slide.querySelector('a[href]');

    if (!img && !brand && !episode) return; // skip non-slide units

    // --- Cell 1: backgroundImage (mandatory per description; empty if absent) ---
    let imageCell = '';
    if (img) {
      const frag = document.createDocumentFragment();
      frag.appendChild(fieldComment('backgroundImage'));
      frag.appendChild(img);
      imageCell = frag;
    }

    // --- Cell 2: text (rich: programme title heading + episode title) ---
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(fieldComment('text'));
    if (brand) {
      const h = document.createElement('h3');
      if (link) {
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = brand.textContent.trim();
        h.appendChild(a);
      } else {
        h.textContent = brand.textContent.trim();
      }
      textFrag.appendChild(h);
    }
    if (episode) {
      const p = document.createElement('p');
      p.textContent = episode.textContent.trim();
      textFrag.appendChild(p);
    }

    cells.push([imageCell, textFrag]);
  });

  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-media', cells });
  element.replaceWith(block);
}
