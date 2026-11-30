/*
 * /api/cliques — devolve a contagem de cliques por botão e por dia.
 * Protegido pela mesma senha do editor (ADMIN_PASSWORD).
 *   GET /api/cliques?dias=30   com  Authorization: Bearer <senha>
 */
'use strict';
const crypto = require('crypto');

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
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest();
const samePassword = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

const fails = new Map();
const WINDOW = 10 * 60 * 1000, MAX_FAILS = 8;
function clientId(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'x';
}
function blocked(id) {
  const e = fails.get(id);
  if (!e) return false;
  if (Date.now() - e.t > WINDOW) { fails.delete(id); return false; }
  return e.n >= MAX_FAILS;
}
function noteFail(id) {
  const e = fails.get(id);
  if (!e || Date.now() - e.t > WINDOW) fails.set(id, { n: 1, t: Date.now() }); else e.n += 1;
  if (fails.size > 500) fails.clear();
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method' });
  const password = process.env.ADMIN_PASSWORD || '';
  const cfg = db();
  if (!password || password.length < 8 || !cfg) {
    return send(res, 503, { error: 'not_configured', db: !!cfg, password: !!password });
  }
  const id = clientId(req);
  if (blocked(id)) return send(res, 429, { error: 'rate_limited' });
  const auth = String(req.headers.authorization || '');
  const given = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!given || !samePassword(given, password)) {
    noteFail(id);
    await sleep(600);
    return send(res, 401, { error: 'bad_password' });
  }

  let days = parseInt((req.query && req.query.dias) || '30', 10);
  if (!(days >= 1)) days = 30;
  days = Math.min(days, 400);

  const now = Date.now() - 3 * 3600 * 1000; // Bahia
  const list = [];
  for (let i = 0; i < days; i++) list.push(new Date(now - i * 86400000).toISOString().slice(0, 10));
  try {
    const cmds = [];
    list.forEach((d) => { cmds.push(['HGETALL', 'd:' + d]); cmds.push(['HGETALL', 'cl:' + d]); });
    const out = await pipeline(cfg, cmds);
    const result = list.map((d, i) => {
      const f = {};
      const add = (arr, pre) => { for (let j = 0; j + 1 < arr.length; j += 2) f[pre + arr[j]] = (f[pre + arr[j]] || 0) + (+arr[j + 1] || 0); };
      add((out[2 * i] && out[2 * i].result) || [], '');
      add((out[2 * i + 1] && out[2 * i + 1].result) || [], 'b|'); // formato antigo (só botões)
      return { d, f };
    });
    return send(res, 200, { ok: true, v: 2, hoje: list[0], dias: result });
  } catch (e) {
    return send(res, 502, { error: 'db_error' });
  }
};
