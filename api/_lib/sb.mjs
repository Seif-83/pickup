import webpush from 'web-push';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const hasSupabase = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);
const DB_FILE = resolve(process.cwd(), 'orders.local.json');

async function readLocal() {
  try {
    const raw = await readFile(DB_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeLocal(rows) {
  await writeFile(DB_FILE, JSON.stringify(rows, null, 2), 'utf8');
}

async function qLocal(method, qs = '', body) {
  const rows = await readLocal();
  const params = new URLSearchParams(qs.replace(/^\?/, ''));
  const idMatch = params.get('id')?.replace(/^eq\./, '');

  if (method === 'POST') {
    const order = {
      id: body.id,
      item: body.item || 'طلب',
      name: body.name || '',
      table_num: body.table_num || '',
      status: body.status || 'received',
      code: body.code,
      sub: body.sub ?? null,
      created: new Date().toISOString(),
    };
    rows.unshift(order);
    await writeLocal(rows);
    return [order];
  }

  if (method === 'PATCH' && idMatch) {
    const idx = rows.findIndex(o => o.id === idMatch);
    if (idx === -1) return [];
    rows[idx] = { ...rows[idx], ...body };
    await writeLocal(rows);
    return [rows[idx]];
  }

  if (method === 'GET') {
    let result = rows;
    if (idMatch) result = result.filter(o => o.id === idMatch);
    const since = params.get('created')?.replace(/^gte\./, '');
    if (since) result = result.filter(o => o.created >= since);
    if (params.get('order') === 'created.desc') {
      result = [...result].sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    }
    const limit = Number(params.get('limit'));
    if (limit > 0) result = result.slice(0, limit);
    return result;
  }

  if (method === 'DELETE') {
    await writeLocal([]);
    return [];
  }

  return [];
}

const U = () => process.env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/orders';
const H = () => ({ apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' });
export async function q(method, qs = '', body) {
  if (!hasSupabase()) return qLocal(method, qs, body);
  const r = await fetch(U() + qs, { method, headers: H(), body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error('db ' + r.status + ' ' + (await r.text()));
  const txt = await r.text();
  return txt ? JSON.parse(txt) : [];
}
export const pub = o => ({ id: o.id, item: o.item, name: o.name, table_num: o.table_num || '', status: o.status, created: o.created, code: o.status === 'ready' ? o.code : undefined });
export const authed = req => (req.headers['x-pin'] || '') === (process.env.CASHIER_PIN || (hasSupabase() ? '' : '1234'));
export const authedAdmin = req => (req.headers['x-admin-pin'] || '') === (process.env.ADMIN_PIN || '1234');
export function push(sub, payload) {
  webpush.setVapidDetails('mailto:' + (process.env.VAPID_EMAIL || 'demo@example.com'), process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  return webpush.sendNotification(sub, JSON.stringify(payload));
}
export const wrap = fn => async (req, res) => {
  try { await fn(req, res); } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
};
