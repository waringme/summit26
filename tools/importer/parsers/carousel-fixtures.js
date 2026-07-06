/* eslint-disable */
/* global WebImporter */
/**
 * Parser for carousel-fixtures. Base block: carousel.
 * Source: https://www.bbc.co.uk/sport (main > div:nth-child(6) — "Scores & Fixtures")
 * Generated: 2026-07-06
 *
 * Structure (from library-description.txt + blocks/carousel-fixtures/_carousel-fixtures.json
 * "carousel-fixtures-item" model):
 *   First row = block name. Each subsequent row = one fixture tile = 2 cells:
 *     Cell 1: media_image  -> <!-- field:media_image --> (media_imageAlt collapsed onto <img alt>)
 *              — the HOME team crest (the model exposes a single image slot).
 *     Cell 2: content_text -> <!-- field:content_text --> rich text carrying the full
 *              fixture: competition label (heading), home team, away team (with the
 *              away crest inline), and the score-or-kickoff line.
 *
 * Source notes (BBC uses volatile styled-component hash class names):
 *   - Each fixture tile is a "...-StyledCarouselItem" <li>.
 *   - Competition/label: "...-Competition".
 *   - Two participants: "...-StyledParticipant", each holding a crest
 *     "...-BadgeImage" <img> and a team name "...-Nickname".
 *   - Result tiles carry a "...-Score" per participant (e.g. 2 v 3). Scheduled
 *     tiles instead carry a kickoff "...-DayOfWeek" + "...-Time" (e.g. "Mon 20:00").
 *   - The wrapping "...-OnwardJourneyLink" <a href> is the match link.
 *
 * Dynamic-data note: BBC Sport's Scores & Fixtures is a live in-play data widget.
 * Live scores/state cannot be reproduced in EDS, so this captures the STATIC
 * snapshot values present in the source HTML at scrape time.
 */

