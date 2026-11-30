import { q, pub, wrap } from './_lib/sb.mjs';
import { randomInt, randomBytes } from 'node:crypto';
export default wrap(async (req, res) => {
  if (req.method === 'POST') {
    const b = req.body || {};
    const item = String(b.item || '').trim().slice(0, 60);
    if (!item) return res.status(400).json({ error: 'item required' });
    const id = randomBytes(4).toString('hex');
    const [o] = await q('POST', '', {
      id,
      item,
      name: String(b.name || '').trim().slice(0, 30),
      table_num: String(b.table_num || '').trim().slice(0, 15),
      code: String(randomInt(1000, 10000)),
    });
    return res.status(200).json({ id: o.id });
  }
  const id = String(req.query.id || '').replace(/[^a-z0-9]/gi, '');
  const rows = await q('GET', `?id=eq.${id}&limit=1`);
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(pub(rows[0]));
});
