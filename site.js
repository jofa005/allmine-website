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
  // Several country lookups, tried in turn: privacy browsers and ad blockers often block one of them.
  var LOOKUPS = [
    ['https://www.cloudflare.com/cdn-cgi/trace', function (t) { var m = /^loc=([A-Z]{2})$/m.exec(t); return m && m[1]; }],
    ['https://api.country.is/', function (t) { return JSON.parse(t).country; }],
    ['https://get.geojs.io/v1/ip/country.json', function (t) { return JSON.parse(t).country; }]
  ];
  function lookup(n) {
    if (!window.fetch || n >= LOOKUPS.length) return;
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
    fetch(LOOKUPS[n][0], { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        clearTimeout(timer);
        var c = String(LOOKUPS[n][1](t) || '').toUpperCase();
        if (!/^[A-Z]{2}$/.test(c)) throw new Error('no country');
        showPrice(UK.test(c) ? 'uk' : EURO.test(c) ? 'euro' : 'world');
      })
      .catch(function () { clearTimeout(timer); lookup(n + 1); });
  }
  lookup(0);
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

  // ----- Google Analytics: nothing loads from Google Analytics until the visitor accepts -----
  var GA = C.analyticsId, KEY = 'allmine-cookies', gaOn = false;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function gtag() { window.dataLayer.push(arguments); }
  function startAnalytics() {
    window['ga-disable-' + GA] = false;
    if (gaOn) return;
    gaOn = true;
    // Only the real site is counted, not test copies
    if (!/(^|\.)allmine\.dev$/.test(location.hostname)) return;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  function stopAnalytics() {
    window['ga-disable-' + GA] = true;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ['', '; domain=' + location.hostname, '; domain=.allmine.dev'].forEach(function (d) {
        document.cookie = name + '=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT' + d;
      });
    });
  }
  function track(name) {
    if (gaOn && window.dataLayer && !window['ga-disable-' + GA]) gtag('event', name, { page: location.pathname });
  }
  function showBanner() {
    if (document.querySelector('.cookies')) return;
    var box = document.createElement('section');
    box.className = 'cookies';
    box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML = '<p>Can we use Google Analytics cookies to see how many people visit and which pages they use? ' +
      'The site works the same either way. <a href="privacy.html#website">Privacy</a></p>' +
      '<div><button type="button" class="btn sm" data-choice="no">Decline</button>' +
      '<button type="button" class="btn sm" data-choice="yes">Accept</button></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-choice]'); if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.choice); } catch (err) {}
      box.remove();
      if (b.dataset.choice === 'yes') startAnalytics(); else stopAnalytics();
    });
    document.body.appendChild(box);
  }
  if (GA) {
    if (saved() === 'yes') startAnalytics();
    else if (saved() !== 'no') showBanner();
    var nav = document.querySelector('.foot nav');
    if (nav) {
      var again = document.createElement('button');
      again.type = 'button'; again.className = 'foot-btn'; again.textContent = 'Cookies';
      again.onclick = showBanner; nav.appendChild(again);
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      if (a.hasAttribute('data-buy') && a.href === C.checkoutUrl) track('buy_click');
      else if (a.hasAttribute('data-download')) track('download_click');
    });
  }

  // "Send this to a parent": the phone's share menu, or copy the link on a PC
  document.querySelectorAll('[data-share]').forEach(function (b) {
    var url = 'https://allmine.dev/parents.html';
    var msg = 'Can I get this? It\'s a Minecraft launcher. This page explains it for parents:';
    function note(t) { var n = document.querySelector('[data-share-note]'); if (n) { n.hidden = false; n.textContent = t; } }
    b.addEventListener('click', function () {
      track('parent_share');
      if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
        navigator.share({ title: 'Allmine: information for parents', text: msg, url: url }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg + ' ' + url).then(function () { note('Copied! Paste it into a message to them.'); },
          function () { note('Send them this link: ' + url); });
      } else note('Send them this link: ' + url);
    });
  });

  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
    document.querySelectorAll('[data-phone]').forEach(function (el) { el.hidden = false; });
  }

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
