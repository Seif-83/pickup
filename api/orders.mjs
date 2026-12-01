import { q, pub, authed, authedAdmin, wrap } from './_lib/sb.mjs';
import { randomInt, randomBytes } from 'node:crypto';
export default wrap(async (req, res) => {
  if (req.method === 'POST') {
    if (!authed(req)) return res.status(401).json({ error: 'pin' });
    const b = req.body || {};
    const id = randomBytes(4).toString('hex');
    const [o] = await q('POST', '', {
      id,
      item: String(b.item || 'طلب').slice(0, 60),
      name: String(b.name || '').slice(0, 30),
      table_num: String(b.table_num || '').slice(0, 15),
      code: String(randomInt(1000, 10000)),
    });
    return res.status(200).json({ id: o.id });
  }
  if (!authed(req) && !authedAdmin(req)) return res.status(401).json({ error: 'pin' });
  const since = new Date(Date.now() - 6 * 3600e3).toISOString();
  const rows = await q('GET', `?created=gte.${since}&order=created.desc&limit=100`);
  res.status(200).json(rows.map(o => ({ ...pub(o), code: o.code })));
});
