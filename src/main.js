import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { garment, figure } from './art.js';

gsap.registerPlugin(ScrollTrigger);

const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* ---------- Photos ----------
   Drop files into src/assets/photos/ using the names in that folder's README
   (hero-1.jpg, product-01.jpg, ...). Any slot without a file shows a drawn
   placeholder instead. */
const files = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const photos = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
);
const photo = (name, alt, fallback) =>
  photos[name] ? `<img src="${photos[name]}" alt="${alt}" loading="lazy" />` : fallback;

/* ---------- Data ---------- */
const slides = [
  {
    eyebrow: 'Special Offer',
    line1: 'Refresh Your',
    line2: 'Fashion Vibe',
    text: 'Grab up to 40% OFF on your first order. Limited time only!',
    badge: ['Up to', '40%', 'OFF'],
    photo: 'hero-1',
    alt: 'Smiling woman in a lilac hat and jacket holding shopping bags',
    tone: 'lilac',
  },
  {
    eyebrow: 'Summer Edit',
    line1: 'Brighter Days,',
    line2: 'Bolder Looks',
    text: 'Fresh colours and breezy fits, with an extra 10% off in the app.',
    badge: ['Extra', '10%', 'OFF'],
    photo: 'hero-2',
    alt: 'Woman in a yellow summer dress and sunglasses',
    tone: 'peach',
  },
];

const promos = [
  { key: 'promo-caps', kicker: 'Caps', title: 'New Arrival', tone: 'pink', tag: 'New', alt: 'Woman wearing a lilac hat' },
  { key: 'promo-sunglasses', kicker: 'Women', title: 'Sunglasses', tone: 'blue', tag: '-15%', alt: 'Woman wearing sunglasses and a floral dress' },
  { key: 'promo-shoes', kicker: "Women's", title: 'Shoes', tone: 'peach', tag: '-20%', alt: 'Pair of white sneakers' },
  { key: 'promo-offer', kicker: 'Best Deal', title: 'Big Offer', tone: 'yellow', tag: '-40%', alt: 'Woman in a yellow dress holding a handbag' },
  { key: 'promo-bags', kicker: 'Stylish', title: 'Bags', tone: 'rose', tag: 'Hot', alt: 'Woman in a pink dress holding a red handbag' },
];

const products = [
  { id: 1, name: 'V-Neck Summer Dress', price: 29.99, was: 39.99, rating: 4.6, reviews: 128, art: ['dress', '#c4a8f5'] },
  { id: 2, name: 'Off Shoulder Top', price: 21.99, rating: 4.4, reviews: 96, art: ['top', '#ffd23f'] },
  { id: 3, name: 'Striped Casual Shirt', price: 27.99, was: 39.99, rating: 4.7, reviews: 150, art: ['shirt', '#ff8a5c'] },
  { id: 4, name: 'Denim Jacket', price: 49.99, rating: 4.5, reviews: 76, art: ['jacket', '#5b8ec9'] },
  { id: 5, name: 'Floral Wrap Dress', price: 31.99, was: 39.99, rating: 4.5, reviews: 89, art: ['dress', '#ff9fb8'] },
  { id: 6, name: 'Linen Wide Pants', price: 34.99, rating: 4.3, reviews: 64, art: ['pants', '#e3cfae'], isNew: true },
  { id: 7, name: 'Pleated Midi Skirt', price: 25.99, was: 36.99, rating: 4.8, reviews: 112, art: ['skirt', '#8fd3c1'], isNew: true },
  { id: 8, name: 'Knit Cardigan', price: 38.99, rating: 4.2, reviews: 58, art: ['jacket', '#f2c9a0'], isNew: true },
  { id: 9, name: 'Ruffle Blouse', price: 23.99, was: 29.99, rating: 4.4, reviews: 73, art: ['top', '#ff8fb1'], isNew: true },
  { id: 10, name: 'Satin Slip Dress', price: 44.99, rating: 4.9, reviews: 91, art: ['dress', '#7fc8a9'], isNew: true },
];

