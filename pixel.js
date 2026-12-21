(function () {
  var C = window.DEMO_CONFIG;
  if (!C.CUSTOM_EVENT_NAME) C.CUSTOM_EVENT_NAME = 'Contact Us Form Submission'; // fallback if config.js is old
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  var PIXEL_JS_VERSION = 'v4-pageload-custom';
  fbq('init', C.PIXEL_ID);
  fbq('track', 'PageView');
  var logEl;
  function log(msg) {
    if (!logEl) logEl = document.getElementById('event-log');
    var line = new Date().toLocaleTimeString() + '  ' + msg;
    console.log('[DEMO PIXEL]', line);
    if (logEl) { var li = document.createElement('li'); li.textContent = line; logEl.appendChild(li); }
  }
  function uid(name) { return name.replace(/\s+/g, '_') + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8); }
  // items: [{p: product, qty: n}]
  function payload(items) {
    var value = 0, n = 0;
    var contents = items.map(function (it) {
      var price = it.p.sale || it.p.price; value += price * it.qty; n += it.qty;
      return { id: it.p.id, quantity: it.qty, item_price: price };
    });
    return {
      content_ids: items.map(function (it) { return it.p.id; }),
      content_type: 'product',
      contents: contents,
      content_name: items.map(function (it) { return it.p.title; }).join(' | '),
      content_category: items[0].p.category,
      num_items: n,
      value: Math.round(value * 100) / 100,
      currency: C.CURRENCY
    };
  }
  function describe(data) {
    return (data && data.content_ids ? data.content_ids.join(',') : '') +
      (data && data.value != null ? '  value=' + data.value + ' ' + data.currency : '');
  }
  // Standard events -> fbq('track')
  function track(name, data) {
    var eid = uid(name);
    fbq('track', name, data || {}, { eventID: eid });
    log(name + '  ' + describe(data) + '  eventID=' + eid);
  }
  // Custom pixel events -> fbq('trackCustom') (NOT a custom conversion)
  function trackCustom(name, data) {
    name = name || C.CUSTOM_EVENT_NAME;
    if (name.length > 50) { log('[custom] ERROR: event name exceeds 50 chars: ' + name); return; }
    var eid = uid(name);
    fbq('trackCustom', name, data || {}, { eventID: eid });
    log('[custom] ' + name + '  ' + describe(data) + '  eventID=' + eid);
  }
  window.DemoPixel = { track: track, trackCustom: trackCustom, payload: payload, log: log };
  // ---- Fire the custom event on EVERY page load (all pages include pixel.js) ----
  function pageLoadCustomEvent() {
    log('pixel.js ' + PIXEL_JS_VERSION + ' loaded');
    var data = { page: document.body ? document.body.getAttribute('data-page') : '', page_path: location.pathname };
    // On the product page, attach the viewed product so product-level breakdowns can also be checked
    var id = new URLSearchParams(location.search).get('id');
    var prod = id && window.PRODUCTS ? window.PRODUCTS.filter(function (x) { return x.id === id; })[0] : null;
    if (prod) { var pl = payload([{ p: prod, qty: 1 }]); for (var k in pl) data[k] = pl[k]; }
    trackCustom(C.CUSTOM_EVENT_NAME, data);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pageLoadCustomEvent);
  else pageLoadCustomEvent();
})();
