/*
 * /api/publish — função da Vercel que grava o site no GitHub (layout novo, 3 idiomas).
 *
 * O editor (editor/index.html) manda, de uma vez só:
 *   site.json, index.html, en/index.html, es/index.html e, se houver, imagens novas em img/.
 * Tudo vira UM commit. Se algo falhar, nada é gravado.
 *
 * Variáveis de ambiente (Vercel → Settings → Environment Variables):
 *   GITHUB_TOKEN    token do GitHub só com acesso a ESTE repositório (Contents: Read and write)
 *   GITHUB_REPO     dono/nome do repositório, por exemplo  maria/site-da-maria
 *   ADMIN_PASSWORD  senha que o cliente digita no editor (mínimo 8 caracteres)
 *   GITHUB_BRANCH   (opcional) branch que o site de produção publica. Se ficar vazio, usa a principal
 *
 * Em que branch grava:
 *   - no site de produção: GITHUB_BRANCH (ou a principal);
 *   - numa prévia da Vercel: SEMPRE o branch daquela prévia (VERCEL_GIT_COMMIT_REF),
 *     para que testar o editor numa prévia nunca mude o site no ar.
 *
 * O token e a senha ficam só aqui, no servidor. Nada disso vai para o navegador.
 */
'use strict';
const crypto = require('crypto');

const MAX_BYTES = 4.2 * 1024 * 1024; // a Vercel recusa corpos acima de ~4,5 MB
const MAX_IMAGE = 1.5 * 1024 * 1024;
const GH = 'https://api.github.com';
const PAGES = ['index.html', 'en/index.html', 'es/index.html'];
const DATA = 'site.json';
const IMG_RE = /^img\/[a-z0-9][a-z0-9_-]{0,60}\.(jpg|jpeg|png|webp|gif)$/;
const MARKER = '<meta name="generator" content="ps-editor-2">';

/* ---------- configuração ---------- */
function readConfig() {
  const env = process.env;
  const missing = [];
  const token = (env.GITHUB_TOKEN || '').trim();
  const repo = (env.GITHUB_REPO || '').trim();
  const password = env.ADMIN_PASSWORD || '';
  if (!token) missing.push('GITHUB_TOKEN');
  if (!repo) missing.push('GITHUB_REPO');
  if (!password) missing.push('ADMIN_PASSWORD');
  const problems = [];
  const vercelEnv = (env.VERCEL_ENV || '').trim();
  let branch = (env.GITHUB_BRANCH || '').trim();
  let where = branch ? 'GITHUB_BRANCH' : 'principal';
  if (vercelEnv === 'preview') {
    branch = (env.VERCEL_GIT_COMMIT_REF || '').trim();
    where = 'prévia';
    if (!branch) problems.push('Nesta prévia não dá para saber o branch (VERCEL_GIT_COMMIT_REF vazio), então a publicação está bloqueada');
  }
  if (repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) problems.push('GITHUB_REPO precisa ter o formato dono/nome');
  if (password && password.length < 8) problems.push('ADMIN_PASSWORD precisa ter pelo menos 8 caracteres');
  if (branch && !/^[A-Za-z0-9_./-]+$/.test(branch)) problems.push('O nome do branch tem caracteres inválidos');
  return { token, repo, password, branch, where, vercelEnv, missing, problems, ok: !missing.length && !problems.length };
}

/* ---------- utilidades ---------- */
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest();
function gitBlobSha(buf) {
  return crypto.createHash('sha1').update('blob ' + buf.length + '\0').update(buf).digest('hex');
}
function samePassword(given, real) {
  return crypto.timingSafeEqual(sha256(given), sha256(real));
}

/* limite de tentativas erradas (por instância; ajuda, mas não substitui uma senha forte) */
const fails = new Map();
const WINDOW = 10 * 60 * 1000, MAX_FAILS = 8;
function clientId(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || (req.socket && req.socket.remoteAddress) || 'x';
}
function blocked(id) {
  const e = fails.get(id);
  if (!e) return false;
  if (Date.now() - e.t > WINDOW) { fails.delete(id); return false; }
  return e.n >= MAX_FAILS;
}
function noteFail(id) {
  const e = fails.get(id);
  if (!e || Date.now() - e.t > WINDOW) fails.set(id, { n: 1, t: Date.now() });
  else e.n += 1;
  if (fails.size > 500) fails.clear();
}

async function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
    return req.body; // objeto já convertido pela Vercel
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BYTES + 64 * 1024) { const e = new Error('too_large'); e.code = 'too_large'; throw e; }
    chunks.push(c);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/* ---------- GitHub ---------- */
