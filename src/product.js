import { gsap, ScrollTrigger, motionOK, $, $$, productCard, productPhoto, ratingRow, priceRow, badge, revealProducts, initChrome, use, cart, money, products } from './common.js';
import { getProduct, discountOf, FREE_SHIPPING_OVER } from './data.js';

initChrome();

const p = getProduct(new URLSearchParams(location.search).get('id')) || products[0];
const state = { color: p.colors[0].name, size: 'M', qty: 1 };
document.title = `${p.name} — Chronics`;

const views = [
  ['Full view', ''],
  ['Top detail', 'zoom-top'],
  ['Hem detail', 'zoom-bottom'],
];
const saving = p.was ? `<span class="save-pill">You save ${money(p.was - p.price)} (${discountOf(p)}%)</span>` : '';

$('#pdp').innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb">
    <a href="index.html">Home</a><span>/</span><a href="collection.html?cat=${p.cat}">${p.cat}</a><span>/</span><span>${p.name}</span>
  </nav>
  <div class="pdp-grid">
    <div class="gallery">
      <div class="gallery-thumbs" role="tablist" aria-label="Product views">
        ${views.map(([label, cls], i) => `<button class="thumb ${cls}${i ? '' : ' active'}" role="tab" aria-selected="${!i}" aria-label="${label}" data-view="${cls}">${productPhoto(p)}</button>`).join('')}
      </div>
      <div class="gallery-main" id="galleryMain">${badge(p)}${productPhoto(p)}</div>
    </div>

    <div class="pdp-info">
      <p class="pdp-cat">${p.cat}</p>
      <h1>${p.name}</h1>
      ${ratingRow(p)}
      <div class="pdp-price">${priceRow(p)}${saving}</div>
      <p class="pdp-desc">${p.desc}</p>

      <fieldset class="option">
        <legend>Colour: <strong id="colorName">${state.color}</strong></legend>
        <div class="swatches">
          ${p.colors.map((c, i) => `<button type="button" class="swatch${i ? '' : ' active'}" style="--c:${c.hex}" data-color="${c.name}" aria-label="${c.name}" aria-pressed="${!i}"></button>`).join('')}
        </div>
      </fieldset>

      <fieldset class="option">
        <legend>Size: <strong id="sizeName">${state.size}</strong></legend>
        <div class="sizes">
          ${p.sizes.map((s) => `<button type="button" class="size${s === state.size ? ' active' : ''}" data-size="${s}" aria-pressed="${s === state.size}">${s}</button>`).join('')}
        </div>
      </fieldset>

      <div class="buy-row">
        <div class="qty" role="group" aria-label="Quantity">
          <button type="button" data-step="-1" aria-label="Decrease quantity">${use('i-minus')}</button>
          <output id="qtyValue" aria-live="polite">1</output>
          <button type="button" data-step="1" aria-label="Increase quantity">${use('i-plus')}</button>
        </div>
        <button class="btn btn-primary" id="addToCart" type="button">${use('i-bag', 'ico')} Add to Cart</button>
        <button class="wish wish-lg" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist" aria-pressed="false">${use('i-heart')}</button>
      </div>
      <p class="added-note" id="addedNote" role="status" hidden>Added to your cart. <a href="cart.html">View cart</a></p>

      <ul class="perks">
        <li>${use('i-truck', 'ico')} Free shipping on orders over ${money(FREE_SHIPPING_OVER).replace('.00', '')}</li>
        <li>${use('i-return', 'ico')} Free 30-day returns</li>
        <li>${use('i-shield', 'ico')} Secure checkout</li>
      </ul>

      <details class="accordion" open>
        <summary>Details &amp; Fit</summary>
        <p>Model is 5'9" and wears size S. True to size with a relaxed fit. Choose your usual size.</p>
      </details>
      <details class="accordion">
        <summary>Fabric &amp; Care</summary>
        <p>Machine wash cold with similar colours. Hang to dry. Cool iron if needed.</p>
      </details>
      <details class="accordion">
        <summary>Shipping &amp; Returns</summary>
        <p>Dispatched within 1 business day. Return or exchange within 30 days, free of charge.</p>
      </details>
    </div>
  </div>`;

$('#related').innerHTML = products.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 5).map(productCard).join('');

const pick = (selector, btn) =>
  $$(selector).forEach((b) => {
    b.classList.toggle('active', b === btn);
    b.setAttribute('aria-pressed', String(b === btn));
  });

$('#pdp').addEventListener('click', (e) => {
  const thumb = e.target.closest('.thumb');
  if (thumb) {
    $$('.thumb').forEach((t) => {
      t.classList.toggle('active', t === thumb);
      t.setAttribute('aria-selected', String(t === thumb));
    });
    const main = $('#galleryMain');
    main.classList.remove('zoom-top', 'zoom-bottom');
    if (thumb.dataset.view) main.classList.add(thumb.dataset.view);
    if (motionOK) gsap.fromTo(main.querySelector('img, .art'), { autoAlpha: 0.3 }, { autoAlpha: 1, duration: 0.4 });
    return;
  }
  const swatch = e.target.closest('.swatch');
  if (swatch) {
    state.color = swatch.dataset.color;
    $('#colorName').textContent = state.color;
    return pick('.swatch', swatch);
  }
  const size = e.target.closest('.size');
  if (size) {
    state.size = size.dataset.size;
    $('#sizeName').textContent = state.size;
    return pick('.size', size);
  }
  const step = e.target.closest('[data-step]');
  if (step) {
    state.qty = Math.min(10, Math.max(1, state.qty + Number(step.dataset.step)));
    $('#qtyValue').textContent = state.qty;
  }
});

$('#addToCart').addEventListener('click', () => {
  cart.add(p.id, state);
  $('#addedNote').hidden = false;
  if (motionOK) gsap.fromTo('#addedNote', { y: -6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35 });
});

if (motionOK) {
  gsap
    .timeline({ defaults: { ease: 'power3.out' }, delay: 0.3 })
    .from('.gallery-main', { scale: 0.94, autoAlpha: 0, duration: 0.7 })
    .from('.thumb', { x: -20, autoAlpha: 0, duration: 0.4, stagger: 0.08 }, 0.15)
    .from('.gallery-main .badge', { scale: 0, rotation: -25, duration: 0.6, ease: 'back.out(2.5)' }, 0.5)
    .from('.pdp-info > *', { y: 20, autoAlpha: 0, duration: 0.45, stagger: 0.05 }, 0.15);
  gsap.from('.related .section-title', { y: 30, autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: '.related', start: 'top 85%' } });
  ScrollTrigger.create({ trigger: '#related', start: 'top 88%', once: true, onEnter: () => revealProducts('#related') });
}
