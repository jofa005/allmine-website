(function () {
  var C = window.ALLMINE || {};
  // Polar charges £ in the UK and $ everywhere else, so show the visitor the price they'll pay.
  var uk = false;
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    uk = /^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/.test(tz) ||
         /-GB$/i.test(navigator.language || '');
  } catch (e) {}
  var price = (uk ? C.priceUK : C.priceWorld) || C.priceUK || C.priceWorld || '';
  document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = price; });
  document.querySelectorAll('[data-price-note]').forEach(function (el) {
    el.textContent = C.priceUK && C.priceWorld
      ? C.priceUK + ' in the UK, ' + C.priceWorld + ' everywhere else. The checkout shows your price.' : '';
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
