/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import cardsNewsParser from './parsers/cards-news.js';
import carouselFixturesParser from './parsers/carousel-fixtures.js';
import carouselMediaParser from './parsers/carousel-media.js';

// TRANSFORMER IMPORTS
import bbcSportCleanupTransformer from './transformers/bbc-sport-cleanup.js';

// PARSER REGISTRY
const parsers = {
  'cards-news': cardsNewsParser,
  'carousel-fixtures': carouselFixturesParser,
  'carousel-media': carouselMediaParser,
};

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'sport',
  description: 'BBC Sport landing page - story/video promo grids, a scores & fixtures data carousel, a podcasts media row, and default-content banners',
  urls: [
    'https://www.bbc.co.uk/sport',
  ],
  blocks: [
    {
      name: 'cards-news',
      instances: [
        'main > div:nth-child(4)',
        'main > div:nth-child(5)',
        'main > div:nth-child(7)',
        'main > div:nth-child(8)',
        'main > div:nth-child(9)',
        'main > div:nth-child(11)',
        'main > div:nth-child(12)',
        'main > div:nth-child(13)',
        'main > div:nth-child(14)',
        'main > div:nth-child(15)',
        'main > div:nth-child(18)',
      ],
    },
    {
      name: 'carousel-fixtures',
      instances: [
        'main > div:nth-child(6)',
      ],
    },
    {
      name: 'carousel-media',
      instances: [
        'main > div:nth-child(16)',
      ],
    },
  ],
};

// TRANSFORMER REGISTRY
const transformers = [
  bbcSportCleanupTransformer,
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

    // 6. Generate sanitized path
    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, ''),
    );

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