const byId = (ids) => ids.map((id) => products.find((p) => p.id === id));
const lists = {
  best: products,
  new: byId([6, 7, 8, 9, 10, 1, 2, 3, 4, 5]),
  top: [...products].sort((a, b) => b.rating - a.rating),
};

/* ---------- Render ---------- */
const money = (n) => `$${n.toFixed(2)}`;
const use = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}" /></svg>`;

$('#categories').innerHTML = promos
  .map(
    (p) => `
    <a class="promo tone-${p.tone}" href="#trending">
      <span class="promo-tag">${p.tag}</span>
      <span class="promo-photo">${photo(p.key, p.alt, figure(p.tone))}</span>
      <span class="promo-copy">
        <small>${p.kicker}</small>
        <strong>${p.title}</strong>
        <em>Shop Now ${use('i-arrow', 'ico')}</em>
      </span>
    </a>`,
  )
  .join('');

$('#bannerPhoto').innerHTML = photo('banner', 'Smiling woman in a pink blazer holding shopping bags', figure('rose', true));
$('#offerPhoto').innerHTML = photo('popup', 'Shopping bags in pink and lilac', figure('lilac', true));

const stars = (rating) =>
  Array.from({ length: 5 }, (_, i) => use('i-star', `star${i + 1 - rating > 0.75 ? ' off' : ''}`)).join('');

function productCard(p) {
  const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
  const key = `product-${String(p.id).padStart(2, '0')}`;
  return `
    <article class="product">
      ${off ? `<span class="badge">-${off}%</span>` : p.isNew ? '<span class="badge badge-new">New</span>' : ''}
      <button class="wish" aria-label="Add ${p.name} to wishlist" aria-pressed="false">${use('i-heart')}</button>
      <div class="product-photo">${photo(key, p.name, garment(...p.art))}</div>
      <div class="product-info">
        <div class="rating" aria-label="Rated ${p.rating} out of 5 from ${p.reviews} reviews">${stars(p.rating)}<span>(${p.reviews})</span></div>
        <h3>${p.name}</h3>
        <p class="price"><span class="${p.was ? 'now sale' : 'now'}">${money(p.price)}</span>${p.was ? `<s>${money(p.was)}</s>` : ''}</p>
        <button class="add" type="button" data-add="${p.name}">Add to Cart</button>
      </div>
    </article>`;
}

/* ---------- Trending products: tabs + pages ---------- */
const PER_PAGE = 5;
let tab = 'best';
let page = 0;
const grid = $('#products');
const pagerDots = $('#pagerDots');

function renderProducts(animate = true) {
  const list = lists[tab];
  const pages = Math.ceil(list.length / PER_PAGE);
  grid.innerHTML = list.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map(productCard).join('');
  pagerDots.innerHTML = Array.from(
    { length: pages },
    (_, i) => `<button class="${i === page ? 'active' : ''}" data-page="${i}" aria-label="Products page ${i + 1}"></button>`,
  ).join('');
  if (animate && motionOK) {
    gsap.from('#products .product', { y: 28, autoAlpha: 0, duration: 0.5, ease: 'power2.out', stagger: 0.07 });
    gsap.from('#products .badge', { scale: 0, rotation: -20, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.07, delay: 0.25 });
  }
}

function setPage(next) {
  const pages = Math.ceil(lists[tab].length / PER_PAGE);
  page = (next + pages) % pages;
  renderProducts();
}

$$('.tab').forEach((btn) =>
  btn.addEventListener('click', () => {
    if (btn.dataset.tab === tab) return;
    tab = btn.dataset.tab;
    page = 0;
    $$('.tab').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderProducts();
  }),
);
$('#prevPage').addEventListener('click', () => setPage(page - 1));
$('#nextPage').addEventListener('click', () => setPage(page + 1));
pagerDots.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) setPage(Number(b.dataset.page));
});

