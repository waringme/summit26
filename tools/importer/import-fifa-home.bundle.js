/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-fifa-home.js
  var import_fifa_home_exports = {};
  __export(import_fifa_home_exports, {
    default: () => import_fifa_home_default
  });

  // tools/importer/parsers/hero-tournament.js
  function parse(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const img = Array.from(
      element.querySelectorAll(
        '.cwc-fan-qualified-embed-logo img, [class*="embed-logo"] img, img[class*="logo"], img'
      )
    ).find((i) => !(i.getAttribute("src") || "").startsWith("data:")) || null;
    const heading = element.querySelector(
      '.cwc-fan-qualified-embed-title, [class*="embed-title"], h1, h2'
    );
    const tagline = element.querySelector(
      '.cwc-fan-qualified-embed-text, [class*="embed-text"], p'
    );
    const ctaEl = element.querySelector('.cwc-fan-qualified-cta, a[class*="cta"], a[href]');
    if (!heading && !tagline && !ctaEl) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const cells = [];
    if (img) {
      const frag = document.createDocumentFragment();
      frag.appendChild(fieldComment("image"));
      frag.appendChild(img);
      cells.push([frag]);
    }
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(fieldComment("text"));
    if (heading) {
      const h = document.createElement("h1");
      h.textContent = heading.textContent.replace(/\s+/g, " ").trim();
      textFrag.appendChild(h);
    }
    if (tagline) {
      const p = document.createElement("p");
      p.textContent = tagline.textContent.replace(/\s+/g, " ").trim();
      textFrag.appendChild(p);
    }
    if (ctaEl && ctaEl.getAttribute("href")) {
      const label = (ctaEl.textContent || "").replace(/\s+/g, " ").trim();
      if (label) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", ctaEl.getAttribute("href"));
        a.textContent = label;
        p.appendChild(a);
        textFrag.appendChild(p);
      }
    }
    cells.push([textFrag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-tournament", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-media.js
  function parse2(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const isSlideContainer = (el) => {
      if (!el.classList) return false;
      return Array.from(el.classList).some(
        (c) => /(^|-)Promo$/.test(c) || /IndexCardStyled/.test(c) || /IndexCard-styles__IndexCardStyled/.test(c) || /storyCellContainer/.test(c)
        // FIFA tile
      );
    };
    const SLIDE_CANDIDATE_SELECTOR = [
      '[class*="IndexCard-styles__IndexCardStyled"]',
      '[class*="IndexCardStyled"]',
      '[class*="Promo"]',
      '[class*="storyCellContainer"]'
      // FIFA
    ].join(", ");
    const containers = Array.from(element.querySelectorAll(SLIDE_CANDIDATE_SELECTOR)).filter(isSlideContainer);
    let slides = containers.filter(
      (card) => !Array.from(card.querySelectorAll(SLIDE_CANDIDATE_SELECTOR)).some(isSlideContainer)
    );
    if (slides.length === 0) {
      const headings = Array.from(element.querySelectorAll("h2, h3"));
      slides = headings.map((h) => {
        var _a;
        return ((_a = h.closest("a[href]")) == null ? void 0 : _a.parentElement) || h.closest("div") || h.parentElement;
      }).filter((c, i, arr) => c && arr.indexOf(c) === i);
    }
    const cells = [];
    slides.forEach((slide) => {
      const img = slide.querySelector('img[class*="roundBackground"]:not([src^="data:"])') || Array.from(slide.querySelectorAll("img[src]")).find(
        (i) => !(i.getAttribute("src") || "").startsWith("data:")
      );
      const brand = slide.querySelector(
        'h2, [class*="BrandName"], [class*="PromoHeadline"], [class*="storyTitle"]'
      );
      let episode = slide.querySelector(
        'h3, [class*="EpisodeName"], [class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]'
      );
      if (episode && brand && (episode === brand || brand.contains(episode) || episode.contains(brand))) {
        episode = slide.querySelector('[class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]');
        if (episode && (brand.contains(episode) || episode.contains(brand))) episode = null;
      }
      const link = slide.matches && slide.matches("a[href]") ? slide : slide.querySelector("a[href]");
      if (!img && !brand && !episode) return;
      let imageCell = "";
      if (img) {
        const frag = document.createDocumentFragment();
        frag.appendChild(fieldComment("backgroundImage"));
        frag.appendChild(img);
        imageCell = frag;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(fieldComment("text"));
      if (brand) {
        const h = document.createElement("h3");
        if (link) {
          const a = document.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = brand.textContent.trim();
          h.appendChild(a);
        } else {
          h.textContent = brand.textContent.trim();
        }
        textFrag.appendChild(h);
      }
      if (episode) {
        const p = document.createElement("p");
        p.textContent = episode.textContent.trim();
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-media", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-news.js
  function parse3(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const cleanText = (el) => {
      if (!el) return "";
      const clone = el.cloneNode(true);
      clone.querySelectorAll(".d-none.d-md-block").forEach((n) => n.remove());
      const t = clone.textContent.replace(/\s+/g, " ").trim();
      return t || el.textContent.replace(/\s+/g, " ").trim();
    };
    const isCardContainer = (el) => {
      if (!el.classList) return false;
      return Array.from(el.classList).some(
        (c) => /(^|-)Promo$/.test(c) || /IndexCardStyled/.test(c) || /IndexCard-styles__IndexCardStyled/.test(c) || /hero-match-card_wrapper/.test(c)
        // FIFA
      );
    };
    const CARD_CANDIDATE_SELECTOR = [
      '[class*="IndexCard-styles__IndexCardStyled"]',
      '[class*="IndexCardStyled"]',
      '[class*="Promo"]',
      '[class*="hero-match-card_wrapper"]'
      // FIFA
    ].join(", ");
    const containers = Array.from(element.querySelectorAll(CARD_CANDIDATE_SELECTOR)).filter(isCardContainer);
    const isFifaWrapper = (el) => Array.from(el.classList || []).some((c) => /hero-match-card_wrapper/.test(c));
    let cards = containers.filter((card) => {
      if (isFifaWrapper(card)) {
        return !card.parentElement || !card.parentElement.closest('[class*="hero-match-card_wrapper"]');
      }
      return !Array.from(card.querySelectorAll(CARD_CANDIDATE_SELECTOR)).some((c) => isCardContainer(c) && !isFifaWrapper(c));
    });
    if (cards.length === 0) {
      const headings = Array.from(element.querySelectorAll("h1, h2, h3"));
      cards = headings.map((h) => {
        var _a;
        return ((_a = h.closest("a[href]")) == null ? void 0 : _a.parentElement) || h.closest("div") || h.parentElement;
      }).filter((c, i, arr) => c && arr.indexOf(c) === i);
    }
    const cells = [];
    cards.forEach((card) => {
      const heading = card.querySelector(
        'h1, h2, h3, h4, [class*="CardHeadline"], [class*="PromoHeadline"], [class*="hero-match-card-text_title"]'
      );
      const EXCLUDE_SUMMARY = '[class*="nextUpLabel"], [class*="nextRoofline"], [class*="hero-match-card-text_roofline"]';
      const summary = card.querySelector('[class*="hero-match-card-text_description"]') || Array.from(
        card.querySelectorAll('p, [class*="Description"], [class*="Paragraph"]')
      ).find((p) => p !== heading && !(heading && heading.contains(p)) && !(p.matches && p.matches(EXCLUDE_SUMMARY)) && !(p.closest && p.closest('[class*="hero-match-card_nextItemTextWrapper"]')));
      const link = card.querySelector('[class*="hero-match-card-text_titleLink"], a[href]');
      const img = card.querySelector('[class*="hero-match-card_image"] img[src]:not([src^="data:"])') || Array.from(card.querySelectorAll("img[src]")).find(
        (i) => !(i.getAttribute("src") || "").startsWith("data:")
      );
      const headingText = cleanText(heading);
      const summaryText = cleanText(summary);
      if (!headingText && !summaryText) return;
      let imageCell = "";
      if (img) {
        const frag = document.createDocumentFragment();
        frag.appendChild(fieldComment("image"));
        frag.appendChild(img);
        imageCell = frag;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(fieldComment("text"));
      if (headingText) {
        const h = document.createElement("h3");
        if (link && link.getAttribute("href")) {
          const a = document.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = headingText;
          h.appendChild(a);
        } else {
          h.textContent = headingText;
        }
        textFrag.appendChild(h);
      }
      if (summaryText) {
        const p = document.createElement("p");
        p.textContent = summaryText;
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-news", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-fixtures.js
  function parse4(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const clean = (el) => {
      if (!el) return "";
      const clone = el.cloneNode(true);
      clone.querySelectorAll('[class*="VisuallyHidden"], .visually-hidden').forEach((n) => n.remove());
      return clone.textContent.replace(/\s+/g, " ").trim();
    };
    const TILE_SELECTOR = '[class*="StyledCarouselItem"], [class*="match-block_matchBlock"]';
    let tiles = Array.from(element.querySelectorAll(TILE_SELECTOR)).filter(
      (t) => !t.parentElement || !t.parentElement.closest(TILE_SELECTOR)
    );
    if (tiles.length === 0) {
      tiles = Array.from(element.querySelectorAll('li, [class*="matchBlock"]')).filter(
        (li) => li.querySelector('[class*="Participant"], [class*="match-block-team_team__"]')
      );
    }
    const cells = [];
    tiles.forEach((tile) => {
      const link = tile.querySelector('a[href], [class*="OnwardJourneyLink"]');
      let competition = clean(tile.querySelector('[class*="Competition"]'));
      const fifaCompName = clean(tile.querySelector('[class*="match-block-header_competitionName"]'));
      const fifaCompDescr = clean(tile.querySelector('[class*="match-block-header_competitionDescr"]'));
      if (!competition && (fifaCompName || fifaCompDescr)) {
        competition = [fifaCompName, fifaCompDescr].filter(Boolean).join(" \xB7 ");
      }
      let participants = Array.from(tile.querySelectorAll('[class*="StyledParticipant"]')).filter(
        (p) => !p.querySelector('[class*="StyledParticipant"]')
      );
      const isFifa = participants.length === 0;
      if (isFifa) {
        participants = Array.from(tile.querySelectorAll('[class*="match-block-team_team__"]')).filter(
          (p) => !p.querySelector('[class*="match-block-team_team__"]')
        );
      }
      const readParticipant = (p) => {
        if (!p) return { name: "", crest: null, score: "" };
        const crestScope = p.querySelector('[class*="TeamLogoWrapper"]') || p;
        const crest = Array.from(crestScope.querySelectorAll("img[src]")).find(
          (i) => !(i.getAttribute("src") || "").startsWith("data:")
        ) || null;
        const nameEl = p.querySelector('[class*="Nickname"]') || p.querySelector('[class*="match-block-team_teamName"]') || p.querySelector('[class*="Name"]');
        const score = Array.from(p.querySelectorAll('[class*="-Score"]')).map((el) => clean(el)).find((t) => t !== "") || "";
        return { name: clean(nameEl), crest, score };
      };
      const home = readParticipant(participants[0]);
      const away = readParticipant(participants[1]);
      const day = clean(tile.querySelector('[class*="DayOfWeek"]'));
      const timeEl = Array.from(tile.querySelectorAll('[class*="-Time"], [class*="match-block-status_matchTime"]')).find(
        (el) => !/StyledTime/.test(el.className || "")
      );
      const time = clean(timeEl);
      let fifaScores = [];
      if (isFifa) {
        fifaScores = Array.from(tile.querySelectorAll('[class*="match-team-score_score"]')).map((el) => clean(el)).filter((t) => t !== "");
      }
      const fifaStatus = clean(tile.querySelector('[class*="match-block-status_statusLabel"]'));
      let resultText = "";
      if (home.score || away.score) {
        resultText = `${home.score || "0"} - ${away.score || "0"}`;
      } else if (fifaScores.length >= 2) {
        resultText = `${fifaScores[0]} - ${fifaScores[1]}`;
        if (fifaStatus) resultText = `${fifaStatus} ${resultText}`;
      } else if (day || time) {
        resultText = [day, time].filter(Boolean).join(" ");
      }
      if (!home.name && !away.name) return;
      let imageCell = "";
      if (home.crest) {
        const frag = document.createDocumentFragment();
        frag.appendChild(fieldComment("media_image"));
        frag.appendChild(home.crest);
        imageCell = frag;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(fieldComment("content_text"));
      if (competition) {
        const h = document.createElement("h3");
        if (link && link.getAttribute("href")) {
          const a = document.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = competition;
          h.appendChild(a);
        } else {
          h.textContent = competition;
        }
        textFrag.appendChild(h);
      }
      const matchP = document.createElement("p");
      matchP.appendChild(document.createTextNode(`${home.name} v ${away.name}`.trim()));
      if (away.crest) {
        matchP.appendChild(document.createTextNode(" "));
        matchP.appendChild(away.crest);
      }
      textFrag.appendChild(matchP);
      if (resultText) {
        const resP = document.createElement("p");
        resP.textContent = resultText;
        textFrag.appendChild(resP);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-fixtures", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/fifa-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function removeSelectors(root, selectors) {
    const wi = typeof WebImporter !== "undefined" && WebImporter || typeof globalThis !== "undefined" && globalThis.WebImporter || typeof window !== "undefined" && window.WebImporter || null;
    if (wi && wi.DOMUtils && typeof wi.DOMUtils.remove === "function") {
      wi.DOMUtils.remove(root, selectors);
      return;
    }
    selectors.forEach((selector) => {
      root.querySelectorAll(selector).forEach((el) => el.remove());
    });
  }
  function removeSkeletonLoaders(root) {
    root.querySelectorAll('[class*="skeleton" i]').forEach((el) => {
      const parent = el.parentElement;
      if (parent && parent.classList && parent.classList.contains("grid-container-custom")) {
        return;
      }
      el.remove();
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      removeSelectors(element, [
        "#onetrust-consent-sdk",
        // OneTrust consent banner + preference center (cleaned.html:8306)
        "#onetrust-banner-sdk",
        // OneTrust cookie banner (cleaned.html)
        "#onetrust-pc-sdk",
        // OneTrust preference-center dialog (cleaned.html)
        ".onetrust-pc-dark-filter",
        // OneTrust modal dark overlay (cleaned.html)
        '[class*="onetrust" i]',
        // any residual OneTrust chrome (cleaned.html)
        '[id^="onetrust"]',
        // any residual OneTrust chrome by id (cleaned.html)
        '[class*="ot-sdk" i]'
        // OneTrust SDK containers (cleaned.html)
      ]);
    }
    if (hookName === TransformHook.afterTransform) {
      removeSkeletonLoaders(element);
      removeSelectors(element, [
        // --- Site header + primary navigation (sibling BEFORE <main>) ---
        "header.global-menu_globalMenu__YeLqy",
        // FIFA global menu / header (cleaned.html:38)
        "header",
        // any remaining header chrome
        "nav",
        // eyebrow-menu / top-menu / navigation-bar navs (cleaned.html:44, 79, 92, 151)
        // --- Footer (skeleton placeholder, AFTER </main>) ---
        '[class*="footer-skeleton-section" i]',
        // FIFA footer skeleton block (cleaned.html:8255)
        "footer",
        // any remaining footer chrome
        // --- Trackers / injected frames / void + non-authorable elements ---
        "iframe",
        // OneTrust ot-text-resize + any tracking frames (cleaned.html)
        "noscript",
        "script",
        "style",
        "link"
      ]);
    }
  }

  // tools/importer/import-fifa-home.js
  var parsers = {
    "hero-tournament": parse,
    "carousel-media": parse2,
    "cards-news": parse3,
    "carousel-fixtures": parse4
  };
  var PAGE_TEMPLATE = {
    name: "fifa-home",
    description: "FIFA.com homepage - tournament hero banner, storyteller media strip, news story cards, and a scores/fixtures carousel",
    urls: [
      "https://www.fifa.com/"
    ],
    blocks: [
      {
        name: "hero-tournament",
        instances: [
          "#section-4sLo5obLeqM07J2iTCUOLN"
        ]
      },
      {
        name: "carousel-media",
        instances: [
          "#section-3vNg6cjflFlHYvMJpmrKG7"
        ]
      },
      {
        name: "cards-news",
        instances: [
          "#section-2TXIs9fcguruhUwogE06XC"
        ]
      },
      {
        name: "carousel-fixtures",
        instances: [
          "#section-26sROiQOZIXlflFlS27FRv"
        ]
      }
    ]
  };
  var transformers = [
    transform
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), {
      template: PAGE_TEMPLATE
    });
    transformers.forEach((transformerFn) => {
      try {
        transformerFn.call(null, hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template) {
    const pageBlocks = [];
    template.blocks.forEach((blockDef) => {
      blockDef.instances.forEach((selector) => {
        const elements = document.querySelectorAll(selector);
        if (elements.length === 0) {
          console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
        }
        elements.forEach((element) => {
          pageBlocks.push({
            name: blockDef.name,
            selector,
            element,
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  var import_fifa_home_default = {
    transform: (payload) => {
      const {
        document,
        url,
        html,
        params
      } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!block.element.parentNode) return;
        const parser = parsers[block.name];
        if (parser) {
          try {
            parser(block.element, { document, url, params });
          } catch (e) {
            console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
          }
        } else {
          console.warn(`No parser found for block: ${block.name}`);
        }
      });
      executeTransformers("afterTransform", main, payload);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = "/fifa-home";
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_fifa_home_exports);
})();
