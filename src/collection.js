import { gsap, motionOK, $, $$, productCard, revealProducts, initChrome, money, products } from './common.js';
import { categories, discountOf } from './data.js';

initChrome();

const params = new URLSearchParams(location.search);
const state = {
  cat: categories.includes(params.get('cat')) ? params.get('cat') : '',
  max: 50,
  sale: params.has('sale'),
  isNew: params.has('new'),
  sort: 'featured',
};

const sorters = {
  featured: () => 0,
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  discount: (a, b) => discountOf(b) - discountOf(a),
};

$('#catFilters').innerHTML = ['', ...categories]
  .map((cat) => {
    const count = cat ? products.filter((p) => p.cat === cat).length : products.length;
    return `<button type="button" data-cat="${cat}">${cat || 'All'} <span>${count}</span></button>`;
  })
  .join('');

function render(animate = true) {
  const list = products
    .filter((p) => (!state.cat || p.cat === state.cat) && p.price <= state.max && (!state.sale || p.was) && (!state.isNew || p.isNew))
    .sort(sorters[state.sort]);

  $('#shopGrid').innerHTML = list.map(productCard).join('');
  $('#shopEmpty').hidden = list.length > 0;
  $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;

  const title = state.cat || (state.sale ? 'Sale' : state.isNew ? 'New Arrivals' : 'Shop All');
  $('#collectionTitle').textContent = title;
  $('#crumbCurrent').textContent = title;
  $('#collectionSub').textContent = state.sale ? 'Marked-down favourites while they last.' : 'Everyday fashion in happy colours.';
  document.title = `${title} — Chronics`;

  $$('#catFilters button').forEach((b) => b.classList.toggle('active', b.dataset.cat === state.cat));
  $('#priceValue').textContent = money(state.max).replace('.00', '');
  $('#priceRange').value = state.max;
  $('#saleOnly').checked = state.sale;
  $('#newOnly').checked = state.isNew;
  if (animate) revealProducts('#shopGrid');
}

$('#catFilters').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.cat = b.dataset.cat;
  render();
});
$('#priceRange').addEventListener('input', (e) => {
  state.max = Number(e.target.value);
  render(false);
});
$('#saleOnly').addEventListener('change', (e) => {
  state.sale = e.target.checked;
  render();
});
$('#newOnly').addEventListener('change', (e) => {
  state.isNew = e.target.checked;
  render();
});
$('#sortBy').addEventListener('change', (e) => {
  state.sort = e.target.value;
  render();
});
$('#clearFilters').addEventListener('click', () => {
  Object.assign(state, { cat: '', max: 50, sale: false, isNew: false });
  render();
});

$('#filterToggle').addEventListener('click', (e) => {
  const open = $('#filters').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

render();

if (motionOK) {
  gsap.from('.page-hero .container > *', { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.3 });
  gsap.from('.filter-group, #clearFilters', { x: -24, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.4 });
}
