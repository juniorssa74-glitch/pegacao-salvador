/*
 * /api/click — soma +1 no botão tocado, no dia de hoje (horário da Bahia).
 *
 * Precisa de um banco Upstash Redis ligado ao projeto na Vercel
 * (Storage → Upstash for Redis). Ele cria sozinho as variáveis:
 *   KV_REST_API_URL e KV_REST_API_TOKEN
 * (também aceita UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN).
 *
 * Guarda só: dia → nome do botão → quantidade. Nada sobre quem clicou.
 */
'use strict';

const KEEP_SECONDS = 400 * 24 * 3600; // guarda ~13 meses
const MAX_BUTTONS_PER_DAY = 150;       // trava contra lixo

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
  return /^https:\/\//.test(url) && token ? { url, token } : null;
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
function today() {
  // Bahia = UTC-3, sem horário de verão
  return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}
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

module.exports = async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { ps: 'click', v: 1, configured: !!db() });
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!sameSite(req)) return send(res, 403, { error: 'origin' });
  const cfg = db();
  if (!cfg) return send(res, 503, { error: 'not_configured' });

  let body;
  try {
    body = await readBody(req);
    if (typeof body === 'string') body = JSON.parse(body.slice(0, 2048));
  } catch (e) { return send(res, 400, { error: 'bad_request' }); }

  let k = body && typeof body.k === 'string' ? body.k : '';
  k = k.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!k) return send(res, 400, { error: 'bad_request' });

  const key = 'cl:' + today();
  try {
    const [len, has] = await pipeline(cfg, [['HLEN', key], ['HEXISTS', key, k]]);
    if (!has.result && len.result >= MAX_BUTTONS_PER_DAY) return send(res, 429, { error: 'too_many' });
    await pipeline(cfg, [['HINCRBY', key, k, 1], ['EXPIRE', key, KEEP_SECONDS]]);
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 502, { error: 'db_error' });
  }
};
