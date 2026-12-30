/* Chronics theme behaviour: cart, wishlist, hero slider, tabs, offer pop-up,
   countdown, product options and GSAP animations. */
(function () {
  'use strict';

  var theme = window.theme || { routes: { cart: '/cart', cartAdd: '/cart/add', root: '/' } };
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // No animation for reduced-motion visitors, or inside the theme editor where
  // sections are re-rendered while the merchant edits them.
  var motionOK = !!gsap && !reduced && !theme.designMode;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };

  /* ---------- Phone and tablet menu, filter toggle ---------- */
  var menuToggle = $('[data-menu-toggle]');
  var header = $('.header');
  if (menuToggle && header) {
    var setMenu = function (open) {
      header.classList.toggle('nav-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    };
    menuToggle.addEventListener('click', function () { setMenu(!header.classList.contains('nav-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }
  var filterToggle = $('[data-filter-toggle]');
  if (filterToggle) {
    filterToggle.addEventListener('click', function () {
      var open = $('#filters').classList.toggle('open');
      filterToggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- Cart ---------- */
  function paintCartCount(count, bump) {
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.hidden = count === 0;
    });
    if (bump && motionOK) gsap.fromTo('.cart-btn', { scale: 1.35 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  }

  function refreshCartCount(bump) {
    return fetch(theme.routes.cart + '.js', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (cart) { paintCartCount(cart.item_count, bump); });
  }

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-ajax-cart]');
    if (!form) return;
    e.preventDefault();

    var button = form.querySelector('[type="submit"]');
    var label = form.querySelector('[data-add-label]') || button;
    var original = label.textContent;
    var note = form.querySelector('[data-added-note]');
    var error = form.querySelector('[data-cart-error]');
    if (note) note.hidden = true;
    if (error) error.hidden = true;
    button.disabled = true;

    fetch(theme.routes.cartAdd + '.js', {
      method: 'POST',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: new FormData(form)
    })
      .then(function (r) {
        return r.json().then(function (data) {
          if (!r.ok) throw new Error(data.description || data.message || 'This item could not be added.');
          return data;
        });
      })
      .then(function () {
        label.textContent = 'Added ✓';
        if (note) note.hidden = false;
        setTimeout(function () { label.textContent = original; }, 1600);
        return refreshCartCount(true);
      })
      .catch(function (err) {
        if (error) {
          error.textContent = err.message;
          error.hidden = false;
        } else {
          label.textContent = 'Unavailable';
          setTimeout(function () { label.textContent = original; }, 1600);
        }
      })
      .then(function () { button.disabled = false; });
  });

  /* Quantity steppers (product page and cart) */
  document.addEventListener('click', function (e) {
    var step = e.target.closest('[data-qty-step]');
    if (!step) return;
    var input = step.parentElement.querySelector('.qty-input');
    var min = Number(input.min || 0);
    input.value = Math.max(min, Number(input.value || 0) + Number(step.dataset.qtyStep));
    // In the cart, submitting the form saves the new quantities
    if (input.hasAttribute('data-cart-qty')) {
      var form = input.closest('form');
      var update = document.createElement('input');
      update.type = 'hidden';
      update.name = 'update';
      update.value = '1';
      form.appendChild(update);
      form.submit();
    }
  });

  $$('[data-cart-qty]').forEach(function (input) {
    input.addEventListener('change', function () {
      var form = input.closest('form');
      var update = document.createElement('input');
      update.type = 'hidden';
      update.name = 'update';
      update.value = '1';
      form.appendChild(update);
      form.submit();
    });
  });

  /* Discount code: Shopify applies a code through this URL and returns to the cart */
  var codeApply = $('[data-code-apply]');
  if (codeApply) {
    var applyCode = function () {
      var code = $('[data-code-input]').value.trim();
      if (!code) return $('[data-code-input]').focus();
      window.location.href = theme.routes.root + 'discount/' + encodeURIComponent(code) + '?redirect=' + encodeURIComponent(theme.routes.cart);
    };
    codeApply.addEventListener('click', applyCode);
    $('[data-code-input]').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyCode();
      }
    });
  }

  /* ---------- Wishlist (saved in this browser) ---------- */
  var WISH_KEY = 'chronics-wishlist';
  function wished() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (err) { return []; }
  }
  function paintWishes(root) {
    var ids = wished();
    $$('[data-wish]', root).forEach(function (b) {
      b.setAttribute('aria-pressed', String(ids.indexOf(b.dataset.wish) !== -1));
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wish]');
    if (!b) return;
    var ids = wished();
    var at = ids.indexOf(b.dataset.wish);
    if (at === -1) ids.push(b.dataset.wish); else ids.splice(at, 1);
    try { localStorage.setItem(WISH_KEY, JSON.stringify(ids)); } catch (err) { /* private mode */ }
    b.setAttribute('aria-pressed', String(at === -1));
    if (at === -1 && motionOK) gsap.fromTo(b, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  });
  paintWishes();

  /* ---------- Product reveal ---------- */
  function revealProducts(grid) {
    if (!motionOK) return;
    var cards = $$('.product', grid);
    if (!cards.length) return;
    gsap.from(cards, { y: 28, autoAlpha: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 });
    var badges = $$('[data-badge]', grid);
    if (badges.length) gsap.from(badges, { scale: 0, rotation: -20, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.06, delay: 0.25 });
  }

  /* ---------- Tabs ---------- */
  $$('.tabs').forEach(function (tabs) {
    var buttons = $$('[data-tab]', tabs);
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
          if (on && panel) revealProducts(panel);
        });
      });
    });
  });

  /* ---------- Hero slider ---------- */
  $$('[data-hero]').forEach(function (hero) {
    var slides = $$('[data-hero-slide]', hero);
    var dots = $$('[data-hero-dot]', hero);
    var current = 0;
    var timer;
    if (slides.length < 2) return;

    function show(i) {
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      dots.forEach(function (d, n) { d.classList.toggle('active', n === i); });
    }

    function go(i) {
      var next = (i + slides.length) % slides.length;
      if (next === current) return;
      var from = slides[current];
      var to = slides[next];
      current = next;
      if (!motionOK) return show(next);

      gsap.timeline()
        .to($$('[data-hero-part]', from), { y: -18, autoAlpha: 0, duration: 0.3, stagger: 0.04, ease: 'power2.in' })
        .to($$('[data-hero-photo], [data-offer-badge]', from), { scale: 0.92, autoAlpha: 0, duration: 0.3 }, 0)
        .add(function () {
          show(next);
          gsap.set($$('[data-hero-part], [data-hero-photo], [data-offer-badge]', from), { clearProps: 'all' });
        })
        .fromTo($$('[data-hero-part]', to), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out' })
        .fromTo($$('[data-hero-photo]', to), { scale: 0.92, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, '<')
        .fromTo($$('[data-offer-badge]', to), { scale: 0, rotation: -30, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.6, ease: 'back.out(2)' }, '<0.2');
    }

    function start() {
      clearInterval(timer);
      var seconds = Number(hero.dataset.autoplay || 0);
      if (seconds > 0 && motionOK) timer = setInterval(function () { go(current + 1); }, seconds * 1000);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        go(Number(dot.dataset.heroDot));
        start();
      });
    });
    hero.addEventListener('mouseenter', function () { clearInterval(timer); });
    hero.addEventListener('mouseleave', start);
    // Theme editor: show the slide being edited
    hero.addEventListener('shopify:block:select', function (e) {
      clearInterval(timer);
      current = slides.indexOf(e.target);
      show(current);
    });
    start();
  });

  /* ---------- Countdown ---------- */
  $$('[data-countdown]').forEach(function (el) {
    var units = {};
    $$('[data-unit]', el).forEach(function (u) { units[u.dataset.unit] = u; });
    var fixedEnd = el.dataset.countdown ? new Date(el.dataset.countdown.replace(' ', 'T')) : null;
    var hasEnd = fixedEnd && !isNaN(fixedEnd);
    // Without a set end date the deal runs to midnight, so days are not needed
    if (!hasEnd && units.d) units.d.parentElement.hidden = true;

    function tick() {
      var now = new Date();
      var end = hasEnd ? fixedEnd : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var left = Math.max(0, Math.floor((end - now) / 1000));
      var parts = {
        d: Math.floor(left / 86400),
        h: Math.floor((left % 86400) / 3600),
        m: Math.floor((left % 3600) / 60),
        s: left % 60
      };
      Object.keys(units).forEach(function (k) {
        units[k].textContent = String(parts[k]).padStart(2, '0');
      });
    }
    tick();
    setInterval(tick, 1000);
  });

  /* ---------- Offer pop-up ---------- */
  var offer = $('[data-offer]');
  if (offer) {
    var SEEN = 'chronics-offer-seen';
    var openOffer = function () {
      if (offer.open) return;
      offer.showModal();
      if (!motionOK) return;
      gsap.fromTo(offer, { y: 40, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)' });
      gsap.fromTo('.offer-burst', { scale: 0, rotation: -40 }, { scale: 1, rotation: -10, duration: 0.7, ease: 'elastic.out(1, 0.5)', delay: 0.2 });
      gsap.from('.offer-body > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06, delay: 0.15, ease: 'power2.out' });
    };
    var closeOffer = function () {
      try { sessionStorage.setItem(SEEN, '1'); } catch (err) { /* private mode */ }
      if (!motionOK) return offer.close();
      gsap.to(offer, { y: 20, scale: 0.96, autoAlpha: 0, duration: 0.22, ease: 'power2.in', onComplete: function () { offer.close(); } });
    };

    $$('[data-offer-open]').forEach(function (b) { b.addEventListener('click', openOffer); });
    $$('[data-offer-close]', offer).forEach(function (b) { b.addEventListener('click', closeOffer); });
    offer.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeOffer();
    });
    offer.addEventListener('click', function (e) {
      if (e.target === offer) closeOffer(); // click on the dimmed backdrop
    });

    var offerForm = $('[data-offer-form]', offer);
    offerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = offerForm.querySelector('input[type="email"]');
      var valid = email.value.trim() !== '' && email.checkValidity();
      $('[data-offer-error]', offer).hidden = valid;
      if (!valid) return email.focus();
      // Save the subscriber in the background, then show the code straight away
      fetch(offerForm.action, { method: 'POST', body: new FormData(offerForm) }).catch(function () { /* code is still shown */ });
      offerForm.hidden = true;
      var code = $('[data-offer-code]', offer);
      code.hidden = false;
      $('[data-offer-copy]', offer).focus();
      if (motionOK) gsap.from(code, { scale: 0.85, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' });
    });

    $('[data-offer-copy]', offer).addEventListener('click', function (e) {
      var text = $('[data-offer-code-text]', offer).textContent.trim();
      var button = e.currentTarget;
      var done = function (msg) { button.textContent = msg; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done('Copied ✓'); }, function () { done('Select the code to copy'); });
      else done('Select the code to copy');
    });

    var seen = false;
    try { seen = !!sessionStorage.getItem(SEEN); } catch (err) { /* private mode */ }
    if (offer.dataset.auto === 'true' && !seen && !theme.designMode) {
      setTimeout(openOffer, Number(offer.dataset.delay || 4) * 1000);
    }
    // Theme editor: open the pop-up while its section is selected
    document.addEventListener('shopify:section:select', function (e) {
      if (e.target.contains(offer)) offer.showModal();
    });
    document.addEventListener('shopify:section:deselect', function (e) {
      if (e.target.contains(offer) && offer.open) offer.close();
    });
  }

  /* ---------- Product page: options, price, gallery ---------- */
  var productRoot = $('[data-product]');
  if (productRoot) {
    var variants = [];
    try { variants = JSON.parse($('[data-product-json]', productRoot).textContent); } catch (err) { /* keep empty */ }
    var money = function (cents) {
      // Reuse the store's formatting from the price already on the page
      var sample = $('.price .now', productRoot).textContent;
      var amount = (cents / 100).toFixed(2);
      return sample.replace(/[\d.,]+/, amount);
    };

    var setMainImage = function (src) {
      var img = $('[data-gallery-main] img', productRoot);
      if (!img || !src) return;
      img.removeAttribute('srcset');
      img.src = src;
      if (motionOK) gsap.fromTo(img, { autoAlpha: 0.3 }, { autoAlpha: 1, duration: 0.4 });
    };

    $$('[data-thumb]', productRoot).forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        $$('[data-thumb]', productRoot).forEach(function (t) { t.classList.toggle('active', t === thumb); });
        setMainImage(thumb.dataset.src);
      });
    });

    productRoot.addEventListener('change', function (e) {
      if (!e.target.matches('.option-input')) return;
      var chosen = $$('.option-input:checked', productRoot)
        .sort(function (a, b) { return a.dataset.optionPosition - b.dataset.optionPosition; })
        .map(function (i) { return i.value; });
      var label = e.target.closest('fieldset').querySelector('[data-option-label]');
      if (label) label.textContent = e.target.value;

      var variant = variants.filter(function (v) {
        return chosen.every(function (value, i) { return v.options[i] === value; });
      })[0];
      var button = $('[data-add-button]', productRoot);
      var addLabel = $('[data-add-label]', productRoot);
      if (!variant) {
        button.disabled = true;
        addLabel.textContent = 'Unavailable';
        return;
      }

      $('[data-variant-id]', productRoot).value = variant.id;
      button.disabled = !variant.available;
      addLabel.textContent = variant.available ? 'Add to Cart' : 'Sold Out';

      var onSale = variant.compare_at_price > variant.price;
      var html = '<p class="price"><span class="now' + (onSale ? ' sale' : '') + '">' + money(variant.price) + '</span>' +
        (onSale ? '<s>' + money(variant.compare_at_price) + '</s>' : '') + '</p>';
      if (onSale) {
        var saved = variant.compare_at_price - variant.price;
        html += '<span class="save-pill">You save ' + money(saved) + ' (' + Math.round((saved / variant.compare_at_price) * 100) + '%)</span>';
      }
      $('[data-price]', productRoot).innerHTML = html;

      if (variant.featured_media) {
        var thumb = $('[data-thumb][data-media-id="' + variant.featured_media.id + '"]', productRoot);
        if (thumb) thumb.click();
      }
      var url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    });
  }

  /* Recommendations load after the page so they never slow it down */
  var recs = $('[data-recommendations]');
  if (recs && !$('.product', recs)) {
    fetch(recs.dataset.url)
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var incoming = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-recommendations]');
        if (!incoming || !incoming.innerHTML.trim()) return;
        recs.innerHTML = incoming.innerHTML;
        paintWishes(recs);
        revealProducts(recs);
      })
      .catch(function () { /* section simply stays empty */ });
  }

  /* ---------- Collection filters and sorting ---------- */
  var filterForm = $('[data-filter-form]');
  if (filterForm) {
    filterForm.addEventListener('change', function () { filterForm.submit(); });
  }
  var sortSelect = $('[data-sort-select]');
  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      if (filterForm) {
        $('[data-sort-field]', filterForm).value = sortSelect.value;
        filterForm.submit();
      } else {
        var url = new URL(window.location.href);
        url.searchParams.set('sort_by', sortSelect.value);
        window.location.href = url.toString();
      }
    });
  }

  /* ---------- Page animations ---------- */
  if (!motionOK) return;

  gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } })
    .from('.topbar', { yPercent: -100, duration: 0.45 })
    .from('.header-inner > *', { y: -16, autoAlpha: 0, stagger: 0.08 }, '-=0.15')
    .from('.catbar', { autoAlpha: 0, duration: 0.4 }, '-=0.4');

  var firstSlide = $('.hero-slide.is-active');
  if (firstSlide) {
    gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.7 }, delay: 0.5 })
      .from($$('.hero-eyebrow', firstSlide), { x: -20, autoAlpha: 0 })
      .from($$('.hero-title .clip > span', firstSlide), { yPercent: 115, stagger: 0.12, duration: 0.85 }, '-=0.5')
      .from($$('.hero-text, .hero-cta', firstSlide), { y: 20, autoAlpha: 0, stagger: 0.1 }, '-=0.5')
      .from($$('[data-hero-photo]', firstSlide), { scale: 0.86, autoAlpha: 0, duration: 1 }, 0)
      .fromTo($$('[data-offer-badge]', firstSlide), { scale: 0, rotation: -40, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1, 0.55)' }, 0.6)
      .from($$('.confetti', firstSlide), { scale: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(3)' }, 0.5);
  }

  if ($('.confetti')) gsap.to('.confetti', {
    y: function (i) { return i % 2 ? 16 : -16; },
    rotation: function (i) { return i % 2 ? 25 : -25; },
    duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.3
  });
  if ($('.hero-badge')) gsap.to('.hero-badge', { y: -8, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  if ($('.offer-fab')) gsap.to('.offer-fab', { scale: 1.06, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // Single elements marked data-reveal fade up as they scroll into view
  $$('[data-reveal]').forEach(function (el) {
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  // Groups marked data-reveal-group stagger their children in
  $$('[data-reveal-group]').forEach(function (group) {
    gsap.from(group.children, { y: 36, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: group, start: 'top 88%' } });
    var tags = $$('[data-badge]', group);
    if (tags.length) gsap.from(tags, { scale: 0, duration: 0.5, ease: 'back.out(3)', stagger: 0.09, delay: 0.3, scrollTrigger: { trigger: group, start: 'top 88%' } });
  });
  $$('.banner-badge').forEach(function (b) {
    gsap.fromTo(b, { scale: 0, rotation: 30, autoAlpha: 0 }, { scale: 1, rotation: 8, autoAlpha: 1, duration: 0.7, ease: 'elastic.out(1, 0.55)', scrollTrigger: { trigger: b, start: 'top 85%' } });
  });
  $$('.countdown').forEach(function (c) {
    gsap.from(c.children, { scale: 0.6, autoAlpha: 0, duration: 0.45, stagger: 0.08, ease: 'back.out(2)', scrollTrigger: { trigger: c, start: 'top 88%' } });
  });
  // Product grids animate once, when first seen
  $$('[data-product-grid]').forEach(function (grid) {
    if (grid.hidden) return;
    ScrollTrigger.create({ trigger: grid, start: 'top 88%', once: true, onEnter: function () { revealProducts(grid); } });
  });

  if ($('.pdp')) {
    gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.3 })
      .from('.gallery-main', { scale: 0.94, autoAlpha: 0, duration: 0.7 })
      .from('.pdp-info > *', { y: 20, autoAlpha: 0, duration: 0.45, stagger: 0.05 }, 0.15);
  }
  if ($('.page-hero')) gsap.from('.page-hero .container > *', { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.3 });
  $$('.line, .summary, .ship-meter').forEach(function (el, i) {
    gsap.from(el, { y: 30, autoAlpha: 0, duration: 0.5, delay: 0.45 + i * 0.08, ease: 'power2.out' });
  });

  var heroPhotos = $$('.hero [data-hero-photo]');
  if (heroPhotos.length) {
    gsap.to(heroPhotos, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
})();
