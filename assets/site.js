(function () {
  'use strict';

  var CATALOG = {
    1: { name: "Fresh Tomatoes (per kg)", price: 39, stock: 10, img: "01-tomatoes" },
    2: { name: "Organic Eggplant (per kg)", price: 55, stock: 7, img: "02-eggplant" },
    3: { name: "Seasonal Mangoes (per kg)", price: 79, stock: 12, img: "03-mangoes" },
    4: { name: "Premium Rice (5kg bag)", price: 250, stock: 5, img: "04-rice" },
    5: { name: "Chicken Drumsticks (per kg)", price: 149.99, stock: 8, img: "05-chicken" },
    6: { name: "Fresh Milk (1L)", price: 72, stock: 10, img: "06-milk" },
    7: { name: "Cheddar Cheese (200g)", price: 85, stock: 6, img: "07-cheese" },
    8: { name: "Canned Sardines (per can)", price: 22, stock: 9, img: "08-sardines" },
    9: { name: "Pasta Spaghetti (500g)", price: 49, stock: 12, img: "09-spaghetti" },
    10: { name: "Laundry Detergent (1kg)", price: 78, stock: 5, img: "10-detergent" }
  };
  var CART_KEY = 'checkoutCart';
  var ORDER_EMAIL = 'contact@wynellefresh.store';

  function $(id) { return document.getElementById(id); }
  function num(n) {
    var c = Math.round(n * 100);
    return c % 100 === 0 ? (c / 100).toLocaleString('en-PH') : (c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function peso(n) { return '₱' + num(n); }
  function priceHTML(n) { return '<span class="cur">₱</span>' + num(n); }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }

  function readCart() {
    try {
      var items = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(items)) return [];
      return items.filter(function (i) { return CATALOG[i.id] && i.qty > 0; }).map(function (i) {
        return { id: i.id, qty: Math.min(Math.floor(i.qty), CATALOG[i.id].stock) };
      });
    } catch (e) { return []; }
  }
  var cart = readCart();
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* works for this page view */ }
  }
  function line(id) { return cart.filter(function (i) { return i.id === id; })[0]; }
  function cartQty() { return cart.reduce(function (t, i) { return t + i.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (t, i) { return t + i.qty * CATALOG[i.id].price; }, 0); }

  function setQty(id, qty) {
    var item = line(id);
    qty = Math.min(qty, CATALOG[id].stock);
    if (qty <= 0) cart = cart.filter(function (i) { return i.id !== id; });
    else if (item) item.qty = qty;
    else cart.push({ id: id, qty: qty });
    saveCart();
    render();
  }

  /* Menu */
  var navList = $('nav-list');
  var navToggle = $('nav-toggle');
  function closeNav() {
    if (!navList || !navList.classList.contains('open')) return;
    navList.classList.remove('open');
    document.body.style.overflow = '';
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.focus();
  }
  if (navList && navToggle) {
    navToggle.addEventListener('click', function () {
      navList.classList.add('open');
      document.body.style.overflow = 'hidden';
      navToggle.setAttribute('aria-expanded', 'true');
      $('nav-close').focus();
    });
    $('nav-close').addEventListener('click', closeNav);
    navList.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
  }

  /* Cart */
  var sidebar = $('cart-sidebar');
  var overlay = $('cart-overlay');
  var cartBtn = $('cart-btn');
  function openCart() {
    sidebar.classList.add('open');
    overlay.classList.add('active');
    sidebar.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    $('cart-close-btn').focus();
  }
  function closeCart() {
    if (!sidebar.classList.contains('open')) return;
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
    sidebar.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    cartBtn.focus();
  }
  function renderCart() {
    document.querySelectorAll('.cart-count').forEach(function (el) { el.textContent = cartQty(); });
    if (!sidebar) return;
    var box = $('cart-items');
    box.innerHTML = '';
    $('cart-foot').hidden = !cart.length;
    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty"><p>Your cart is empty.</p><a class="btn" href="#shop" id="cart-empty-shop">See the products</a></div>';
      $('cart-empty-shop').addEventListener('click', closeCart);
      return;
    }
    cart.forEach(function (item) {
      var p = CATALOG[item.id];
      var row = document.createElement('div');
      row.className = 'cart-item';
      row.dataset.id = item.id;
      row.innerHTML =
        '<img src="image/site/products/' + p.img + '-thumb.webp" alt="" width="72" height="72">' +
        '<div><h3>' + p.name + '</h3>' +
        '<div class="cart-item-row"><span class="qty">' +
        '<button type="button" data-a="dec" aria-label="Remove one ' + p.name + '">' + icon('minus') + '</button>' +
        '<output aria-label="Quantity">' + item.qty + '</output>' +
        '<button type="button" data-a="inc" aria-label="Add one more ' + p.name + '"' + (item.qty >= p.stock ? ' disabled' : '') + '>' + icon('plus') + '</button>' +
        '</span><span class="cart-item-sub">' + peso(p.price * item.qty) + '</span></div>' +
        '<button type="button" class="cart-remove" data-a="rm">Remove</button></div>';
      row.querySelector('[data-a=dec]').addEventListener('click', function () { setQty(item.id, item.qty - 1); focusLine(item.id, 'dec'); });
      row.querySelector('[data-a=inc]').addEventListener('click', function () { setQty(item.id, item.qty + 1); focusLine(item.id, 'inc'); });
      row.querySelector('[data-a=rm]').addEventListener('click', function () { setQty(item.id, 0); $('cart-close-btn').focus(); });
      box.appendChild(row);
    });
    $('cart-total').innerHTML = priceHTML(cartTotal());
  }
  function focusLine(id, action) {
    var row = document.querySelector('.cart-item[data-id="' + id + '"]');
    var btn = row && row.querySelector('[data-a=' + action + ']');
    if (btn && !btn.disabled) btn.focus(); else $('cart-close-btn').focus();
  }
  if (sidebar) {
    sidebar.setAttribute('aria-hidden', 'true');
    cartBtn.addEventListener('click', openCart);
    $('cart-close-btn').addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);
    sidebar.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = sidebar.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    $('checkout-btn').addEventListener('click', function () {
      saveCart();
      window.location.href = 'order-summary.html';
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (sidebar) closeCart();
    closeNav();
  });

  /* Plates */
  function renderPlates() {
    document.querySelectorAll('.product-card').forEach(function (card) {
      var id = Number(card.dataset.id);
      var item = line(id);
      card.classList.toggle('in-cart', !!item);
      card.querySelector('.product-add').hidden = !!item;
      var stepper = card.querySelector('.stepper');
      stepper.hidden = !item;
      if (item) {
        stepper.querySelector('output').textContent = item.qty;
        stepper.querySelector('[data-a=inc]').disabled = item.qty >= CATALOG[id].stock;
      }
    });
  }
  function note(id) {
    if (cartBtn) { cartBtn.classList.remove('pop'); void cartBtn.offsetWidth; cartBtn.classList.add('pop'); }
    var live = $('cart-live');
    if (live) live.textContent = CATALOG[id].name + ' updated. ' + cartQty() + ' items in your cart.';
  }
  document.querySelectorAll('.product-card').forEach(function (card) {
    var id = Number(card.dataset.id);
    var add = card.querySelector('.product-add');
    var stepper = card.querySelector('.stepper');
    add.addEventListener('click', function () {
      setQty(id, 1); note(id);
      stepper.querySelector('[data-a=inc]').focus();
    });
    stepper.querySelector('[data-a=inc]').addEventListener('click', function () {
      setQty(id, line(id).qty + 1); note(id);
    });
    stepper.querySelector('[data-a=dec]').addEventListener('click', function () {
      setQty(id, line(id).qty - 1); note(id);
      if (line(id)) stepper.querySelector('[data-a=dec]').focus(); else add.focus();
    });
  });

  /* Order page */
  function renderOrder() {
    var body = $('summary-cart-body');
    if (!body || !$('order-sent').hidden) return;
    if (!cart.length) {
      $('order-layout').hidden = true;
      $('order-empty').hidden = false;
      return;
    }
    body.innerHTML = '';
    cart.forEach(function (item) {
      var p = CATALOG[item.id];
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + p.name + '<small>' + item.qty + ' × ' + peso(p.price) + '</small></td><td>' + peso(p.price * item.qty) + '</td>';
      body.appendChild(tr);
    });
    $('summary-cart-total').innerHTML = priceHTML(cartTotal());
  }
  var MESSAGES = {
    'customer-name': 'Please enter your full name.',
    'customer-contact': 'Enter a mobile number like 09171234567 or +639171234567.',
    'customer-address': 'Please enter your delivery address.',
    'customer-payment': 'Please choose how you would like to pay.'
  };
  function checkField(id) {
    var el = $(id);
    var ok = el.value.trim() !== '' && el.checkValidity();
    $(id + '-error').textContent = ok ? '' : MESSAGES[id];
    if (ok) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true');
    return ok;
  }
  function orderText() {
    var lines = ['New order from wynellefresh.store', ''];
    cart.forEach(function (i) {
      var p = CATALOG[i.id];
      lines.push(i.qty + ' x ' + p.name + ' - PHP ' + num(p.price * i.qty));
    });
    lines.push('', 'Total: PHP ' + num(cartTotal()), '');
    lines.push('Name: ' + $('customer-name').value.trim(), 'Mobile: ' + $('customer-contact').value.trim());
    var email = $('customer-email').value.trim();
    if (email) lines.push('Email: ' + email);
    lines.push('Address: ' + $('customer-address').value.trim(), 'Payment: ' + $('customer-payment').value);
    var notes = $('customer-notes').value.trim();
    if (notes) lines.push('Notes: ' + notes);
    return lines.join('\n');
  }
  var form = $('checkout-form');
  if (form) {
    form.noValidate = true;
    Object.keys(MESSAGES).forEach(function (id) {
      function recheck() { if ($(id).hasAttribute('aria-invalid')) checkField(id); }
      $(id).addEventListener('input', recheck);
      $(id).addEventListener('change', recheck);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(MESSAGES).forEach(function (id) {
        if (!checkField(id) && !firstBad) firstBad = $(id);
      });
      if (firstBad) { firstBad.focus(); return; }
      var text = orderText();
      var href = 'mailto:' + ORDER_EMAIL + '?subject=' + encodeURIComponent('New order: ' + $('customer-name').value.trim()) + '&body=' + encodeURIComponent(text);
      $('sent-email').href = href;
      $('sent-text').textContent = text;
      $('order-layout').hidden = true;
      $('order-intro').hidden = true;
      $('order-sent').hidden = false;
      $('order-sent-title').focus();
      window.scrollTo(0, 0);
      window.location.href = href;
    });
    $('sent-copy-btn').addEventListener('click', function () {
      var btn = this;
      var text = $('sent-text').textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied'; }, function () { btn.textContent = 'Select the text below to copy'; });
      } else { btn.textContent = 'Select the text below to copy'; }
    });
  }

  /* The scale: the needle follows the cart total, and the mark at 1,000 is free delivery */
  var DIAL_MAX = 1500, FREE_AT = 1000;
  function updateDial() {
    var total = cartTotal();
    var angle = Math.min(total / DIAL_MAX, 1) * 180 - 90;
    document.querySelectorAll('.dial-needle').forEach(function (n) { n.style.transform = 'rotate(' + angle + 'deg)'; });
    document.querySelectorAll('.scale-total').forEach(function (n) { n.textContent = '\u20b1' + num(total); });
    var msg = total > FREE_AT ? 'Free delivery within Lipa City.' : total === 0 ? 'Free delivery for orders over \u20b11,000.' : 'Over \u20b11,000 gets free delivery. You have \u20b1' + num(total) + ' so far.';
    document.querySelectorAll('.dial-msg').forEach(function (n) { n.textContent = msg; });
    document.querySelectorAll('.dial').forEach(function (n) { n.setAttribute('aria-label', 'Cart total on a scale dial: ' + num(total) + ' pesos'); });
  }

  function render() {
    updateDial();
    renderCart();
    renderPlates();
    renderOrder();
  }
  document.querySelectorAll('.footer-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  render();
})();
