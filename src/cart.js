import { gsap, motionOK, $, productPhoto, initChrome, use, cart, money } from './common.js';
import { getProduct, OFFER_CODE, OFFER_RATE, FREE_SHIPPING_OVER, SHIPPING_FEE } from './data.js';

initChrome();

const root = $('#cartPage');
let codeError = '';

function totals(items) {
  const subtotal = items.reduce((sum, i) => sum + getProduct(i.id).price * i.qty, 0);
  const discount = cart.code() === OFFER_CODE ? subtotal * OFFER_RATE : 0;
  const after = subtotal - discount;
  const shipping = after >= FREE_SHIPPING_OVER || after === 0 ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: after + shipping, toFree: Math.max(0, FREE_SHIPPING_OVER - after) };
}

function render() {
  const items = cart.items();
  if (!items.length) {
    root.innerHTML = `
      <div class="empty">
        <span class="empty-ico">${use('i-bag')}</span>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <a class="btn btn-primary" href="collection.html">Start Shopping ${use('i-arrow', 'ico')}</a>
      </div>`;
    return;
  }

  const t = totals(items);
  const applied = cart.code() === OFFER_CODE;
  const progress = Math.min(100, ((FREE_SHIPPING_OVER - t.toFree) / FREE_SHIPPING_OVER) * 100);

  root.innerHTML = `
    <div class="cart-grid">
      <div class="cart-lines">
        <div class="ship-meter">
          <p>${t.toFree > 0 ? `Add <strong>${money(t.toFree)}</strong> more for free shipping` : `${use('i-check', 'ico')} You've unlocked <strong>free shipping</strong>`}</p>
          <div class="meter" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}"><span style="width:${progress}%"></span></div>
        </div>
        ${items
          .map((i, n) => {
            const p = getProduct(i.id);
            return `
          <article class="line">
            <a class="line-photo" href="product.html?id=${p.id}">${productPhoto(p)}</a>
            <div class="line-info">
              <h2><a href="product.html?id=${p.id}">${p.name}</a></h2>
              <p>${i.color} · Size ${i.size}</p>
              <p class="price"><span class="${p.was ? 'now sale' : 'now'}">${money(p.price)}</span>${p.was ? `<s>${money(p.was)}</s>` : ''}</p>
            </div>
            <div class="qty" role="group" aria-label="Quantity for ${p.name}">
              <button type="button" data-line="${n}" data-step="-1" aria-label="Decrease quantity">${use('i-minus')}</button>
              <output>${i.qty}</output>
              <button type="button" data-line="${n}" data-step="1" aria-label="Increase quantity">${use('i-plus')}</button>
            </div>
            <strong class="line-total">${money(p.price * i.qty)}</strong>
            <button class="line-remove" type="button" data-remove="${n}" aria-label="Remove ${p.name}">${use('i-trash')}</button>
          </article>`;
          })
          .join('')}
        <a class="continue" href="collection.html">← Continue shopping</a>
      </div>

      <aside class="summary" aria-label="Order summary">
        <h2>Order Summary</h2>
        <form class="code-form" id="codeForm">
          <label class="sr-only" for="codeInput">Discount code</label>
          <input id="codeInput" type="text" placeholder="Discount code" value="${applied ? OFFER_CODE : ''}" ${applied ? 'readonly' : ''} autocomplete="off" />
          <button class="btn btn-outline" type="submit">${applied ? 'Remove' : 'Apply'}</button>
        </form>
        ${codeError ? `<p class="code-note error" role="alert">${codeError}</p>` : ''}
        ${applied ? `<p class="code-note">${use('i-tag', 'ico')} ${OFFER_CODE} applied: 40% off</p>` : `<p class="code-note hint">Try ${OFFER_CODE} for 40% off your first order.</p>`}
        <dl>
          <div><dt>Subtotal</dt><dd>${money(t.subtotal)}</dd></div>
          ${applied ? `<div class="saving"><dt>Discount</dt><dd>-${money(t.discount)}</dd></div>` : ''}
          <div><dt>Shipping</dt><dd>${t.shipping ? money(t.shipping) : 'Free'}</dd></div>
          <div class="grand"><dt>Total</dt><dd id="grandTotal">${money(t.total)}</dd></div>
        </dl>
        <button class="btn btn-primary checkout" type="button" id="checkout">Checkout ${use('i-arrow', 'ico')}</button>
        <p class="code-note" id="checkoutNote" role="status" hidden>This is a demo store, so checkout is switched off.</p>
        <p class="secure">${use('i-shield', 'ico')} Secure checkout · 30-day returns</p>
      </aside>
    </div>`;
}

root.addEventListener('click', (e) => {
  const items = cart.items();
  const step = e.target.closest('[data-step]');
  if (step) {
    const item = items[Number(step.dataset.line)];
    item.qty = Math.min(10, item.qty + Number(step.dataset.step));
    cart.save(items.filter((i) => i.qty > 0));
    return render();
  }
  const remove = e.target.closest('[data-remove]');
  if (remove) {
    items.splice(Number(remove.dataset.remove), 1);
    cart.save(items);
    return render();
  }
  if (e.target.closest('#checkout')) $('#checkoutNote').hidden = false;
});

root.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = $('#codeInput').value.trim().toUpperCase();
  codeError = '';
  if (cart.code() === OFFER_CODE) cart.setCode('');
  else if (value === OFFER_CODE) cart.setCode(OFFER_CODE);
  else codeError = value ? `"${value}" isn't a valid code.` : 'Enter a discount code.';
  render();
  if (!codeError && motionOK) gsap.fromTo('#grandTotal', { scale: 1.3, color: '#f43f7f' }, { scale: 1, color: '#17133a', duration: 0.6, ease: 'back.out(2)' });
});

render();

if (motionOK) {
  gsap.from('.page-hero .container > *', { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.3 });
  gsap.from('.line, .ship-meter, .summary, .empty', { y: 30, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.45, ease: 'power2.out' });
}
