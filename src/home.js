import { gsap, ScrollTrigger, motionOK, $, $$, photo, figure, productCard, productPhoto, priceRow, badge, revealProducts, initChrome, use, products } from './common.js';
import { getProduct } from './data.js';

initChrome();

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
  { key: 'promo-caps', kicker: 'Caps', title: 'New Arrival', tone: 'pink', tag: 'New', href: 'collection.html?new=1', alt: 'Woman wearing a lilac hat' },
  { key: 'promo-sunglasses', kicker: 'Women', title: 'Sunglasses', tone: 'blue', tag: '-15%', href: 'collection.html', alt: 'Woman wearing sunglasses and a floral dress' },
  { key: 'promo-shoes', kicker: "Women's", title: 'Shoes', tone: 'peach', tag: '-20%', href: 'collection.html', alt: 'Pair of white sneakers' },
  { key: 'promo-offer', kicker: 'Best Deal', title: 'Big Offer', tone: 'yellow', tag: '-40%', href: 'collection.html?sale=1', alt: 'Woman in a yellow dress holding a handbag' },
  { key: 'promo-bags', kicker: 'Stylish', title: 'Bags', tone: 'rose', tag: 'Hot', href: 'collection.html', alt: 'Woman in a pink dress holding a red handbag' },
];

const byId = (ids) => ids.map(getProduct);
const lists = {
  best: products,
  new: byId([6, 7, 8, 9, 10, 1, 2, 3, 4, 5]),
  top: [...products].sort((a, b) => b.rating - a.rating),
};

/* ---------- Category cards, banner, deal ---------- */
$('#categories').innerHTML = promos
  .map(
    (p) => `
    <a class="promo tone-${p.tone}" href="${p.href}">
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

const deal = getProduct(7);
$('#dealPhoto').innerHTML = `${badge(deal)}${productPhoto(deal)}`;
$('#dealPrice').innerHTML = priceRow(deal);

// Counts down to midnight, then starts again for the next day
const units = Object.fromEntries($$('#countdown [data-unit]').map((el) => [el.dataset.unit, el]));
function tick() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const left = Math.max(0, Math.floor((end - now) / 1000));
  const parts = { h: Math.floor(left / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
  for (const [unit, el] of Object.entries(units)) el.textContent = String(parts[unit]).padStart(2, '0');
}
tick();
setInterval(tick, 1000);

/* ---------- Trending products: tabs + pages ---------- */
// Fill whole rows at every width: 2 columns on phones, 3 on tablets, 5 on desktop
const phone = window.matchMedia('(max-width: 720px)');
const tablet = window.matchMedia('(max-width: 1080px)');
const perPage = () => (phone.matches ? 4 : tablet.matches ? 6 : 5);
let tab = 'best';
let page = 0;
const grid = $('#products');
const pagerDots = $('#pagerDots');

function renderProducts(animate = true) {
  const list = lists[tab];
  const pages = Math.ceil(list.length / perPage());
  grid.innerHTML = list.slice(page * perPage(), (page + 1) * perPage()).map(productCard).join('');
  pagerDots.innerHTML = Array.from(
    { length: pages },
    (_, i) => `<button class="${i === page ? 'active' : ''}" data-page="${i}" aria-label="Products page ${i + 1}"></button>`,
  ).join('');
  if (animate) revealProducts('#products');
}

function setPage(next) {
  const pages = Math.ceil(lists[tab].length / perPage());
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

renderProducts(false);
[phone, tablet].forEach((mq) =>
  mq.addEventListener('change', () => {
    page = 0;
    renderProducts(false);
  }),
);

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

const heroParts = ['#heroEyebrow', '#heroLine1', '#heroLine2', '#heroText', '.hero .hero-cta'];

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

/* ---------- Page animations ---------- */
if (motionOK) {
  gsap
    .timeline({ defaults: { ease: 'power3.out', duration: 0.7 }, delay: 0.5 })
    .from('#heroEyebrow', { x: -20, autoAlpha: 0 })
    .from('.hero-title .clip > span', { yPercent: 115, stagger: 0.12, duration: 0.85 }, '-=0.5')
    .from(['#heroText', '.hero .hero-cta'], { y: 20, autoAlpha: 0, stagger: 0.1 }, '-=0.5')
    .from('#heroPhoto', { scale: 0.86, autoAlpha: 0, duration: 1 }, 0)
    .fromTo('#heroBadge', { scale: 0, rotation: -40, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1, 0.55)' }, 0.6)
    .from('.confetti', { scale: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(3)' }, 0.5);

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

  const reveal = (targets, trigger, vars = {}) =>
    gsap.from(targets, { y: 40, autoAlpha: 0, duration: 0.65, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger, start: 'top 85%' }, ...vars });

  reveal('.promo', '.promos');
  reveal('.promo-tag', '.promos', { y: 0, scale: 0, ease: 'back.out(3)', duration: 0.5 });
  reveal(['.trending .section-title', '.tabs'], '.trending');
  ScrollTrigger.create({ trigger: '#products', start: 'top 85%', once: true, onEnter: () => revealProducts('#products') });
  reveal('.feature', '.features', { y: 30 });
  reveal('.feature-ico', '.features', { y: 0, scale: 0, ease: 'back.out(2.5)' });

  gsap
    .timeline({ scrollTrigger: { trigger: '.deal', start: 'top 78%' }, defaults: { ease: 'power3.out' } })
    .from('.deal-card', { y: 50, autoAlpha: 0, duration: 0.7 })
    .from('.deal-copy > *', { x: 30, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, 0.2)
    .from('.deal .badge', { scale: 0, rotation: -25, duration: 0.6, ease: 'back.out(2.5)' }, 0.5)
    .from('.countdown > div', { scale: 0.6, autoAlpha: 0, duration: 0.45, stagger: 0.08, ease: 'back.out(2)' }, 0.45);

  gsap
    .timeline({ scrollTrigger: { trigger: '.banner', start: 'top 72%' }, defaults: { ease: 'power3.out' } })
    .from('.banner-copy > *', { x: -40, autoAlpha: 0, duration: 0.7, stagger: 0.1 })
    .from('#bannerPhoto', { scale: 0.88, autoAlpha: 0, duration: 0.9 }, 0.1)
    .fromTo('.banner-badge', { scale: 0, rotation: 30, autoAlpha: 0 }, { scale: 1, rotation: 8, autoAlpha: 1, duration: 0.7, ease: 'elastic.out(1, 0.55)' }, 0.5);
  reveal('.brands > *', '.brands', { y: 20, stagger: 0.07, duration: 0.5, scrollTrigger: { trigger: '.brands', start: 'top 92%' } });
  reveal(['.reviews .section-title', '.review'], '.reviews');

  gsap.to('#heroPhoto', {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}
