(function () {
  'use strict';

  var nav = document.getElementById('site-nav');
  var menuToggle = document.getElementById('menu-toggle');
  var searchToggle = document.getElementById('search-toggle');
  var searchBar = document.getElementById('search-bar');
  var isMobile = function () { return window.matchMedia('(max-width: 960px)').matches; };

  /* Dropdowns */
  var menuItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item.has-menu'));
  function setOpen(item, open) {
    item.classList.toggle('open', open);
    item.querySelector('.nav-link').setAttribute('aria-expanded', String(open));
  }
  function closeAll(except) { menuItems.forEach(function (i) { if (i !== except) setOpen(i, false); }); }

  menuItems.forEach(function (item) {
    var btn = item.querySelector('.nav-link');
    btn.addEventListener('click', function () {
      var open = !item.classList.contains('open');
      closeAll(item);
      setOpen(item, open);
    });
    item.addEventListener('mouseenter', function () {
      if (!isMobile()) { closeAll(item); }
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });
    item.querySelectorAll('.dropdown a').forEach(function (a) {
      a.addEventListener('click', function () { closeAll(); closeMobile(); });
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-item.has-menu')) closeAll();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openItem = menuItems.filter(function (i) { return i.classList.contains('open'); })[0];
    closeAll();
    if (openItem) openItem.querySelector('.nav-link').focus();
    closeMobile();
    closeSearch();
  });

  /* Mobile menu */
  function closeMobile() {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  menuToggle.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a.nav-link').forEach(function (a) { a.addEventListener('click', closeMobile); });
  window.addEventListener('resize', function () { if (!isMobile()) closeMobile(); });

  /* Search */
  function closeSearch() {
    searchBar.hidden = true;
    searchToggle.setAttribute('aria-expanded', 'false');
  }
  searchToggle.addEventListener('click', function () {
    var open = searchBar.hidden;
    searchBar.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('q').focus();
  });

  /* Price (edit data-price / data-mrp in index.html) */
  var priceEl = document.getElementById('price');
  var unit = Number(priceEl.dataset.price);
  var mrp = Number(priceEl.dataset.mrp);
  var fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  document.getElementById('price-now').textContent = fmt.format(unit);
  document.getElementById('price-was').textContent = fmt.format(mrp);
  var off = Math.round((1 - unit / mrp) * 100);
  document.getElementById('pack-price').textContent = fmt.format(unit);
  var offEl = document.getElementById('price-off');
  offEl.textContent = off + '% OFF';
  offEl.hidden = !(off > 0);

  /* Quantity + cart (demo: count persists in this browser only) */
  var qtyEl = document.getElementById('qty');
  var qty = 1;
  var MAX = 10;
  var plus = document.getElementById('qty-plus');
  var minus = document.getElementById('qty-minus');
  function renderQty() {
    qtyEl.textContent = qty;
    minus.disabled = qty <= 1;
    plus.disabled = qty >= MAX;
  }
  minus.addEventListener('click', function () { if (qty > 1) { qty--; renderQty(); } });
  plus.addEventListener('click', function () { if (qty < MAX) { qty++; renderQty(); } });
  renderQty();

  var bag = document.getElementById('bag');
  var badge = document.getElementById('bag-count');
  var status = document.getElementById('cart-status');
  var cart = 0;
  try { cart = Number(localStorage.getItem('aab-cart')) || 0; } catch (e) {}
  function renderCart() {
    badge.dataset.count = cart;
    badge.textContent = cart;
    bag.setAttribute('aria-label', 'Shopping bag, ' + cart + (cart === 1 ? ' item' : ' items'));
  }
  renderCart();
  function addToCart() {
    cart += qty;
    try { localStorage.setItem('aab-cart', cart); } catch (e) {}
    renderCart();
    status.textContent = qty + ' × Aab-e-Hayat Juice 500 ML added — ' + fmt.format(unit * qty) + '.';
    qty = 1; renderQty();
  }
  document.getElementById('add-cart').addEventListener('click', addToCart);
  document.getElementById('buy-now').addEventListener('click', function () {
    addToCart();
    status.textContent += ' Checkout is not connected in this demo.';
  });

  /* Announcement carousel */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.ann-track p'));
  var cur = 0, timer = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    slides[cur].classList.remove('is-active');
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('is-active');
  }
  function play() { if (!reduce) { clearInterval(timer); timer = setInterval(function () { show(cur + 1); }, 4500); } }
  document.getElementById('ann-prev').addEventListener('click', function () { show(cur - 1); play(); });
  document.getElementById('ann-next').addEventListener('click', function () { show(cur + 1); play(); });
  play();

  /* Scroll reveal (content is visible by default; only enhances when JS runs) */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, idx) {
        if (en.isIntersecting) {
          en.target.style.transitionDelay = (idx % 5) * 70 + 'ms';
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
