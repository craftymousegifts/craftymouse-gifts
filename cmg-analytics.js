(() => {
  const measurementId = 'G-M6MKEXLGR9';
  const consentKey = 'cmg_analytics_consent';
  const canMeasure = /^(www\.)?craftymousegifts\.com$/.test(location.hostname)
    && !/^\/(account|contact|success)(?:\.html)?\/?$/.test(location.pathname);
  let analyticsLoaded = false;

  function getChoice() {
    try {
      return localStorage.getItem(consentKey)
        || (localStorage.getItem('cmg_cookie_consent') === 'essential' ? 'essential' : null);
    } catch {
      return null;
    }
  }

  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function startAnalytics() {
    if (!canMeasure || analyticsLoaded) return;
    analyticsLoaded = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      send_page_view: true
    });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + measurementId);

    window.plausible = window.plausible || function () {
      (window.plausible.q = window.plausible.q || []).push(arguments);
    };
    window.plausible.init = window.plausible.init || function (options) {
      window.plausible.o = options || {};
    };
    window.plausible.init();
    loadScript('https://plausible.io/js/pa-Cxk8PXNpeptW3BnTK8Zyt.js');
  }

  function stopAnalytics() {
    window['ga-disable-' + measurementId] = true;
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=craftymousegifts.com';
    }
    if (analyticsLoaded) location.reload();
  }

  const banner = document.createElement('section');
  banner.id = 'cookie-banner';
  banner.className = 'cmg-analytics-banner';
  banner.setAttribute('aria-label', 'Cookie preferences');
  banner.innerHTML = `
    <p>We use essential storage for your basket and preferences. With your permission, Google Analytics and Plausible help us understand how the shop and Gift Builder are used. <a href="/cookie-policy.html">Cookie Policy</a></p>
    <div class="cmg-analytics-actions">
      <button type="button" class="cmg-analytics-allow">Allow analytics</button>
      <button type="button" class="cmg-analytics-essential">Essential only</button>
    </div>`;
  document.body.append(banner);
  const allowButton = banner.querySelector('.cmg-analytics-allow');
  const essentialButton = banner.querySelector('.cmg-analytics-essential');
  const settings = document.querySelector('[data-cmg-cookie-settings]');

  function applyChoice(choice) {
    banner.style.display = choice ? 'none' : 'flex';
    if (choice === 'analytics') startAnalytics();
    if (choice === 'essential') stopAnalytics();
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(consentKey, choice);
    } catch {
      // A choice can still be applied to this page when storage is blocked.
    }
    applyChoice(choice);
    settings?.focus();
  }

  allowButton.addEventListener('click', () => saveChoice('analytics'));
  essentialButton.addEventListener('click', () => saveChoice('essential'));
  settings?.addEventListener('click', () => {
    banner.style.display = 'flex';
    allowButton.focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === consentKey || event.key === null) {
      applyChoice(getChoice() || (analyticsLoaded ? 'essential' : null));
    }
  });
  document.addEventListener('click', event => {
    if (!analyticsLoaded) return;
    const link = event.target.closest('a[href]');
    if (link && link.origin === location.origin && /^\/gift-builder(?:\.html)?\/?$/.test(link.pathname)) {
      window.gtag('event', 'gift_builder_click', { send_to: measurementId });
    }
  }, true);
  applyChoice(getChoice());
})();
