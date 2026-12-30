import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { garment, figure } from './art.js';
import { products, getProduct, discountOf } from './data.js';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger, figure, garment };
export const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const money = (n) => `$${n.toFixed(2)}`;
export const use = (id, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}" /></svg>`;

/* ---------- Photos ----------
   Files in src/assets/photos/ are matched to slots by name (see that folder's
   README). A slot without a file shows a drawn placeholder. */
const files = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const photos = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
);
export const photo = (name, alt, fallback) =>
  photos[name] ? `<img src="${photos[name]}" alt="${alt}" loading="lazy" />` : fallback;
export const productPhoto = (p) => photo(p.key, p.name, garment(...p.art));

/* ---------- Cart + wishlist (kept in this browser only) ---------- */
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const cart = {
  items: () => read('chronics-cart', []).filter((i) => getProduct(i.id)),
  count: () => cart.items().reduce((n, i) => n + i.qty, 0),
  add(id, { size = 'M', color, qty = 1 } = {}) {
    const p = getProduct(id);
    const item = { id: p.id, size, color: color || p.colors[0].name, qty };
    const items = cart.items();
    const same = items.find((i) => i.id === item.id && i.size === item.size && i.color === item.color);
    if (same) same.qty += qty;
    else items.push(item);
    cart.save(items);
  },
  save(items) {
    write('chronics-cart', items);
    paintCartCount(true);
  },
  code: () => localStorage.getItem('chronics-code') || '',
  setCode: (code) => (code ? localStorage.setItem('chronics-code', code) : localStorage.removeItem('chronics-code')),
};

const wished = () => new Set(read('chronics-wishlist', []));

