import { q, pub, wrap } from './_lib/sb.mjs';
export default wrap(async (req, res) => {
  const id = String(req.query.id || '').replace(/[^a-z0-9]/gi, '');
  const rows = await q('GET', `?id=eq.${id}&limit=1`);
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(pub(rows[0]));
});
