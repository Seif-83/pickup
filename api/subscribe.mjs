import { q, wrap } from './_lib/sb.mjs';
export default wrap(async (req, res) => {
  const { id, sub } = req.body || {};
  const cid = String(id || '').replace(/[^a-z0-9]/gi, '');
  if (!sub || !sub.endpoint) return res.status(400).json({ error: 'sub' });
  await q('PATCH', `?id=eq.${cid}`, { sub });
  res.status(200).json({ ok: 1 });
});
