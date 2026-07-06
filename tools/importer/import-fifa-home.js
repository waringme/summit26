/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroTournamentParser from './parsers/hero-tournament.js';
import carouselMediaParser from './parsers/carousel-media.js';
import cardsNewsParser from './parsers/cards-news.js';
import carouselFixturesParser from './parsers/carousel-fixtures.js';

// TRANSFORMER IMPORTS
import fifaCleanupTransformer from './transformers/fifa-cleanup.js';

// PARSER REGISTRY
const parsers = {
  'hero-tournament': heroTournamentParser,
  'carousel-media': carouselMediaParser,
  'cards-news': cardsNewsParser,
  'carousel-fixtures': carouselFixturesParser,
};

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'fifa-home',
  description: 'FIFA.com homepage - tournament hero banner, storyteller media strip, news story cards, and a scores/fixtures carousel',
  urls: [
    'https://www.fifa.com/',
  ],
  blocks: [
    {
      name: 'hero-tournament',
      instances: [
        '#section-4sLo5obLeqM07J2iTCUOLN',
      ],
    },
    {
      name: 'carousel-media',
      instances: [
        '#section-3vNg6cjflFlHYvMJpmrKG7',
      ],
    },
    {
      name: 'cards-news',
      instances: [
        '#section-2TXIs9fcguruhUwogE06XC',
      ],
    },
    {
      name: 'carousel-fixtures',
      instances: [
        '#section-26sROiQOZIXlflFlS27FRv',
      ],
    },
  ],
};

// TRANSFORMER REGISTRY
const transformers = [
  fifaCleanupTransformer,
];

/**
 * Execute all page transformers for a specific hook
 */
function executeTransformers(hookName, element, payload) {
  const enhancedPayload = {
    ...payload,
    template: PAGE_TEMPLATE,
  };

  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

/**
 * Find all blocks on the page based on the embedded template configuration
 */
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
          section: blockDef.section || null,
        });
      });
    });
  });

  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

// EXPORT DEFAULT CONFIGURATION
export default {
  transform: (payload) => {
    const {
      document, url, html, params,
    } = payload;

    const main = document.body;

    // 1. beforeTransform (initial cleanup)
    executeTransformers('beforeTransform', main, payload);

    // 2. Find blocks on page
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    // 3. Parse each block
    pageBlocks.forEach((block) => {
      if (!block.element.parentNode) return; // already replaced by earlier parser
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

    // 4. afterTransform (final cleanup)
    executeTransformers('afterTransform', main, payload);

    // 5. WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // 6. Fixed document path — FIFA homepage would resolve to /index and collide
    //    with the already-migrated BBC homepage, so pin it to /fifa-home.
    const path = '/fifa-home';

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
