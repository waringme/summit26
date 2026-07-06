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

  // tools/importer/import-sport.js
  var import_sport_exports = {};
  __export(import_sport_exports, {
    default: () => import_sport_default
  });

  // tools/importer/parsers/cards-news.js
  function parse(element, { document: document2 }) {
    const fieldComment = (name) => document2.createComment(` field:${name} `);
    const isCardContainer = (el) => {
      if (!el.classList) return false;
      return Array.from(el.classList).some(
        (c) => /(^|-)Promo$/.test(c) || /IndexCardStyled/.test(c) || /IndexCard-styles__IndexCardStyled/.test(c)
      );
    };
    const CARD_CANDIDATE_SELECTOR = [
      '[class*="IndexCard-styles__IndexCardStyled"]',
      '[class*="IndexCardStyled"]',
      '[class*="Promo"]'
    ].join(", ");
    const containers = Array.from(element.querySelectorAll(CARD_CANDIDATE_SELECTOR)).filter(isCardContainer);
    let cards = containers.filter(
      (card) => !Array.from(card.querySelectorAll(CARD_CANDIDATE_SELECTOR)).some(isCardContainer)
    );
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
        'h1, h2, h3, h4, [class*="CardHeadline"], [class*="PromoHeadline"]'
      );
      const summary = Array.from(
        card.querySelectorAll('p, [class*="Description"], [class*="Paragraph"]')
      ).find((p) => p !== heading && !(heading && heading.contains(p)));
      const link = card.querySelector("a[href]");
      const img = Array.from(card.querySelectorAll("img[src]")).find(
        (i) => !(i.getAttribute("src") || "").startsWith("data:")
      );
      if (!heading && !summary) return;
      let imageCell = "";
      if (img) {
        const frag = document2.createDocumentFragment();
        frag.appendChild(fieldComment("image"));
        frag.appendChild(img);
        imageCell = frag;
      }
      const textFrag = document2.createDocumentFragment();
      textFrag.appendChild(fieldComment("text"));
      if (heading) {
        const h = document2.createElement("h3");
        if (link) {
          const a = document2.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = heading.textContent.trim();
          h.appendChild(a);
        } else {
          h.textContent = heading.textContent.trim();
        }
        textFrag.appendChild(h);
      }
      if (summary) {
        const p = document2.createElement("p");
        p.textContent = summary.textContent.trim();
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-news", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-fixtures.js
  function parse2(element, { document: document2 }) {
    const fieldComment = (name) => document2.createComment(` field:${name} `);
    const clean = (el) => {
      if (!el) return "";
      const clone = el.cloneNode(true);
      clone.querySelectorAll('[class*="VisuallyHidden"], .visually-hidden').forEach((n) => n.remove());
      return clone.textContent.replace(/\s+/g, " ").trim();
    };
    let tiles = Array.from(
      element.querySelectorAll('[class*="StyledCarouselItem"]')
    );
    if (tiles.length === 0) {
      tiles = Array.from(element.querySelectorAll("li")).filter((li) => li.querySelector('[class*="Participant"]'));
    }
    const cells = [];
    tiles.forEach((tile) => {
      const link = tile.querySelector('a[href], [class*="OnwardJourneyLink"]');
      const competition = clean(tile.querySelector('[class*="Competition"]'));
      const participants = Array.from(tile.querySelectorAll('[class*="StyledParticipant"]')).filter(
        (p) => !p.querySelector('[class*="StyledParticipant"]')
      );
      const readParticipant = (p) => {
        if (!p) return { name: "", crest: null, score: "" };
        const crest = Array.from(p.querySelectorAll("img[src]")).find(
          (i) => !(i.getAttribute("src") || "").startsWith("data:")
        ) || null;
        const nameEl = p.querySelector('[class*="Nickname"]') || p.querySelector('[class*="Name"]');
        const score = Array.from(p.querySelectorAll('[class*="-Score"]')).map((el) => clean(el)).find((t) => t !== "") || "";
        return { name: clean(nameEl), crest, score };
      };
      const home = readParticipant(participants[0]);
      const away = readParticipant(participants[1]);
      const day = clean(tile.querySelector('[class*="DayOfWeek"]'));
      const timeEl = Array.from(tile.querySelectorAll('[class*="-Time"]')).find(
        (el) => !/StyledTime/.test(el.className || "")
      );
      const time = clean(timeEl);
      let resultText = "";
      if (home.score || away.score) {
        resultText = `${home.score || "0"} - ${away.score || "0"}`;
      } else if (day || time) {
        resultText = [day, time].filter(Boolean).join(" ");
      }
      if (!home.name && !away.name) return;
      let imageCell = "";
      if (home.crest) {
        const frag = document2.createDocumentFragment();
        frag.appendChild(fieldComment("media_image"));
        frag.appendChild(home.crest);
        imageCell = frag;
      }
      const textFrag = document2.createDocumentFragment();
      textFrag.appendChild(fieldComment("content_text"));
      if (competition) {
        const h = document2.createElement("h3");
        if (link && link.getAttribute("href")) {
          const a = document2.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = competition;
          h.appendChild(a);
        } else {
          h.textContent = competition;
        }
        textFrag.appendChild(h);
      }
      const matchP = document2.createElement("p");
      matchP.appendChild(document2.createTextNode(`${home.name} v ${away.name}`.trim()));
      if (away.crest) {
        matchP.appendChild(document2.createTextNode(" "));
        matchP.appendChild(away.crest);
      }
      textFrag.appendChild(matchP);
      if (resultText) {
        const resP = document2.createElement("p");
        resP.textContent = resultText;
        textFrag.appendChild(resP);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-fixtures", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-media.js
  function parse3(element, { document: document2 }) {
    const fieldComment = (name) => document2.createComment(` field:${name} `);
    const isSlideContainer = (el) => {
      if (!el.classList) return false;
      return Array.from(el.classList).some(
        (c) => /(^|-)Promo$/.test(c) || /IndexCardStyled/.test(c) || /IndexCard-styles__IndexCardStyled/.test(c)
      );
    };
    const SLIDE_CANDIDATE_SELECTOR = [
      '[class*="IndexCard-styles__IndexCardStyled"]',
      '[class*="IndexCardStyled"]',
      '[class*="Promo"]'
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
      const img = Array.from(slide.querySelectorAll("img[src]")).find(
        (i) => !(i.getAttribute("src") || "").startsWith("data:")
      );
      const brand = slide.querySelector('h2, [class*="BrandName"], [class*="PromoHeadline"]');
      let episode = slide.querySelector(
        'h3, [class*="EpisodeName"], [class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]'
      );
      if (episode && brand && (episode === brand || brand.contains(episode) || episode.contains(brand))) {
        episode = slide.querySelector('[class*="PromoSecondaryTitle"], [class*="PromoAdditionalTitles"]');
        if (episode && (brand.contains(episode) || episode.contains(brand))) episode = null;
      }
      const link = slide.querySelector("a[href]");
      if (!img && !brand && !episode) return;
      let imageCell = "";
      if (img) {
        const frag = document2.createDocumentFragment();
        frag.appendChild(fieldComment("backgroundImage"));
        frag.appendChild(img);
        imageCell = frag;
      }
      const textFrag = document2.createDocumentFragment();
      textFrag.appendChild(fieldComment("text"));
      if (brand) {
        const h = document2.createElement("h3");
        if (link) {
          const a = document2.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = brand.textContent.trim();
          h.appendChild(a);
        } else {
          h.textContent = brand.textContent.trim();
        }
        textFrag.appendChild(h);
      }
      if (episode) {
        const p = document2.createElement("p");
        p.textContent = episode.textContent.trim();
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-media", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/bbc-sport-cleanup.js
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
  function documentRoot(element) {
    return element && element.ownerDocument && element.ownerDocument.body || typeof document !== "undefined" && document.body || element;
  }
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      const docRoot = documentRoot(element);
      removeSelectors(docRoot, [
        "#edr_survey"
        // eDigitalSurvey "Online Quality Survey" overlay container (cleaned.html:2)
      ]);
    }
    if (hookName === TransformHook.afterTransform) {
      const docRoot = documentRoot(element);
      removeSelectors(docRoot, [
        "#header-content",
        // global BBC header: logo, sign-in, top-level nav (cleaned.html:9)
        "#footer-content",
        // global BBC footer: content links, legal/copyright (cleaned.html:6300)
        "#subliminal-banner",
        // empty tracking/banner container (cleaned.html:6392)
        // Injected third-party frames that trail the footer (cleaned.html:6394-6416):
        // Piano checkout iframe, GPT/DFP ad frames, reCAPTCHA, about:blank frames.
        "iframe",
        "noscript",
        "link"
      ]);
      if (element && typeof element.querySelector === "function") {
        ["#dotcom-interstitial", "#sticky-leaderboard"].forEach((id) => {
          const adChild = element.querySelector(`:scope > ${id}`);
          if (adChild) {
            adChild.textContent = "";
          }
        });
      }
    }
  }

  // tools/importer/import-sport.js
  var parsers = {
    "cards-news": parse,
    "carousel-fixtures": parse2,
    "carousel-media": parse3
  };
  var PAGE_TEMPLATE = {
    name: "sport",
    description: "BBC Sport landing page - story/video promo grids, a scores & fixtures data carousel, a podcasts media row, and default-content banners",
    urls: [
      "https://www.bbc.co.uk/sport"
    ],
    blocks: [
      {
        name: "cards-news",
        instances: [
          "main > div:nth-child(4)",
          "main > div:nth-child(5)",
          "main > div:nth-child(7)",
          "main > div:nth-child(8)",
          "main > div:nth-child(9)",
          "main > div:nth-child(11)",
          "main > div:nth-child(12)",
          "main > div:nth-child(13)",
          "main > div:nth-child(14)",
          "main > div:nth-child(15)",
          "main > div:nth-child(18)"
        ]
      },
      {
        name: "carousel-fixtures",
        instances: [
          "main > div:nth-child(6)"
        ]
      },
      {
        name: "carousel-media",
        instances: [
          "main > div:nth-child(16)"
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
  function findBlocksOnPage(document2, template) {
    const pageBlocks = [];
    template.blocks.forEach((blockDef) => {
      blockDef.instances.forEach((selector) => {
        const elements = document2.querySelectorAll(selector);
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
  var import_sport_default = {
    transform: (payload) => {
      const {
        document: document2,
        url,
        html,
        params
      } = payload;
      const main = document2.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document2, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!block.element.parentNode) return;
        const parser = parsers[block.name];
        if (parser) {
          try {
            parser(block.element, { document: document2, url, params });
          } catch (e) {
            console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
          }
        } else {
          console.warn(`No parser found for block: ${block.name}`);
        }
      });
      executeTransformers("afterTransform", main, payload);
      const hr = document2.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document2);
      WebImporter.rules.transformBackgroundImages(main, document2);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "")
      );
      return [{
        element: main,
        path,
        report: {
          title: document2.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_sport_exports);
})();