let cart = 2;
grid.addEventListener('click', (e) => {
  const wish = e.target.closest('.wish');
  if (wish) {
    const on = wish.getAttribute('aria-pressed') !== 'true';
    wish.setAttribute('aria-pressed', String(on));
    if (on && motionOK) gsap.fromTo(wish, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    return;
  }
  const add = e.target.closest('.add');
  if (add) {
    cart += 1;
    $('#cartCount').textContent = cart;
    add.textContent = 'Added ✓';
    setTimeout(() => (add.textContent = 'Add to Cart'), 1400);
    if (motionOK) gsap.fromTo('.cart-btn', { scale: 1.35 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  }
});

renderProducts(false);

/* ---------- Hero slider ---------- */
let slide = 0;
let autoplay;
const hero = $('.hero');
const heroDots = $('#heroDots');
heroDots.innerHTML = slides.map((_, i) => `<button data-slide="${i}" aria-label="Show offer ${i + 1}"></button>`).join('');

function paintSlide(i) {
  const s = slides[i];
  $('#heroEyebrow').textContent = s.eyebrow;
  $('#heroLine1').textContent = s.line1;
  $('#heroLine2').textContent = s.line2;
  $('#heroText').textContent = s.text;
  $('#heroBadge').innerHTML = `<small>${s.badge[0]}</small><strong>${s.badge[1]}</strong><small>${s.badge[2]}</small>`;
  $('#heroPhoto').innerHTML = photo(s.photo, s.alt, figure(s.tone, true));
  hero.dataset.tone = s.tone;
  $$('button', heroDots).forEach((b, n) => b.classList.toggle('active', n === i));
}

const heroParts = ['#heroEyebrow', '#heroLine1', '#heroLine2', '#heroText', '.hero-cta'];

function goToSlide(i) {
  const next = (i + slides.length) % slides.length;
  if (next === slide) return;
  slide = next;
  if (!motionOK) return paintSlide(slide);
  gsap
    .timeline()
    .to(heroParts, { y: -18, autoAlpha: 0, duration: 0.3, stagger: 0.04, ease: 'power2.in' })
    .to(['#heroPhoto', '#heroBadge'], { scale: 0.92, autoAlpha: 0, duration: 0.3 }, 0)
    .add(() => paintSlide(slide))
    .fromTo(heroParts, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out' })
    .fromTo('#heroPhoto', { scale: 0.92, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, '<')
    .fromTo('#heroBadge', { scale: 0, rotation: -30, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.6, ease: 'back.out(2)' }, '<0.2');
}

function startAutoplay() {
  clearInterval(autoplay);
  if (motionOK) autoplay = setInterval(() => goToSlide(slide + 1), 7000);
}

heroDots.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  goToSlide(Number(b.dataset.slide));
  startAutoplay();
});
hero.addEventListener('mouseenter', () => clearInterval(autoplay));
hero.addEventListener('mouseleave', startAutoplay);

paintSlide(0);
startAutoplay();

/* ---------- Offer pop-up ---------- */
const offer = $('#offer');

function openOffer() {
  if (offer.open) return;
  offer.showModal();
  if (!motionOK) return;
  gsap.fromTo(offer, { y: 40, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)' });
  gsap.fromTo('.offer-burst', { scale: 0, rotation: -40 }, { scale: 1, rotation: -10, duration: 0.7, ease: 'elastic.out(1, 0.5)', delay: 0.2 });
  gsap.from('.offer-body > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06, delay: 0.15, ease: 'power2.out' });
}

function closeOffer() {
  sessionStorage.setItem('offerSeen', '1');
  if (!motionOK) return offer.close();
  gsap.to(offer, { y: 20, scale: 0.96, autoAlpha: 0, duration: 0.22, ease: 'power2.in', onComplete: () => offer.close() });
}

$('#openOffer').addEventListener('click', openOffer);
$('#offerClose').addEventListener('click', closeOffer);
$('#offerSkip').addEventListener('click', closeOffer);
offer.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeOffer();
});
// Click on the dimmed backdrop closes the pop-up
offer.addEventListener('click', (e) => {
  if (e.target === offer) closeOffer();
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

// Show once per visit, shortly after the page settles
if (!sessionStorage.getItem('offerSeen')) setTimeout(openOffer, 3500);

/* ---------- Page animations ---------- */
if (motionOK) {
  gsap
    .timeline({ defaults: { ease: 'power3.out', duration: 0.7 } })
    .from('.topbar', { yPercent: -100, duration: 0.45 })
    .from('.header-inner > *', { y: -16, autoAlpha: 0, stagger: 0.08 }, '-=0.15')
    .from('.catbar', { autoAlpha: 0, duration: 0.4 }, '-=0.4')
    .from('#heroEyebrow', { x: -20, autoAlpha: 0 }, '-=0.3')
    .from('.hero-title .clip > span', { yPercent: 115, stagger: 0.12, duration: 0.85 }, '-=0.5')
    .from(['#heroText', '.hero-cta'], { y: 20, autoAlpha: 0, stagger: 0.1 }, '-=0.5')
    .from('#heroPhoto', { scale: 0.86, autoAlpha: 0, duration: 1 }, 0.5)
    .fromTo('#heroBadge', { scale: 0, rotation: -40, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1, 0.55)' }, 1.1)
    .from('.confetti', { scale: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(3)' }, 1);

  // Ambient motion
  gsap.to('.confetti', {
    y: (i) => (i % 2 ? 16 : -16),
    rotation: (i) => (i % 2 ? 25 : -25),
    duration: 2.6,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
    stagger: 0.3,
  });
  gsap.to('.hero-badge', { y: -8, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.offer-fab', { scale: 1.06, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // Scroll reveals
  gsap.from('.promo', {
    y: 50,
    autoAlpha: 0,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.1,
    scrollTrigger: { trigger: '.promos', start: 'top 85%' },
  });
  gsap.from('.promo-tag', {
    scale: 0,
    duration: 0.5,
    ease: 'back.out(3)',
    stagger: 0.1,
    scrollTrigger: { trigger: '.promos', start: 'top 80%' },
  });
  gsap.from(['.section-title', '.tabs'], {
    y: 30,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.1,
    scrollTrigger: { trigger: '.trending', start: 'top 82%' },
  });
  ScrollTrigger.create({
    trigger: '#products',
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.from('#products .product', { y: 50, autoAlpha: 0, duration: 0.65, ease: 'power3.out', stagger: 0.09 });
      gsap.from('#products .badge', { scale: 0, rotation: -20, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.09, delay: 0.35 });
    },
  });
  gsap.from('.feature', {
    y: 30,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.1,
    scrollTrigger: { trigger: '.features', start: 'top 88%' },
  });
  gsap.from('.feature-ico', {
    scale: 0,
    duration: 0.6,
    ease: 'back.out(2.5)',
    stagger: 0.1,
    scrollTrigger: { trigger: '.features', start: 'top 88%' },
  });
  gsap
    .timeline({ scrollTrigger: { trigger: '.banner', start: 'top 72%' }, defaults: { ease: 'power3.out' } })
    .from('.banner-copy > *', { x: -40, autoAlpha: 0, duration: 0.7, stagger: 0.1 })
    .from('#bannerPhoto', { scale: 0.88, autoAlpha: 0, duration: 0.9 }, 0.1)
    .fromTo('.banner-badge', { scale: 0, rotation: 30, autoAlpha: 0 }, { scale: 1, rotation: 8, autoAlpha: 1, duration: 0.7, ease: 'elastic.out(1, 0.55)' }, 0.5);
  gsap.from('.brands > *', {
    y: 20,
    autoAlpha: 0,
    duration: 0.5,
    stagger: 0.07,
    scrollTrigger: { trigger: '.brands', start: 'top 92%' },
  });

  // Hero photo drifts slightly as the page scrolls
  gsap.to('#heroPhoto', {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}
