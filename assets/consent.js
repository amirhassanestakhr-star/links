/* Cookie consent + Google Analytics 4 (club site).
   GA loads ONLY after the visitor presses Accept. Choice kept in localStorage 'ce_consent' (granted|denied).
   Measurement id comes from data-ga on this script tag; no id = no banner, no GA.
   Footer link [data-cookie-settings] reopens the banner. */
(function () {
  var me = document.currentScript, GA = me && me.getAttribute('data-ga'), KEY = 'ce_consent';
  if (!GA) return;
  var fa = (document.documentElement.lang || 'fa') !== 'en';
  var T = fa ? {
    msg: 'برای این‌که بفهمیم چند نفر سایت را می‌بینند و از کجا می‌آیند، اگر اجازه بدهید از ابزار آمار Google Analytics استفاده می‌کنیم. نام و ایمیل شما فرستاده نمی‌شود و برای تبلیغات استفاده نمی‌شود.',
    more: 'بیشتر بخوانید', ok: 'قبول', no: 'رد', href: 'legal/#cookies'
  } : {
    msg: 'With your permission we use Google Analytics to count visits and see where visitors come from. Your name and email are not sent, and nothing is used for advertising.',
    more: 'Read more', ok: 'Accept', no: 'Decline', href: 'en/legal/#cookies'
  };
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load() {
    if (window.__ceGA) return; window.__ceGA = 1;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
    if (!/^GTM-/.test(GA)) gtag('config', GA);
    var s = document.createElement('script'); s.async = true;
    s.src = /^GTM-/.test(GA) ? 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GA)
                              : 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    if (/^GTM-/.test(GA)) dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    document.head.appendChild(s);
  }
  function clearGA() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        var host = location.hostname;
        document.cookie = n + '=; Max-Age=0; path=/';
        document.cookie = n + '=; Max-Age=0; path=/; domain=' + host;
        document.cookie = n + '=; Max-Age=0; path=/; domain=.' + host;
      }
    });
  }
  function root() { return (me.getAttribute('data-root') || ''); }
  function banner() {
    if (document.getElementById('ce-cookie')) return;
    var st = document.createElement('style');
    st.textContent = '#ce-cookie{position:fixed;inset:auto 12px 12px 12px;z-index:60;max-width:760px;margin:0 auto;background:#1b1b1d;color:#F2EDE3;border:1px solid rgba(197,166,107,.55);border-radius:14px;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.5);font-size:14.5px;line-height:1.8}' +
      '#ce-cookie p{margin:0 0 12px}#ce-cookie a{color:#DCC28F}#ce-cookie .b{display:flex;gap:10px;flex-wrap:wrap}' +
      '#ce-cookie button{flex:1 1 120px;font:inherit;font-weight:700;padding:10px 16px;border-radius:10px;cursor:pointer;border:1px solid #C5A66B}' +
      '#ce-cookie .ok{background:#C5A66B;color:#0E0E0F}#ce-cookie .no{background:transparent;color:#F2EDE3}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'ce-cookie'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', fa ? 'اجازهٔ کوکی' : 'Cookie choice');
    d.dir = fa ? 'rtl' : 'ltr';
    d.innerHTML = '<p>' + T.msg + ' <a href="' + root() + T.href + '">' + T.more + '</a></p><div class="b"><button type="button" class="ok">' + T.ok + '</button><button type="button" class="no">' + T.no + '</button></div>';
    d.querySelector('.ok').onclick = function () { set('granted'); d.remove(); load(); };
    d.querySelector('.no').onclick = function () {
      var was = get() === 'granted'; set('denied'); d.remove(); clearGA();
      if (was && window.__ceGA) location.reload();
    };
    document.body.appendChild(d);
  }
  var c = get();
  if (c === 'granted') load();
  document.addEventListener('DOMContentLoaded', function () {
    if (!get()) banner();
    document.querySelectorAll('[data-cookie-settings]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); banner(); });
    });
  });
})();
