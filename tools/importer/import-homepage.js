/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import cardsNewsParser from './parsers/cards-news.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import carouselMediaParser from './parsers/carousel-media.js';

// TRANSFORMER IMPORTS
import bbcCleanupTransformer from './transformers/bbc-cleanup.js';

// PARSER REGISTRY
const parsers = {
  'cards-news': cardsNewsParser,
  'columns-feature': columnsFeatureParser,
  'carousel-media': carouselMediaParser,
};

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'BBC global homepage - multi-section news/media landing page with story-card grids, single-feature promo panels, and horizontally-scrollable audio/media rows',
  urls: [
    'https://www.bbc.co.uk/',
  ],
  blocks: [
    {
      name: 'cards-news',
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
        'article[class*="IndexPage"] > section:nth-of-type(16)',
      ],
    },
    {
      name: 'columns-feature',
      instances: [
        'article[class*="IndexPage"] > section:nth-of-type(3)',
        'article[class*="IndexPage"] > section:nth-of-type(9)',
        'article[class*="IndexPage"] > section:nth-of-type(13)',
        'article[class*="IndexPage"] > section:nth-of-type(15)',
      ],
    },
    {
      name: 'carousel-media',
      instances: [
        'article[class*="IndexPage"] > section:nth-of-type(5)',
        'article[class*="IndexPage"] > section:nth-of-type(11)',
      ],
    },
  ],
};

// TRANSFORMER REGISTRY
const transformers = [
  bbcCleanupTransformer,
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
