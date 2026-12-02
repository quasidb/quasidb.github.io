/* Mood Ladder EA results since the 16 Nov 2026 baseline.
   Live figures come from the QDB results web app (fed hourly by the MT5 reporter on Dave's VPS).
   data/ea.json is the fallback if the feed is unset, down, or ever reports another start date. */
(function(){
  'use strict';
  var FEED = 'https://script.google.com/macros/s/AKfycbz_SMeMaHFnPjxTuTo4O8Mhph2TfxZltGDJ4bqWnFdAjLRLuT0ILMxl3rjwL-7MzgVIEg/exec';            // Apps Script web app URL (ends in /exec). Empty = use data/ea.json only.
  var START = '2026-11-16'; // never show anything that starts earlier
  var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function day(iso){ var p = iso.split('-'); return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0]; }
  function sign(n){ return (n < 0 ? '−' : '+'); }
  function money(n){ return sign(n) + '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}); }
  function ok(d){ return d && d.start === START && typeof d.net_profit === 'number' && typeof d.trades === 'number'; }

  function curve(svg, pts){
    if (!svg || !pts || pts.length < 2) return;
    pts = [[START, 0]].concat(pts);
    var W = 600, H = 160, P = 6, ys = pts.map(function(p){ return p[1]; });
    var lo = Math.min.apply(null, ys.concat(0)), hi = Math.max.apply(null, ys.concat(0)), span = (hi - lo) || 1;
    function x(i){ return P + i * (W - 2 * P) / (pts.length - 1); }
    function y(v){ return H - P - (v - lo) * (H - 2 * P) / span; }
    var line = pts.map(function(p, i){ return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join(' ');
    var neg = ys[ys.length - 1] < 0, col = neg ? 'var(--sell)' : 'var(--buy)';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML =
      '<line x1="' + P + '" x2="' + (W - P) + '" y1="' + y(0).toFixed(1) + '" y2="' + y(0).toFixed(1) + '" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="4 4"/>' +
      '<path d="' + line + ' L' + x(pts.length - 1).toFixed(1) + ' ' + y(0).toFixed(1) + ' L' + x(0) + ' ' + y(0).toFixed(1) + 'Z" fill="' + col + '" fill-opacity=".12"/>' +
      '<path d="' + line + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>';
    svg.removeAttribute('hidden');
    var cap = svg.parentNode.querySelector('[data-ea-cap]');
    if (cap) { cap.textContent = 'Closed-trade profit, ' + day(pts[1][0]).replace(/ \d{4}$/, '') + ' to ' + day(pts[pts.length - 1][0]); cap.hidden = false; }
  }

  function fill(root, d){
    if (!root || !ok(d)) return;
    var v = {
      ret: sign(d.return_pct) + Math.abs(d.return_pct).toFixed(2) + '%',
      net: money(d.net_profit),
      trades: String(d.trades),
      win: d.win_rate.toFixed(1) + '%',
      pf: d.profit_factor.toFixed(2),
      open: money(d.opening_balance).slice(2),
      close: money(d.closing_balance).slice(2),
      wl: d.won + ' won · ' + d.lost + ' lost',
      asof: day(d.start).replace(/ \d{4}$/, '') + ' – ' + day(d.asof),
      updated: d.updated ? 'Updated ' + d.updated : '',
      floating: typeof d.floating === 'number' ? 'Open trades right now: ' + money(d.floating) + ', not counted until they close.' : ''
    };
    root.querySelectorAll('[data-ea]').forEach(function(el){
      var k = el.getAttribute('data-ea'); if (!(k in v)) return;
      el.textContent = v[k];
      if (k === 'updated' || k === 'floating') el.hidden = !v[k];
      if (k === 'ret' || k === 'net') el.classList.toggle('neg', d.net_profit < 0);
    });
    curve(root.querySelector('svg[data-ea-curve]'), d.curve);
  }

  function get(url){ return fetch(url, {cache:'no-cache'}).then(function(r){ return r.json(); }).then(function(d){ if (!ok(d)) throw 0; return d; }); }
  function load(root, base){
    var fallback = function(){ return get(base + 'data/ea.json'); };
    (FEED ? get(FEED).catch(fallback) : fallback()).then(function(d){ fill(root, d); }).catch(function(){});
  }
  window.QDBEA = { fill: fill, load: load, day: day };
})();
