/* Mood Ladder EA results since the 16 Nov 2026 baseline. Fills [data-ea] slots from data/ea.json. */
(function(){
  'use strict';
  var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function day(iso){ var p = iso.split('-'); return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0]; }
  function sign(n){ return (n < 0 ? '−' : '+'); }
  function money(n){ return sign(n) + '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}); }
  function fill(root, d){
    if (!root || !d) return;
    var v = {
      ret: sign(d.return_pct) + Math.abs(d.return_pct).toFixed(2) + '%',
      net: money(d.net_profit),
      trades: String(d.trades),
      win: d.win_rate.toFixed(1) + '%',
      pf: d.profit_factor.toFixed(2),
      open: money(d.opening_balance).slice(1),
      close: money(d.closing_balance).slice(1),
      wl: d.won + ' won · ' + d.lost + ' lost',
      asof: day(d.start).replace(/ \d{4}$/, '') + ' – ' + day(d.asof)
    };
    root.querySelectorAll('[data-ea]').forEach(function(el){
      var k = el.getAttribute('data-ea'); if (!(k in v)) return;
      el.textContent = v[k];
      if (k === 'ret' || k === 'net') el.classList.toggle('neg', d.net_profit < 0);
    });
  }
  window.QDBEA = { fill: fill, day: day };
})();
