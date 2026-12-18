(function () {
  var C = window.ALLMINE || {};
  // Polar charges £ in the UK, € in euro countries and $ everywhere else, based on where the
  // visitor's connection is. Show a quick guess from the time zone, then Cloudflare's country check.
  var UK = /^(GB|GG|JE|IM)$/;
  var EURO = /^(AT|BE|BG|HR|CY|EE|FI|FR|DE|GR|IE|IT|LV|LT|LU|MT|NL|PT|SK|SI|ES|AD|MC|SM|VA|ME|XK)$/;
  function showPrice(region) {
    var price = { uk: C.priceUK, euro: C.priceEuro }[region] || C.priceWorld || C.priceUK || '';
    document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = price; });
  }
  var guess = 'world';
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/.test(tz)) guess = 'uk';
    else if (/^Europe\/(Vienna|Brussels|Sofia|Zagreb|Nicosia|Tallinn|Helsinki|Paris|Berlin|Athens|Dublin|Rome|Riga|Vilnius|Luxembourg|Malta|Amsterdam|Lisbon|Bratislava|Ljubljana|Madrid|Andorra|Monaco|San_Marino|Vatican|Podgorica)$|^Atlantic\/(Canary|Madeira|Azores)$/.test(tz)) guess = 'euro';
  } catch (e) {}
  showPrice(guess);
  if (window.fetch) {
    fetch('https://www.cloudflare.com/cdn-cgi/trace', { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var m = /^loc=([A-Z]{2})$/m.exec(t);
        if (m) showPrice(UK.test(m[1]) ? 'uk' : EURO.test(m[1]) ? 'euro' : 'world');
      })
      .catch(function () {});
  }
  document.querySelectorAll('[data-price-note]').forEach(function (el) {
    var parts = [];
    if (C.priceUK) parts.push(C.priceUK + ' in the UK');
    if (C.priceEuro) parts.push(C.priceEuro + ' in euro countries');
    el.textContent = parts.length && C.priceWorld
      ? parts.join(', ') + ', ' + C.priceWorld + ' everywhere else. The checkout shows your price.' : '';
  });

  document.querySelectorAll('[data-buy]').forEach(function (el) {
    if (C.checkoutUrl) {
      // Opens Polar's hosted checkout page
      if (!el.closest('.nav') && !el.closest('.hero')) el.href = C.checkoutUrl;
    } else if (!el.closest('.nav') && !el.closest('.hero')) {
      el.textContent = 'Coming soon';
      el.classList.add('disabled');
      el.removeAttribute('href');
    }
  });

  document.querySelectorAll('[data-download]').forEach(function (el) { el.href = C.downloadUrl || '#'; });
  // "Support" buttons open the contact page; links that show the address open an email
  document.querySelectorAll('[data-support]').forEach(function (el) {
    if (el.hasAttribute('data-label') && C.supportEmail) {
      el.href = 'mailto:' + C.supportEmail;
      el.textContent = C.supportEmail;
    } else {
      el.href = C.supportUrl || '#';
    }
  });
  document.querySelectorAll('[data-support-email]').forEach(function (el) {
    el.href = 'mailto:' + (C.supportEmail || '');
    el.textContent = C.supportEmail || '';
  });

  // Fade sections in as they scroll into view
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.card, .steps li, .price-card, details').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });
  }
})();