export default function parse(element, { document }) {
  const fieldComment = (name) => document.createComment(` field:${name} `);
  // Read visible text only — strip BBC "VisuallyHidden" a11y strings that would
  // otherwise concatenate duplicate/garbled text (e.g. "at 20:00 on Mon the 6 of Jul").
  const clean = (el) => {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[class*="VisuallyHidden"], .visually-hidden').forEach((n) => n.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  };

  // Fixture tiles. Prefer the stable structural anchor; fall back to list items.
  // BBC: "...-StyledCarouselItem". FIFA: "...match-block_matchBlock...". FIFA nests
  // duplicate wrappers inside each tile, so keep only TOP-LEVEL tiles (those not
  // inside another tile). The outermost tile carries the full content — competition
  // header, teams, and score/time status — while nested copies are partial. BBC tiles
  // are never nested, so all of them are top-level and remain unaffected.
  const TILE_SELECTOR = '[class*="StyledCarouselItem"], [class*="match-block_matchBlock"]';
  let tiles = Array.from(element.querySelectorAll(TILE_SELECTOR)).filter(
    (t) => !t.parentElement || !t.parentElement.closest(TILE_SELECTOR),
  );
  if (tiles.length === 0) {
    tiles = Array.from(element.querySelectorAll('li, [class*="matchBlock"]')).filter(
      (li) => li.querySelector('[class*="Participant"], [class*="match-block-team_team__"]'),
    );
  }

  const cells = [];

  tiles.forEach((tile) => {
    const link = tile.querySelector('a[href], [class*="OnwardJourneyLink"]');
    // Competition label. BBC: "...-Competition". FIFA: competitionName (+ optional
    // competitionDescr like "Round of 16 · Dallas Stadium"). Combine when both exist.
    let competition = clean(tile.querySelector('[class*="Competition"]'));
    const fifaCompName = clean(tile.querySelector('[class*="match-block-header_competitionName"]'));
    const fifaCompDescr = clean(tile.querySelector('[class*="match-block-header_competitionDescr"]'));
    if (!competition && (fifaCompName || fifaCompDescr)) {
      competition = [fifaCompName, fifaCompDescr].filter(Boolean).join(' · ');
    }

    // Each participant/team: crest image + team name (+ optional score).
    // BBC: "...-StyledParticipant". FIFA: "...match-block-team_team__..." — note the
    // "_team__" token boundary so we DON'T also match the nested "..._teamName__" div.
    let participants = Array.from(tile.querySelectorAll('[class*="StyledParticipant"]')).filter(
      (p) => !p.querySelector('[class*="StyledParticipant"]'),
    );
    const isFifa = participants.length === 0;
    if (isFifa) {
      participants = Array.from(tile.querySelectorAll('[class*="match-block-team_team__"]')).filter(
        (p) => !p.querySelector('[class*="match-block-team_team__"]'),
      );
    }

    const readParticipant = (p) => {
      if (!p) return { name: '', crest: null, score: '' };
      // Crest: scope to the team-logo wrapper (FIFA) so broadcaster logos — which are
      // also plain <img class="image_img"> — are never mistaken for a team crest.
      const crestScope = p.querySelector('[class*="TeamLogoWrapper"]') || p;
      const crest = Array.from(crestScope.querySelectorAll('img[src]')).find(
        (i) => !(i.getAttribute('src') || '').startsWith('data:'),
      ) || null;
      // Team name: BBC prefers Nickname; FIFA uses "...match-block-team_teamName...".
      const nameEl = p.querySelector('[class*="Nickname"]')
        || p.querySelector('[class*="match-block-team_teamName"]')
        || p.querySelector('[class*="Name"]');
      // Per-team score (BBC only): the "-Score" leaf that actually holds a value.
      const score = Array.from(p.querySelectorAll('[class*="-Score"]'))
        .map((el) => clean(el))
        .find((t) => t !== '') || '';
      return { name: clean(nameEl), crest, score };
    };

    const home = readParticipant(participants[0]);
    const away = readParticipant(participants[1]);

    // Score-or-kickoff line. Result tiles have scores; scheduled tiles have a
    // day/time. FIFA keeps scores in a separate status column ("...match-team-score_score")
    // plus a status label ("FT"); scheduled FIFA tiles carry "...match-block-status_matchTime".
    const day = clean(tile.querySelector('[class*="DayOfWeek"]'));
    // Visible kickoff time only — the "-Time" leaf span (e.g. "20:00"), NOT the
    // "StyledTime" <time> wrapper which also contains the day + date spans.
    const timeEl = Array.from(tile.querySelectorAll('[class*="-Time"], [class*="match-block-status_matchTime"]')).find(
      (el) => !/StyledTime/.test(el.className || ''),
    );
    const time = clean(timeEl);

    // FIFA scores live outside the team elements — read them from the status column.
    let fifaScores = [];
    if (isFifa) {
      fifaScores = Array.from(tile.querySelectorAll('[class*="match-team-score_score"]'))
        .map((el) => clean(el))
        .filter((t) => t !== '');
    }
    const fifaStatus = clean(tile.querySelector('[class*="match-block-status_statusLabel"]')); // e.g. "FT"

    let resultText = '';
    if (home.score || away.score) {
      // BBC per-team scores.
      resultText = `${home.score || '0'} - ${away.score || '0'}`;
    } else if (fifaScores.length >= 2) {
      // FIFA final score (optionally prefixed with a status like "FT").
      resultText = `${fifaScores[0]} - ${fifaScores[1]}`;
      if (fifaStatus) resultText = `${fifaStatus} ${resultText}`;
    } else if (day || time) {
      resultText = [day, time].filter(Boolean).join(' ');
    }

    if (!home.name && !away.name) return; // skip non-fixture units

    // --- Cell 1: media_image (home crest) ---
    let imageCell = '';
    if (home.crest) {
      const frag = document.createDocumentFragment();
      frag.appendChild(fieldComment('media_image'));
      frag.appendChild(home.crest);
      imageCell = frag;
    }

    // --- Cell 2: content_text (rich fixture description) ---
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(fieldComment('content_text'));

    // Competition as a heading (linked to the match when a link exists).
    if (competition) {
      const h = document.createElement('h3');
      if (link && link.getAttribute('href')) {
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = competition;
        h.appendChild(a);
      } else {
        h.textContent = competition;
      }
      textFrag.appendChild(h);
    }

    // Fixture line: "Home v Away" (with the away crest inline so both crests survive).
    const matchP = document.createElement('p');
    matchP.appendChild(document.createTextNode(`${home.name} v ${away.name}`.trim()));
    if (away.crest) {
      matchP.appendChild(document.createTextNode(' '));
      matchP.appendChild(away.crest);
    }
    textFrag.appendChild(matchP);

    // Score-or-kickoff line.
    if (resultText) {
      const resP = document.createElement('p');
      resP.textContent = resultText;
      textFrag.appendChild(resP);
    }

    cells.push([imageCell, textFrag]);
  });

  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-fixtures', cells });
  element.replaceWith(block);
}
