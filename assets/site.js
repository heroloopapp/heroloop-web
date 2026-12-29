/* HeroLoop site: shared behaviour for every page.
   Fills prices, links and names from assets/config.js, runs the theme toggle,
   and the small bits of checkout / success page logic. No dependencies. */
(function(){
'use strict';

var C = window.HEROLOOP_CONFIG || {};
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var store = {
  get: function(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set: function(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
};
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- theme ---------- */
function theme(){
  var a = document.documentElement.getAttribute('data-theme');
  return a === 'light' ? 'light' : 'dark';   // dark is the default look
}
var themeBtn = $('#themeBtn');
function labelTheme(){
  if(themeBtn) themeBtn.setAttribute('aria-label', theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}
if(themeBtn){
  themeBtn.addEventListener('click', function(){
    var next = theme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.set('hl-theme', next);
    labelTheme();
  });
  labelTheme();
}

/* ---------- nav border once scrolled ---------- */
var nav = $('.nav');
if(nav){
  var onScroll = function(){ nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, {passive: true}); onScroll();
}

/* ---------- price formatting (single source: config.js) ---------- */
var cur = C.currency || '$';
var price = (typeof C.price === 'number' && C.price > 0) ? C.price : 4.99;
var period = C.period || 'week';
function money(n){ return cur + (n % 1 === 0 ? String(n) : n.toFixed(2)); }
var perDay = money(Math.round(price / (period === 'month' ? 30 : period === 'day' ? 1 : 7) * 100) / 100);

$$('[data-price]').forEach(function(el){ el.textContent = money(price) + '/' + period; });       // $4.99/week
$$('[data-price-big]').forEach(function(el){ el.textContent = money(price); });                 // $4.99
$$('[data-price-exact]').forEach(function(el){ el.textContent = cur + price.toFixed(2); });     // $4.99
$$('[data-price-long]').forEach(function(el){ el.textContent = money(price) + ' per ' + period; }); // $4.99 per week
$$('[data-period]').forEach(function(el){ el.textContent = period; });
$$('[data-per-day]').forEach(function(el){ el.textContent = perDay; });
$$('[data-brand]').forEach(function(el){ el.textContent = C.brand || 'HeroLoop'; });
$$('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
$$('[data-refund-days]').forEach(function(el){ el.textContent = String(C.refundDays > 0 ? C.refundDays : 7); });

/* keep structured data in step with config */
var ld = $('#ld-product');
if(ld){
  try {
    var data = JSON.parse(ld.textContent);
    if(data.offers){ data.offers.price = price.toFixed(2); data.offers.priceCurrency = C.currencyCode || 'USD'; }
    ld.textContent = JSON.stringify(data);
  } catch(e){}
}

/* ---------- settings -> page, with visible placeholders for empty ones ---------- */
var missing = [];
function need(key){ if(missing.indexOf(key) < 0) missing.push(key); }
function chip(label){ var s = document.createElement('span'); s.className = 'ph'; s.textContent = label; return s; }
function put(el, value, label, key){
  el.textContent = '';
  if(value !== undefined && value !== null && String(value) !== ''){ el.textContent = String(value); return true; }
  el.appendChild(chip(label)); need(key); return false;
}
$$('[data-cfg]').forEach(function(el){
  var key = el.getAttribute('data-cfg');
  put(el, C[key], el.getAttribute('data-ph') || key, key);
});
$$('[data-mail]').forEach(function(el){
  var ok = put(el, C.supportEmail, 'your support email', 'supportEmail');
  if(ok && el.tagName === 'A') el.setAttribute('href', 'mailto:' + C.supportEmail);
});
$$('[data-manage]').forEach(function(el){
  if(C.manageUrl){ el.setAttribute('href', C.manageUrl); el.setAttribute('rel', 'noopener'); el.classList.remove('nolink'); }
  else { el.removeAttribute('href'); el.classList.add('nolink'); need('manageUrl'); }
});
$$('[data-download]').forEach(function(el){
  if(C.downloadUrl){ el.setAttribute('href', C.downloadUrl); el.setAttribute('rel', 'noopener'); el.hidden = false; }
  else { el.hidden = true; }
});
$$('[data-included]').forEach(function(ul){
  if(!C.included || !C.included.length) return;
  ul.textContent = '';
  C.included.forEach(function(t){ var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
});

/* ---------- Discord link in the nav and footer ---------- */
if(C.discordUrl){
  var mk = function(cls){ var a=document.createElement('a'); a.href=C.discordUrl; a.target='_blank'; a.rel='noopener'; a.textContent='Discord'; if(cls) a.className=cls; return a; };
  $$('nav.links').forEach(function(n){ n.appendChild(mk()); });
  $$('footer nav').forEach(function(n){ n.appendChild(mk()); });
}

/* ---------- optional site-wide notice banner ---------- */
if(C.notice){
  var nb=document.createElement('div'); nb.className='site-notice'; nb.setAttribute('role','status'); nb.textContent=C.notice;
  document.body.insertBefore(nb, document.body.firstChild);
}

/* ---------- videos: play only while on screen, never for reduced motion ----------
   Once a visitor pauses a video, it stays paused. */
$$('video[data-inview]').forEach(function(v){
  if(RM || !('IntersectionObserver' in window)) return;
  var ours = false, off = false;
  v.addEventListener('pause', function(){ if(!ours && !v.ended) off = true; ours = false; });
  v.addEventListener('play', function(){ off = false; });
  new IntersectionObserver(function(e){
    if(e[e.length - 1].isIntersecting){ if(!off && v.paused){ var p = v.play(); if(p) p.catch(function(){}); } }
    else if(!v.paused){ ours = true; v.pause(); }
  }, {threshold: 0.4}).observe(v);
});

/* ---------- hero video: pause button ---------- */
var hv = $('#heroVid'), hp = $('#heroPause');
if(hv && hp){
  var hpSync = function(){ hp.classList.toggle('paused', hv.paused); hp.setAttribute('aria-label', hv.paused ? 'Play video' : 'Pause video'); };
  if(RM){ hv.removeAttribute('autoplay'); hv.pause(); }
  hp.hidden = false;
  hp.addEventListener('click', function(){ if(hv.paused){ var p = hv.play(); if(p) p.catch(function(){}); } else hv.pause(); });
  hv.addEventListener('play', hpSync); hv.addEventListener('pause', hpSync); hpSync();
}

/* ---------- phones: buy bar once the hero button is gone, hidden near the other buy buttons ---------- */
var bar = $('#buybar');
if(bar && C.checkoutUrl && 'IntersectionObserver' in window){
  var seen = {}, spots = [$('.hero .buy'), $('#pricing .plan'), $('.final .box'), $('footer')];
  var io2 = new IntersectionObserver(function(en){
    en.forEach(function(x){ seen[spots.indexOf(x.target)] = x.isIntersecting; });
    bar.hidden = Object.keys(seen).some(function(k){ return seen[k]; });
    document.body.classList.toggle('bar-on', !bar.hidden);   // one buy button at a time on phones
  });
  spots.forEach(function(x){ if(x) io2.observe(x); });
}

/* ---------- homepage: the app mock plays through one hero's cycle ----------
   Static markup already shows a finished state, so with reduced motion (or no JS)
   nothing moves. Otherwise pills light up one by one, Invasion is skipped as an
   event that is not in town, and the cast meter sweeps 20 -> 40 on Fishing. */
var deck = $('[data-deck]');
if(deck && !RM){
  var pills = $$('.pill', deck), track = $('.d-track', deck), castEl = $('[data-d-cast]', deck);
  var logEl = $('[data-d-log]', deck), timeEl = $('[data-d-time]', deck), heroEl = $('[data-d-hero]', deck);
  var lines = ['Quest: Heroic, rerun until energy is out', 'PvP: fight until tickets are out', 'GvG: until badges are out',
    'World Boss: summon, regroup until xeals are out', 'Raid: rerun until shards are out', 'Expedition: until badges are out',
    'Invasion: not in town this week, skipped', 'Trials: until tokens are out', 'Gauntlet: until tokens are out', 'Fishing: cast 40, hooked, caught 100%'];
  var idx = -1, hero = 2, secs = 21 * 3600 + 14 * 60 + 7, visible = true, sweepId = 0;
  var pad = function(n){ return (n < 10 ? '0' : '') + n; };
  var tick = function(add){ secs = (secs + add) % 86400; timeEl.textContent = pad(Math.floor(secs / 3600)) + ':' + pad(Math.floor(secs / 60) % 60) + ':' + pad(secs % 60); };
  var setCast = function(v){ castEl.textContent = String(Math.round(v)); track.style.setProperty('--v', (v / 40).toFixed(3)); };
  var sweep = function(){
    var id = ++sweepId, t0 = performance.now();
    (function f(now){ if(id !== sweepId) return; var k = Math.min(1, (now - t0) / 1100); setCast(20 + 20 * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(f); })(t0);
  };
  var reset = function(){
    sweepId++;
    pills.forEach(function(p){ p.classList.remove('on', 'now', 'skipped'); });
    setCast(20);
  };
  var step = function(){
    if(!visible || document.hidden) return;
    idx++;
    if(idx >= pills.length){
      idx = -1; hero = hero % 3 + 1; heroEl.textContent = String(hero);
      reset(); tick(9); logEl.textContent = 'Out of energy: opening hero list, hero ' + hero + ' plays next';
      return;
    }
    pills.forEach(function(p, k){ p.classList.remove('now'); if(k < idx && !p.classList.contains('skipped')) p.classList.add('on'); });
    var cur = pills[idx];
    if(idx === 6){ cur.classList.add('skipped'); } else { cur.classList.add('on', 'now'); }
    tick(idx === 6 ? 2 : 40 + Math.floor(Math.random() * 90));
    logEl.textContent = lines[idx];
    if(idx === pills.length - 1) sweep();
  };
  if('IntersectionObserver' in window){ new IntersectionObserver(function(e){ visible = e[0].isIntersecting; }).observe(deck); }
  reset(); logEl.textContent = 'Hero 2 of 3: starting the cycle';
  setInterval(step, 1300);
}

/* ---------- guide: highlight the section in view ---------- */
var tocLinks = $$('.toc a');
if(tocLinks.length && 'IntersectionObserver' in window){
  var map = {};
  tocLinks.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting && map[en.target.id]){
        tocLinks.forEach(function(a){ a.classList.remove('on'); a.removeAttribute('aria-current'); });
        map[en.target.id].classList.add('on'); map[en.target.id].setAttribute('aria-current', 'true');
      }
    });
  }, {rootMargin: '-20% 0px -70% 0px'});
  Object.keys(map).forEach(function(id){ var s = document.getElementById(id); if(s) io.observe(s); });
}

/* ---------- buy buttons: "Opening soon" until the Stripe Payment Link is set ----------
   Every buy button carries data-buy. With checkoutUrl empty they become a quiet,
   non-clickable "Opening soon" pill instead of a link that leads nowhere. */
var SOON = !C.checkoutUrl;
if(SOON){
  need('checkoutUrl');
  $$('[data-buy]').forEach(function(el){
    el.removeAttribute('href'); el.removeAttribute('role');
    el.classList.add('soon'); el.setAttribute('aria-disabled', 'true');
    el.innerHTML = '<i aria-hidden="true"></i>Opening soon';
  });
  var agreeBox = $('#agree'); if(agreeBox){ agreeBox.disabled = true; }
}

/* ---------- checkout: consent box gates the payment link ---------- */
var agree = $('#agree'), pay = $('#pay'), note = $('#payNote');
if(agree && pay && note && !SOON){
  var say = function(html){ note.hidden = false; note.innerHTML = html; };
  var sync = function(){
    var on = agree.checked;
    pay.setAttribute('aria-disabled', on ? 'false' : 'true');
    if(on){ pay.setAttribute('href', C.checkoutUrl); pay.setAttribute('rel', 'noopener'); }
    else { pay.setAttribute('href', '#'); pay.removeAttribute('rel'); }
    note.hidden = true;
  };
  agree.addEventListener('change', sync);
  pay.addEventListener('click', function(e){
    if(pay.getAttribute('aria-disabled') === 'true'){ e.preventDefault(); say('Tick the box above to continue.'); agree.focus(); return; }
  });
  sync();
}

/* ---------- success: show the key passed in the redirect URL (?key=...&order=...) ---------- */
var keyBox = $('#keyBox');
if(keyBox){
  var q = null; try { q = new URLSearchParams(location.search); } catch(e){}
  var key = q ? (q.get('key') || '').trim() : '';
  var order = q ? (q.get('order') || '').trim() : '';
  var okKey = /^[A-Za-z0-9-]{8,64}$/.test(key), okOrder = /^[A-Za-z0-9-]{1,40}$/.test(order);
  if(okKey){ $('#keyVal').textContent = key; keyBox.hidden = false; }
  if(okOrder){ $('#orderNo').textContent = '#' + order; $('#orderLine').hidden = false; }
  if((okKey || okOrder) && window.history && history.replaceState){ try { history.replaceState(null, '', location.pathname); } catch(e){} }
  var copy = $('#copyKey'), msg = $('#copyMsg');
  if(copy) copy.addEventListener('click', function(){
    var text = $('#keyVal').textContent;
    var fail = function(){
      var r = document.createRange(); r.selectNodeContents($('#keyVal'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      msg.textContent = 'Press Ctrl+C to copy the selected key.';
    };
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ msg.textContent = 'Copied.'; }, fail); }
    else fail();
  });
}

if(missing.length && window.console && console.info){
  console.info('[HeroLoop site] Settings still empty in assets/config.js: ' + missing.join(', '));
}
})();