async function gh(cfg, method, path, body) {
  const r = await fetch(GH + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'editor-publicar',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await r.json(); } catch (e) { /* sem corpo */ }
  return { status: r.status, data };
}
function githubFailure(r) {
  if (r.status === 401) return [502, 'github_auth', 'O GitHub recusou o token. Ele pode ter vencido ou sido apagado.'];
  if (r.status === 403) return [502, 'github_auth', 'O GitHub negou a gravação. Confira as permissões do token e se há limite de uso.'];
  if (r.status === 404) return [502, 'github_notfound', 'Repositório ou branch não encontrado. Confira GITHUB_REPO e se o token enxerga esse repositório.'];
  if (r.status === 409 || r.status === 422) return [409, 'conflict', 'O site mudou no GitHub enquanto você publicava. Tente de novo.'];
  return [502, 'github_error', 'O GitHub respondeu com erro (' + r.status + '). Tente de novo em instantes.'];
}
class GhError extends Error { constructor(r) { super('gh'); this.r = r; } }
async function ghOk(cfg, method, path, body, okStatuses) {
  const r = await gh(cfg, method, path, body);
  if (!(okStatuses || [200, 201]).includes(r.status)) throw new GhError(r);
  return r.data;
}

/* ---------- validação dos arquivos ---------- */
function checkPage(html) {
  if (typeof html !== 'string' || !html) return 'Uma das páginas veio vazia.';
  const head = html.slice(0, 400).trimStart().toLowerCase();
  if (!head.startsWith('<!doctype html')) return 'Uma das páginas não parece HTML.';
  if (!/<\/html>\s*$/i.test(html)) return 'Uma das páginas está incompleta (falta o final).';
  if (html.indexOf(MARKER) < 0) return 'Uma das páginas não foi gerada pelo editor novo.';
  return null;
}
function imageOk(buf, ext) {
  const b = buf;
  if (ext === 'jpg' || ext === 'jpeg') return b[0] === 0xff && b[1] === 0xd8;
  if (ext === 'png') return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  if (ext === 'gif') return b.slice(0, 3).toString('latin1') === 'GIF';
  if (ext === 'webp') return b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP';
  return false;
}
/* devolve [{path, buf, encoding}] ou uma mensagem de erro */
function collectFiles(body) {
  if (body.html !== undefined && body.files === undefined) {
    return 'Este é o editor antigo, que não funciona com o layout novo. Use o editor novo em /editor/.';
  }
  const f = body.files;
  if (!f || typeof f !== 'object' || Array.isArray(f)) return 'Nenhum arquivo foi enviado.';
  const out = [];
  for (const p of [DATA].concat(PAGES)) if (typeof f[p] !== 'string') return 'Falta o arquivo ' + p + '.';
  try { const d = JSON.parse(f[DATA]); if (!d || !d.pages) throw 0; } catch (e) { return 'O site.json enviado não é válido.'; }
  for (const p of PAGES) { const bad = checkPage(f[p]); if (bad) return bad + ' (' + p + ')'; }
  for (const p of Object.keys(f)) {
    if (p === DATA || PAGES.includes(p)) { out.push({ path: p, buf: Buffer.from(f[p], 'utf8'), text: true }); continue; }
    if (!IMG_RE.test(p)) return 'Arquivo não permitido: ' + p;
    if (typeof f[p] !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(f[p])) return 'A imagem ' + p + ' não veio em base64.';
    const buf = Buffer.from(f[p], 'base64');
    if (!buf.length || buf.length > MAX_IMAGE) return 'A imagem ' + p + ' é grande demais (máximo 1,5 MB).';
    if (!imageOk(buf, p.split('.').pop())) return 'O arquivo ' + p + ' não é uma imagem válida.';
    out.push({ path: p, buf, text: false });
  }
  return out;
}