function paintCartCount(bump = false) {
  const el = $('#cartCount');
  if (!el) return;
  const n = cart.count();
  el.textContent = n;
  el.hidden = n === 0;
  if (bump && motionOK) gsap.fromTo('.cart-btn', { scale: 1.35 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
}

/* ---------- Product card ---------- */
const stars = (rating) =>
  Array.from({ length: 5 }, (_, i) => use('i-star', `star${i + 1 - rating > 0.75 ? ' off' : ''}`)).join('');
export const ratingRow = (p) =>
  `<div class="rating" aria-label="Rated ${p.rating} out of 5 from ${p.reviews} reviews">${stars(p.rating)}<span>(${p.reviews})</span></div>`;
export const priceRow = (p) =>
  `<p class="price"><span class="${p.was ? 'now sale' : 'now'}">${money(p.price)}</span>${p.was ? `<s>${money(p.was)}</s>` : ''}</p>`;
export const badge = (p) => {
  const off = discountOf(p);
  return off ? `<span class="badge">-${off}%</span>` : p.isNew ? '<span class="badge badge-new">New</span>' : '';
};

export function productCard(p) {
  const on = wished().has(p.id);
  return `
    <article class="product">
      ${badge(p)}
      <button class="wish" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist" aria-pressed="${on}">${use('i-heart')}</button>
      <a class="product-photo" href="product.html?id=${p.id}" aria-label="${p.name}">${productPhoto(p)}</a>
      <div class="product-info">
        ${ratingRow(p)}
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        ${priceRow(p)}
        <button class="add" type="button" data-add="${p.id}">Add to Cart</button>
      </div>
    </article>`;
}

export function revealProducts(selector) {
  if (!motionOK) return;
  gsap.from(`${selector} .product`, { y: 28, autoAlpha: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 });
  gsap.from(`${selector} .badge`, { scale: 0, rotation: -20, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.06, delay: 0.25 });
}

/* ---------- Offer pop-up ---------- */
function initOffer() {
  const offer = $('#offer');
  if (!offer) return;
  $('#offerPhoto').innerHTML = photo('popup', 'Shopping bags in pink and lilac', figure('lilac', true));

  const open = () => {
    if (offer.open) return;
    offer.showModal();
    if (!motionOK) return;
    gsap.fromTo(offer, { y: 40, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)' });
    gsap.fromTo('.offer-burst', { scale: 0, rotation: -40 }, { scale: 1, rotation: -10, duration: 0.7, ease: 'elastic.out(1, 0.5)', delay: 0.2 });
    gsap.from('.offer-body > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06, delay: 0.15, ease: 'power2.out' });
  };
  const close = () => {
    sessionStorage.setItem('offerSeen', '1');
    if (!motionOK) return offer.close();
    gsap.to(offer, { y: 20, scale: 0.96, autoAlpha: 0, duration: 0.22, ease: 'power2.in', onComplete: () => offer.close() });
  };

  $('#openOffer').addEventListener('click', open);
  $('#offerClose').addEventListener('click', close);
  $('#offerSkip').addEventListener('click', close);
  offer.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  offer.addEventListener('click', (e) => {
    if (e.target === offer) close(); // click on the dimmed backdrop
  });

  $('#offerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#offerEmail');
    const valid = email.value.trim() !== '' && email.checkValidity();
    $('#offerError').hidden = valid;
    if (!valid) return email.focus();
    $('#offerForm').hidden = true;
    $('#offerCode').hidden = false;
    $('#copyCode').focus();
    if (motionOK) gsap.from('#offerCode', { scale: 0.85, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' });
  });
  $('#copyCode').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#offerCodeText').textContent);
      $('#copyCode').textContent = 'Copied ✓';
    } catch {
      $('#copyCode').textContent = 'Select the code to copy';
    }
  });

  // Show once per visit on the home page, shortly after it settles
  if (document.body.dataset.page === 'home' && !sessionStorage.getItem('offerSeen')) setTimeout(open, 3500);
}

/* ---------- Shared page setup ---------- */
export function initChrome() {
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const current = page === 'home' ? 'home' : page === 'collection' ? params.get('cat') || (params.get('sale') ? 'sale' : 'shop') : '';
  $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === current));

  paintCartCount();
  initOffer();

  // Phone and tablet menu
  const menuToggle = $('#menuToggle');
  const setMenu = (open) => {
    $('.header').classList.toggle('nav-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };
  menuToggle.addEventListener('click', () => setMenu(!$('.header').classList.contains('nav-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('.header').classList.contains('nav-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  $('#mainNav').addEventListener('click', (e) => e.target.closest('a') && setMenu(false));

  // Wishlist hearts and "Add to Cart" buttons anywhere on the page
  document.addEventListener('click', (e) => {
    const wish = e.target.closest('[data-wish]');
    if (wish) {
      const id = Number(wish.dataset.wish);
      const set = wished();
      const on = !set.has(id);
      on ? set.add(id) : set.delete(id);
      write('chronics-wishlist', [...set]);
      wish.setAttribute('aria-pressed', String(on));
      if (on && motionOK) gsap.fromTo(wish, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) {
      cart.add(Number(add.dataset.add));
      const label = add.textContent;
      add.textContent = 'Added ✓';
      setTimeout(() => (add.textContent = label), 1400);
    }
  });

  const form = $('#newsletterForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#newsletterEmail');
    const note = $('#newsletterNote');
    const valid = email.value.trim() !== '' && email.checkValidity();
    note.hidden = false;
    note.classList.toggle('error', !valid);
    note.textContent = valid ? "You're in! Check your inbox for 10% off." : 'Enter a valid email address.';
    if (valid) form.reset();
    else email.focus();
  });

  if (!motionOK) return;
  gsap
    .timeline({ defaults: { ease: 'power3.out', duration: 0.6 } })
    .from('.topbar', { yPercent: -100, duration: 0.45 })
    .from('.header-inner > *', { y: -16, autoAlpha: 0, stagger: 0.08 }, '-=0.15')
    .from('.catbar', { autoAlpha: 0, duration: 0.4 }, '-=0.4');
  gsap.to('.offer-fab', { scale: 1.06, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.from('.newsletter-inner > *', {
    y: 30,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.12,
    scrollTrigger: { trigger: '.newsletter', start: 'top 88%' },
  });
  gsap.from('.footer-grid > *', {
    y: 24,
    autoAlpha: 0,
    duration: 0.5,
    stagger: 0.08,
    scrollTrigger: { trigger: '.footer', start: 'top 92%' },
  });
}

export { products };
