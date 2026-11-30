import { q, pub, authed, push, wrap } from './_lib/sb.mjs';
export default wrap(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!authed(req)) return res.status(401).json({ error: 'pin' });
  const { id, status, code } = req.body || {};
  const cid = String(id || '').replace(/[^a-z0-9]/gi, '');
  const [o] = await q('GET', `?id=eq.${cid}&limit=1`);
  if (!o) return res.status(404).json({ error: 'not found' });
  if (status === 'done') {
    if (o.status !== 'ready') return res.status(400).json({ error: 'not ready' });
    if (String(code) !== o.code) return res.status(403).json({ error: 'wrong code' });
  } else if (!['received', 'preparing', 'ready'].includes(status)) return res.status(400).json({ error: 'bad status' });
  const [n] = await q('PATCH', `?id=eq.${cid}`, { status });
  if (status === 'ready' && o.sub) {
    try { await push(o.sub, { title: 'طلبك جاهز! ☕', body: 'كود الاستلام: ' + o.code, url: '/o/' + o.id }); }
    catch (e) { if (e.statusCode === 410) await q('PATCH', `?id=eq.${cid}`, { sub: null }); }
  }
  res.status(200).json(pub(n));
});
