(function () {
  var C = window.DEMO_CONFIG;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', C.PIXEL_ID);
  fbq('track', 'PageView');

  var logEl;
  function log(msg) {
    if (!logEl) logEl = document.getElementById('event-log');
    var line = new Date().toLocaleTimeString() + '  ' + msg;
    console.log('[DEMO PIXEL]', line);
    if (logEl) { var li = document.createElement('li'); li.textContent = line; logEl.appendChild(li); }
  }
  function uid(name) { return name + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8); }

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
  function track(name, data) {
    var eid = uid(name);
    fbq('track', name, data || {}, { eventID: eid });
    log(name + '  ' + (data && data.content_ids ? data.content_ids.join(',') : '') +
        (data && data.value != null ? '  value=' + data.value + ' ' + data.currency : '') + '  eventID=' + eid);
  }
  window.DemoPixel = { track: track, payload: payload, log: log };
})();
