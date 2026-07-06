import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row, index) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture')) div.className = 'cards-news-card-image';
      else if (div.querySelector('h1, h2, h3, h4, h5, h6, p, a')) div.className = 'cards-news-card-body';
      // otherwise it is an empty image cell — drop it so the card collapses cleanly
      else div.remove();
    });
    // first story is the visually dominant lead
    if (index === 0) li.classList.add('cards-news-lead');
    // flag image-less cards so they can hide the empty media slot
    if (!li.querySelector('.cards-news-card-image')) li.classList.add('cards-news-no-image');
    ul.append(li);
  });

  // replace images with optimized versions — but skip sources that already carry
  // a provider-side transform directive (e.g. FIFA digitalhub `io=transform:...`),
  // since EDS query rewriting makes that endpoint return 400 and the image breaks.
  ul.querySelectorAll('picture > img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    const preTransformed = /[?&]io=transform/i.test(src) || /(^|\.)digitalhub\.fifa\.com/i.test(src);
    if (preTransformed) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
}
