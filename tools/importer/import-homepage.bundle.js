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

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/cards-news.js
  function parse(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const allCards = Array.from(
      element.querySelectorAll('[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]')
    );
    let cards = allCards.filter(
      (card) => !card.querySelector('[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]')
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
      const heading = card.querySelector('h1, h2, h3, h4, [class*="CardHeadline"]');
      const summary = card.querySelector('p, [class*="Description"]');
      const link = card.querySelector("a[href]");
      const img = Array.from(card.querySelectorAll("img[src]")).find(
        (i) => !(i.getAttribute("src") || "").startsWith("data:")
      );
      if (!heading && !summary) return;
      let imageCell = "";
      if (img) {
        const frag = document.createDocumentFragment();
        frag.appendChild(fieldComment("image"));
        frag.appendChild(img);
        imageCell = frag;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(fieldComment("text"));
      if (heading) {
        const h = document.createElement("h3");
        if (link) {
          const a = document.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = heading.textContent.trim();
          h.appendChild(a);
        } else {
          h.textContent = heading.textContent.trim();
        }
        textFrag.appendChild(h);
      }
      if (summary) {
        const p = document.createElement("p");
        p.textContent = summary.textContent.trim();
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

  // tools/importer/parsers/columns-feature.js
  function parse2(element, { document }) {
    const card = element.querySelector(
      '[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]'
    ) || element;
    const heading = card.querySelector('h1, h2, h3, [class*="CardHeadline"]');
    const summary = card.querySelector('p, [class*="Description"]');
    const img = Array.from(card.querySelectorAll("img[src]")).find(
      (i) => !(i.getAttribute("src") || "").startsWith("data:")
    );
    const headingLink = heading && heading.closest("a[href]");
    const link = headingLink || Array.from(card.querySelectorAll("a[href]")).find(
      (a) => !(a.getAttribute("href") || "").startsWith("data:")
    );
    if (!heading && !summary && !img) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const imageCell = img || "";
    const textCell = [];
    if (heading) {
      const h = document.createElement("h3");
      h.textContent = heading.textContent.trim();
      textCell.push(h);
    }
    if (summary) {
      const p = document.createElement("p");
      p.textContent = summary.textContent.trim();
      textCell.push(p);
    }
    if (link) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", link.getAttribute("href"));
      a.textContent = "Read more";
      p.appendChild(a);
      textCell.push(p);
    }
    const cells = [[imageCell, textCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-media.js
  function parse3(element, { document }) {
    const fieldComment = (name) => document.createComment(` field:${name} `);
    const allCards = Array.from(
      element.querySelectorAll('[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]')
    );
    let slides = allCards.filter(
      (card) => !card.querySelector('[class*="IndexCard-styles__IndexCardStyled"], [class*="IndexCardStyled"]')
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
      const brand = slide.querySelector('h2, [class*="BrandName"]');
      const episode = slide.querySelector('h3, [class*="EpisodeName"]');
      const link = slide.querySelector("a[href]");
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

  // tools/importer/transformers/bbc-cleanup.js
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
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      removeSelectors(element, [
        "#edr_survey",
        // eDigitalSurvey "Online Quality Survey" overlay + iframe (cleaned.html:2)
        ".Backdrop-styles__BackdropStyled-sc-9f7d4825-0",
        // modal/nav backdrops (cleaned.html:13, 178)
        ".Drawer-styles__DrawerBackgroundStyled-sc-211ba7ec-0",
        // mobile nav drawer + search (cleaned.html:180)
        "#content-setter",
        // Piano subscription CMS custom component wrapper inside the article (cleaned.html:397)
        ".tp-container-inner"
        // Piano checkout iframe container (cleaned.html:398)
      ]);
    }
    if (hookName === TransformHook.afterTransform) {
      removeSelectors(element, [
        // --- Advertising slots (interstitial, top, spo, mid_1..mid_7) ---
        ".AdSlot-styles__AdSlotContainerStyled-sc-4b576bed-0",
        // all Google/dotcom ad containers (cleaned.html:18, 33, 373, 3793 ...)
        ".dotcom-ad",
        // dotcom ad wrappers (cleaned.html:19, 34, 383, 608 ...)
        ".dotcom-slot",
        // dotcom ad slot inners (cleaned.html:24, 39, 385)
        // --- Site header + primary navigation chrome ---
        "#bbc-header",
        // global header (logo, subscribe, sign-in, watch-live) (cleaned.html:48)
        "#main-navigation-container",
        // primary site navigation (cleaned.html:95)
        ".SkipLink-styles__SkipLinkContainerStyled-sc-3b03ee65-0",
        // "Skip to content" link (cleaned.html:15)
        // --- In-article title/sponsor-ad bar (layout chrome, not authorable) ---
        ".NestedNavigation-styles__NestedNavigationContainerOuterStyled-sc-a1ed20b4-9",
        // page-title + sponsor ad bar (cleaned.html:377)
        // --- Site footer ---
        "hr.Footer-styles__SeparatorStyled-sc-7046f1ed-2",
        // separator rule above footer (cleaned.html:3799)
        "#bbc-footer",
        // global footer (logo, content links, legal/copyright) (cleaned.html:3800)
        // --- Trackers / leftover injected elements ---
        "#subliminal-banner",
        // empty tracking/banner container (cleaned.html:4153)
        "next-route-announcer",
        // Next.js a11y route announcer (cleaned.html:4157)
        "iframe",
        // Optimizely / reCAPTCHA / GPT / about:blank tracking frames (cleaned.html:4161-4176)
        "noscript",
        "link"
      ]);
    }
  }

  // tools/importer/import-homepage.js
  var parsers = {
    "cards-news": parse,
    "columns-feature": parse2,
    "carousel-media": parse3
  };
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "BBC global homepage - multi-section news/media landing page with story-card grids, single-feature promo panels, and horizontally-scrollable audio/media rows",
    urls: [
      "https://www.bbc.co.uk/"
    ],
    blocks: [
      {
        name: "cards-news",
        instances: [
          'article[class*="IndexPage"] > section:nth-of-type(1)',
          'article[class*="IndexPage"] > section:nth-of-type(2)',
          'article[class*="IndexPage"] > section:nth-of-type(4)',
          'article[class*="IndexPage"] > section:nth-of-type(6)',
          'article[class*="IndexPage"] > section:nth-of-type(7)',
          'article[class*="IndexPage"] > section:nth-of-type(8)',
          'article[class*="IndexPage"] > section:nth-of-type(10)',
          'article[class*="IndexPage"] > section:nth-of-type(12)',
          'article[class*="IndexPage"] > section:nth-of-type(14)',
          'article[class*="IndexPage"] > section:nth-of-type(16)'
        ]
      },
      {
        name: "columns-feature",
        instances: [
          'article[class*="IndexPage"] > section:nth-of-type(3)',
          'article[class*="IndexPage"] > section:nth-of-type(9)',
          'article[class*="IndexPage"] > section:nth-of-type(13)',
          'article[class*="IndexPage"] > section:nth-of-type(15)'
        ]
      },
      {
        name: "carousel-media",
        instances: [
          'article[class*="IndexPage"] > section:nth-of-type(5)',
          'article[class*="IndexPage"] > section:nth-of-type(11)'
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
  var import_homepage_default = {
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
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "")
      );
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
  return __toCommonJS(import_homepage_exports);
})();
