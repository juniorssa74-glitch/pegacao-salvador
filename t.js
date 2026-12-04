/*
 * t.js — contador de cliques do site (Pegação Salvador).
 * Conta toques em links e botões e manda só o NOME do botão para /api/click.
 * Não usa cookies e não envia nada sobre quem visita.
 */
(function () {
  'use strict';
  if (window.__psClicks) return;
  window.__psClicks = 1;

  var ENDPOINT = '/api/click';
  var guia = /^\/guia(\/|$)/.test(location.pathname);
  var lang = (location.pathname.match(/^\/(en|es)(\/|$)/) || [])[1];
  var PREFIX = guia ? 'Guia · ' : lang ? lang.toUpperCase() + ' · ' : '';

  /* de onde a pessoa veio (calculado uma vez por aba e lembrado nas outras páginas) */
  var ORIG = (function () {
    var saved = '';
    try { saved = sessionStorage.getItem('ps_o') || ''; } catch (e) {}
    if (saved) return saved;
    var o = '', q = new URLSearchParams(location.search);
    var tag = (q.get('o') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
    var known = { instagram: 'Instagram', ig: 'Instagram', facebook: 'Facebook', fb: 'Facebook', x: 'X / Twitter',
      twitter: 'X / Twitter', whatsapp: 'WhatsApp', wa: 'WhatsApp', zap: 'WhatsApp', telegram: 'Telegram', tg: 'Telegram',
      tiktok: 'TikTok', google: 'Google' };
    var ua = navigator.userAgent || '';
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).host.toLowerCase() : ''; } catch (e) {}
    if (tag) o = known[tag] || 'Link: ' + tag;
    else if (/Instagram/i.test(ua)) o = 'Instagram';
    else if (/FBAN|FBAV|FB_IAB/i.test(ua)) o = 'Facebook';
    else if (/musical_ly|Bytedance|TikTok/i.test(ua)) o = 'TikTok';
    else if (/Telegram/i.test(ua)) o = 'Telegram';
    else if (!ref) o = 'Direto';
    else if (ref === location.host.toLowerCase()) o = 'Site principal';
    else if (/instagram\./.test(ref)) o = 'Instagram';
    else if (/facebook\.|fb\.me|fb\.com/.test(ref)) o = 'Facebook';
    else if (/^t\.co$|(^|\.)x\.com$|twitter\./.test(ref)) o = 'X / Twitter';
    else if (/whatsapp|wa\.me|l\.wl\.co/.test(ref)) o = 'WhatsApp';
    else if (/^t\.me$|telegram/.test(ref)) o = 'Telegram';
    else if (/tiktok/.test(ref)) o = 'TikTok';
    else if (/(^|\.)google\./.test(ref)) o = 'Google';
    else if (/bing\./.test(ref)) o = 'Bing';
    else if (/duckduckgo|yahoo|yandex|ecosia|brave\.com/.test(ref)) o = 'Outro buscador';
    else o = 'Outro site';
    try { sessionStorage.setItem('ps_o', o); } catch (e) {}
    return o;
  })();

  function send(k) {
    k = String(k || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!k) return;
    var body = JSON.stringify({ k: k, o: ORIG });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }); } catch (e) {}
  }

  /* nomes amigáveis a partir da configuração do site (cards, redes etc.) */
  var names = {};
  function norm(u) {
    try { var x = new URL(u, location.href); return (x.host + x.pathname).replace(/\/+$/, '').toLowerCase(); } catch (e) { return ''; }
  }
  function addName(u, n) { var k = norm(u); if (k && n && !names[k]) names[k] = n; }
  try {
    var D = JSON.parse(document.getElementById('ps-data').textContent);
    (D.blocks || []).forEach(function (b) {
      (b.cards || []).forEach(function (c) { addName(c.url, c.nome); });
      (b.items || []).forEach(function (r) { addName(r.url, r.nome); });
      (b.posters || []).forEach(function (p) { if (p.url) addName(p.url, p.label); });
    });
  } catch (e) {}

  function text(el) { return (el && (el.textContent || el.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim(); }
  function hostOf(u) { try { return new URL(u, location.href).host.replace(/^www\./, ''); } catch (e) { return ''; } }

  function label(el) {
    var href = el.getAttribute && el.getAttribute('href');
    var ext = href && !/^#/.test(href) && !/^javascript:/i.test(href);
    var named = ext ? names[norm(el.href)] : '';

    /* portão de idade */
    if (el.id === 'yes' || el.id === 'gate-yes') return 'Portão 18+: SIM';
    if (el.id === 'no' || (el.tagName === 'A' && el.closest('.gbtns'))) return 'Portão 18+: NÃO';

    /* layout novo: card do meio do carrossel (mesmo nome usado nos cards do layout antigo) */
    if (el.classList.contains('hit')) {
      if (el.tagName === 'BUTTON') return '';
      var card = el.closest('.card');
      return text(card && card.querySelector('.name')) || named || hostOf(el.href);
    }
    /* layout novo: categorias do guia, redes sociais e menu de idiomas */
    if (el.classList.contains('rvcta')) return 'Depoimentos: ' + text(el);
    if (el.classList.contains('poster') && el.querySelector('.pbox') && !el.classList.contains('armed')) return ''; /* 1º toque só desfoca */
    if (el.classList.contains('poster') && el.querySelector('.pbox')) return text(el.querySelector('.pbox span')) || hostOf(el.href);
    if (el.closest('.soc')) return text(el.querySelector('b')) || hostOf(el.href);
    if (el.closest('#menu')) return 'Idioma: ' + (el.getAttribute('data-lang') || '').toUpperCase();
    if (el.id === 'gear') return '';

    /* cards da seção de grupos */
    if (el.classList.contains('card')) {
      var nome = text(el.querySelector('.ct')) || named || 'card';
      return ext ? nome : 'Abriu prévia: ' + nome;
    }
    /* botão "Entre agora" dentro da janela de prévia */
    if (el.classList.contains('go')) return (named || hostOf(el.href)) + ' (pela prévia)';
    /* redes sociais */
    if (el.classList.contains('rcard')) return text(el.querySelector('b')) || named || hostOf(el.href);
    /* vitrine do guia */
    if (el.classList.contains('poster')) {
      var pl = text(el.querySelector('.pl')) || text(el.querySelector('b')) || text(el);
      return (ext ? '' : 'Vitrine: ') + (pl || named || hostOf(el.href)).slice(0, 40);
    }
    /* menu do topo */
    if (el.closest('nav.tabs')) return 'Menu: ' + text(el);
    /* filtros Todos / Grátis / Pagos */
    if (el.closest('.filters')) return 'Filtro: ' + text(el.querySelector('span') || el);
    /* página do guia: botões de compra, numerados de cima para baixo */
    if (guia && el.classList.contains('js-cta')) {
      var all = document.querySelectorAll('.js-cta');
      var n = Array.prototype.indexOf.call(all, el) + 1;
      return 'Botão ' + n + ' – ' + text(el).slice(0, 30);
    }
    if (ext) return named || text(el).slice(0, 40) || hostOf(el.href);
    return text(el).slice(0, 40);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var el = t && t.closest ? t.closest('a[href],button') : null;
    if (!el) return;
    if (el.closest('.ov') && !el.classList.contains('go')) return; /* setas/fechar da prévia */
    if (el.id === 'som' || el.classList.contains('x')) return;
    var k = label(el);
    if (k) send(PREFIX + k);
  }, true);

  /* uma visita por aba aberta, para comparar cliques com visitas */
  try {
    var sk = 'ps_v_' + (guia ? 'g' : 's');
    if (!sessionStorage.getItem(sk)) { sessionStorage.setItem(sk, '1'); send(PREFIX + '(visitas)'); }
  } catch (e) {}
})();
