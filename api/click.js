/*
 * /api/click — soma +1 no botão tocado, no dia de hoje (horário da Bahia),
 * separado também por cidade/estado, origem, aparelho e hora.
 *
 * Precisa de um banco Upstash Redis ligado ao projeto na Vercel
 * (Storage → Upstash for Redis). Ele cria sozinho as variáveis
 * KV_REST_API_URL e KV_REST_API_TOKEN (aceita também os nomes UPSTASH_* e com prefixo).
 *
 * Guarda só totais por dia. Nada de IP, cookie ou qualquer coisa que identifique a pessoa.
 * A cidade vem do cabeçalho de localização aproximada que a própria Vercel envia.
 *
 * Formato no banco: um hash por dia  "d:AAAA-MM-DD"  com campos
 *   b|<botão>                  total do botão
 *   g|<cidade – UF>|<botão>    por cidade
 *   o|<origem>|<botão>         por origem (Instagram, X, Google, Direto…)
 *   v|<aparelho>|<botão>       por aparelho (Android, iPhone, Computador…)
 *   h|<hora 00-23>|<botão>     por hora do dia
 * Cada evento gasta 6 comandos no banco (o plano grátis do Upstash tem 500 mil por mês).
 */
'use strict';

const KEEP_SECONDS = 400 * 24 * 3600; // guarda ~13 meses
const MAX_FIELDS_PER_DAY = 6000;       // trava contra lixo

function db() {
  // aceita os nomes padrão e também os com prefixo (ex.: MEUBANCO_KV_REST_API_URL)
  const env = process.env;
  const pick = (ends) => {
    for (const e of ends) if (env[e]) return env[e];
    for (const k of Object.keys(env)) for (const e of ends) if (k.endsWith('_' + e) && env[k]) return env[k];
    return '';
  };
  const url = pick(['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL']).trim().replace(/\/+$/, '');
  const token = pick(['KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN']).trim();
  return /^https?:\/\//.test(url) && token ? { url, token } : null;
}
async function pipeline(cfg, cmds) {
  const r = await fetch(cfg.url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error('db ' + r.status);
  return r.json();
}
function bahia() { return new Date(Date.now() - 3 * 3600 * 1000); } // UTC-3, sem horário de verão
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
    return req.body;
  }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 2048) break; chunks.push(c); }
  return Buffer.concat(chunks).toString('utf8');
}
function sameSite(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  const from = String(req.headers.origin || req.headers.referer || '');
  if (!from) return true; // alguns navegadores não mandam; aceitamos
  try { return new URL(from).host.toLowerCase() === host; } catch (e) { return false; }
}
function clean(s, max) {
  return String(s || '').replace(/[\u0000-\u001f\u007f<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/* ---------- dimensões ---------- */
function place(h) {
  let city = '';
  try { city = decodeURIComponent(String(h['x-vercel-ip-city'] || '')); } catch (e) { city = String(h['x-vercel-ip-city'] || ''); }
  city = clean(city, 40);
  const uf = clean(h['x-vercel-ip-country-region'], 4).toUpperCase();
  const country = clean(h['x-vercel-ip-country'], 3).toUpperCase();
  if (!city && !uf && !country) return 'Desconhecida';
  if (country && country !== 'BR') return (city ? city + ' ' : '') + '(' + country + ')';
  if (!city) return 'Cidade não informada' + (uf ? ' – ' + uf : '');
  return city + (uf ? ' – ' + uf : '');
}
function device(ua) {
  if (/iPad/i.test(ua)) return 'iPad';
  if (/iPhone|iPod/i.test(ua)) return 'iPhone';
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Android' : 'Tablet Android';
  if (/Windows|Macintosh|Mac OS X|Linux|CrOS/i.test(ua)) return 'Computador';
  return 'Outro';
}
const ORIGINS = ['Instagram', 'Facebook', 'X / Twitter', 'WhatsApp', 'Telegram', 'TikTok', 'Google', 'Bing', 'Outro buscador',
  'Outro site', 'Direto', 'Site principal'];
function origin(o) {
  o = clean(o, 40);
  if (ORIGINS.indexOf(o) >= 0) return o;
  const m = /^Link: ([a-z0-9_-]{1,24})$/i.exec(o);   // links marcados: ?o=story
  if (m) return 'Link: ' + m[1].toLowerCase();
  return 'Direto';
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { ps: 'click', v: 2, configured: !!db() });
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!sameSite(req)) return send(res, 403, { error: 'origin' });
  const ua = String(req.headers['user-agent'] || '');
  if (!ua || /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(ua)) return send(res, 204, {});
  const cfg = db();
  if (!cfg) return send(res, 503, { error: 'not_configured' });

  let body;
  try {
    body = await readBody(req);
    if (typeof body === 'string') body = JSON.parse(body.slice(0, 2048));
  } catch (e) { return send(res, 400, { error: 'bad_request' }); }

  const k = clean(body && body.k, 60);
  if (!k) return send(res, 400, { error: 'bad_request' });

  const now = bahia();
  const key = 'd:' + now.toISOString().slice(0, 10);
  const hour = String(now.getUTCHours()).padStart(2, '0');
  const fields = [
    'b|' + k,
    'g|' + place(req.headers) + '|' + k,
    'o|' + origin(body.o) + '|' + k,
    'v|' + device(ua) + '|' + k,
    'h|' + hour + '|' + k,
  ];
  const cmds = fields.map((f) => ['HINCRBY', key, f, 1]);
  cmds.push(['HLEN', key]);
  if (Math.random() < 0.05) cmds.push(['EXPIRE', key, KEEP_SECONDS]);
  try {
    const out = await pipeline(cfg, cmds);
    const len = out[fields.length] && out[fields.length].result;
    if (len === fields.length) await pipeline(cfg, [['EXPIRE', key, KEEP_SECONDS]]); // primeiro evento do dia
    if (len > MAX_FIELDS_PER_DAY) {
      // dia cheio: desfaz só os campos que acabaram de nascer
      const fresh = fields.filter((f, i) => out[i] && out[i].result === 1);
      if (fresh.length) await pipeline(cfg, [['HDEL', key].concat(fresh)]);
      return send(res, 429, { error: 'too_many' });
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 502, { error: 'db_error' });
  }
};