/* ---------- função principal ---------- */
module.exports = async function handler(req, res) {
  const cfg = readConfig();

  // Mesma origem apenas.
  const origin = req.headers.origin;
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch (e) { /* ignora */ }
    if (host !== req.headers.host) return send(res, 403, { ok: false, code: 'origin', message: 'Origem não permitida.' });
  }

  // GET: o editor pergunta se a publicação está instalada e em que branch ela grava. Não chama o GitHub.
  if (req.method === 'GET') {
    return send(res, 200, {
      ps: 'publish', v: 2, configured: cfg.ok, maxBytes: MAX_BYTES,
      env: cfg.vercelEnv || 'local', branch: cfg.branch || '', where: cfg.where,
      problems: cfg.ok ? [] : cfg.missing.map((m) => 'Falta ' + m).concat(cfg.problems),
    });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { ok: false, code: 'method', message: 'Método não permitido.' });
  }

  if (!cfg.ok) {
    const parts = [];
    if (cfg.missing.length) parts.push('Faltam variáveis na Vercel: ' + cfg.missing.join(', ') + '.');
    parts.push(...cfg.problems.map((p) => p + '.'));
    return send(res, 503, { ok: false, code: 'not_configured', message: parts.join(' ') });
  }

  const id = clientId(req);
  if (blocked(id)) return send(res, 429, { ok: false, code: 'rate_limited', message: 'Muitas tentativas erradas. Aguarde alguns minutos.' });

  const auth = String(req.headers.authorization || '');
  const given = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!given || !samePassword(given, cfg.password)) {
    noteFail(id);
    await sleep(600);
    return send(res, 401, { ok: false, code: 'bad_password', message: 'Senha incorreta.' });
  }

  let body;
  try {
    body = await readBody(req);
    if (typeof body === 'string') body = JSON.parse(body);
  } catch (e) {
    if (e && e.code === 'too_large') return send(res, 413, { ok: false, code: 'too_large', message: 'O envio passa do limite de 4 MB. Use imagens menores ou publique as imagens aos poucos.' });
    return send(res, 400, { ok: false, code: 'bad_request', message: 'Pedido inválido.' });
  }
  if (!body || typeof body !== 'object') return send(res, 400, { ok: false, code: 'bad_request', message: 'Pedido inválido.' });

  const files = collectFiles(body);
  if (typeof files === 'string') return send(res, 422, { ok: false, code: 'invalid', message: files });
  const total = files.reduce((n, f) => n + f.buf.length, 0);
  if (total > MAX_BYTES) return send(res, 413, { ok: false, code: 'too_large', message: 'O envio passa do limite de 4 MB.' });

  const R = '/repos/' + cfg.repo;
  try {
    let branch = cfg.branch;
    if (!branch) branch = (await ghOk(cfg, 'GET', R)).default_branch;
    const refPath = R + '/git/ref/heads/' + branch.split('/').map(encodeURIComponent).join('/');
    const head = (await ghOk(cfg, 'GET', refPath)).object.sha;
    const baseTree = (await ghOk(cfg, 'GET', R + '/git/commits/' + head)).tree.sha;
    const tree = await ghOk(cfg, 'GET', R + '/git/trees/' + baseTree + '?recursive=1');
    const have = {};
    (tree.tree || []).forEach((e) => { if (e.type === 'blob') have[e.path] = e.sha; });

    // Alguém mudou o site.json fora deste editor depois que ele foi aberto?
    const curData = have[DATA] || '';
    if (typeof body.baseSha === 'string' && body.baseSha && curData && body.baseSha !== curData && body.force !== true) {
      return send(res, 409, { ok: false, code: 'conflict', message: 'O site foi alterado fora do editor depois que você abriu.', currentSha: curData });
    }

    const changed = files.filter((f) => have[f.path] !== gitBlobSha(f.buf));
    const dataSha = gitBlobSha(files.find((f) => f.path === DATA).buf);
    if (!changed.length) return send(res, 200, { ok: true, unchanged: true, sha: dataSha, branch });

    const entries = [];
    for (const f of changed) {
      const blob = await ghOk(cfg, 'POST', R + '/git/blobs', { content: f.buf.toString('base64'), encoding: 'base64' });
      entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const newTree = await ghOk(cfg, 'POST', R + '/git/trees', { base_tree: baseTree, tree: entries });
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const commit = await ghOk(cfg, 'POST', R + '/git/commits', {
      message: 'Atualização pelo editor (' + stamp + ' UTC): ' + changed.map((f) => f.path).join(', '),
      tree: newTree.sha,
      parents: [head],
    });
    // force:false — se o branch andou enquanto isso, o GitHub recusa e nada é gravado.
    await ghOk(cfg, 'PATCH', R + '/git/refs/heads/' + branch.split('/').map(encodeURIComponent).join('/'), { sha: commit.sha, force: false });

    return send(res, 200, {
      ok: true, unchanged: false, sha: dataSha, branch,
      commit: commit.sha.slice(0, 7), files: changed.map((f) => f.path),
    });
  } catch (e) {
    if (e instanceof GhError) {
      const [st, code, message] = githubFailure(e.r);
      return send(res, st, { ok: false, code, message });
    }
    return send(res, 502, { ok: false, code: 'github_error', message: 'Não consegui falar com o GitHub. Tente de novo em instantes.' });
  }
};
