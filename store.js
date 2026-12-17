(function () {
  var C = window.DEMO_CONFIG, P = window.PRODUCTS, DP = window.DemoPixel;
  var q = new URLSearchParams(location.search);
  function find(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function money(v) { return '\u20B9' + v.toLocaleString('en-IN'); }
  function priceHtml(p) {
    return p.sale ? '<s>' + money(p.price) + '</s> <b>' + money(p.sale) + '</b>' : '<b>' + money(p.price) + '</b>';
  }
  var page = document.body.getAttribute('data-page');
  // ---------- Home ----------
  if (page === 'home') {
    document.getElementById('grid').innerHTML = P.map(function (p) {
      return '<a class="card" href="product.html?id=' + encodeURIComponent(p.id) + '&mode=view">' +
        '<img src="' + p.image + '" alt=""><div class="t">' + p.title + '</div>' +
        '<div class="m">' + p.brand + ' · ' + p.category + ' · <code>' + p.label0 + '</code></div>' +
        '<div>' + priceHtml(p) + '</div></a>';
    }).join('');
    var s = document.getElementById('search-form');
    s.addEventListener('submit', function (e) {
      e.preventDefault();
      var term = document.getElementById('search-term').value.trim();
      var hits = P.filter(function (p) { return p.title.toLowerCase().indexOf(term.toLowerCase()) > -1; });
      DP.track('Search', { search_string: term, content_ids: hits.map(function (h) { return h.id; }),
        content_type: 'product', currency: C.CURRENCY, value: 0 });
    });
    document.getElementById('lead-btn').addEventListener('click', function () { DP.track('Lead', { currency: C.CURRENCY, value: 0 }); });
    document.getElementById('reg-btn').addEventListener('click', function () { DP.track('CompleteRegistration', { currency: C.CURRENCY, value: 0, status: true }); });
    document.getElementById('contact-btn').addEventListener('click', function () {
      DP.trackCustom(C.CUSTOM_EVENT_NAME, { form: 'contact_us', currency: C.CURRENCY, value: 0 });
    });
    return;
  }
  // ---------- Product page (ad landing) ----------
  if (page === 'product') {
    var p = find(q.get('id'));
    var box = document.getElementById('product');
    if (!p) { box.innerHTML = '<p class="err">Unknown product id: ' + (q.get('id') || '(none)') + '</p>'; return; }
    var mode = (q.get('mode') || C.DEFAULT_MODE).toLowerCase();
    var qty = Math.max(1, Math.min(10, parseInt(q.get('qty'), 10) || 1));
    // ?buy=SKU1,SKU2 -> purchase different item(s) than viewed (tests promoted vs non-promoted product set)
    var buyIds = (q.get('buy') || '').split(',').filter(Boolean);
    var buyItems = buyIds.length ? buyIds.map(find).filter(Boolean).map(function (b) { return { p: b, qty: qty }; }) : [{ p: p, qty: qty }];
    if (!buyItems.length) buyItems = [{ p: p, qty: qty }];
    box.innerHTML = '<img src="' + p.image + '" alt=""><div><h1>' + p.title + '</h1>' +
      '<p>' + p.brand + ' · ' + p.category + ' · group <code>' + p.group + '</code> · <code>' + p.label0 + '</code></p>' +
      '<p class="price">' + priceHtml(p) + '</p>' +
      '<p>Mode: <code>' + mode + '</code> · qty ' + qty + (buyIds.length ? ' · purchase items: <code>' + buyItems.map(function (b) { return b.p.id; }).join(',') + '</code>' : '') + '</p>' +
      '<div class="btns">' +
      '<button type="button" data-ev="AddToCart">Add to cart</button>' +
      '<button type="button" data-ev="InitiateCheckout">Checkout</button>' +
      '<button type="button" data-ev="AddPaymentInfo">Add payment</button>' +
      '<button type="button" data-ev="Purchase">Buy (demo)</button>' +
      '<button type="button" data-custom="1">Contact us (custom event)</button></div></div>';
    var view = DP.payload([{ p: p, qty: 1 }]);
    var cart = DP.payload([{ p: p, qty: qty }]);
    var order = DP.payload(buyItems);
    var contact = DP.payload([{ p: p, qty: 1 }]); contact.form = 'contact_us';
    var plans = {
      none: [],
      view: [['ViewContent', view]],
      atc: [['ViewContent', view], ['AddToCart', cart]],
      checkout: [['ViewContent', view], ['AddToCart', cart], ['InitiateCheckout', order], ['AddPaymentInfo', order]],
      full: [['ViewContent', view], ['AddToCart', cart], ['InitiateCheckout', order], ['AddPaymentInfo', order], ['Purchase', order]]
    };
    var plan = plans[mode] || plans.full;
    plan.forEach(function (step, i) { setTimeout(function () { DP.track(step[0], step[1]); }, i * C.STEP_DELAY_MS); });
    if (!plan.length) DP.log('mode=none: no funnel events (PageView + custom event only)');
    box.addEventListener('click', function (e) {
      if (!e.target.getAttribute) return;
      if (e.target.getAttribute('data-custom')) { DP.trackCustom(C.CUSTOM_EVENT_NAME, contact); return; }
      var ev = e.target.getAttribute('data-ev');
      if (!ev) return;
      DP.track(ev, ev === 'AddToCart' ? cart : order);
    });
  }
})();
