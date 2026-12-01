import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

const css = `
:root {
  --bg: #110c09;
  --glass: rgba(31, 22, 17, 0.72);
  --glass-strong: rgba(40, 28, 21, 0.86);
  --border: rgba(245, 208, 169, 0.14);
  --border-strong: rgba(245, 208, 169, 0.28);
  --text: #fbf6f0;
  --muted: #b6a394;
  --accent: #e08e45;
  --accent-2: #f3b562;
  --ready: #22c55e;
  --ready-glow: rgba(34, 197, 94, 0.25);
  --prep: #f59e0b;
  --danger: #f87171;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: 'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif;
  line-height: 1.5;
  background-color: var(--bg);
  color: var(--text);
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
/* Chic animated ambient background + subtle geometric pattern */
.bg-canvas {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(600px circle at 85% 10%, rgba(224, 142, 69, 0.22), transparent 60%),
    radial-gradient(520px circle at 12% 85%, rgba(168, 85, 247, 0.10), transparent 60%),
    radial-gradient(480px circle at 50% 45%, rgba(243, 181, 98, 0.08), transparent 65%),
    linear-gradient(160deg, #120c09 0%, #1c130e 50%, #0e0a08 100%);
}
.bg-grid {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: 0.28;
  background-image: radial-gradient(rgba(243, 181, 98, 0.22) 1px, transparent 1px);
  background-size: 26px 26px;
  mask-image: radial-gradient(ellipse at center, black 35%, transparent 85%);
}
main {
  max-width: 540px;
  margin: 0 auto;
  padding: 24px 16px 56px;
  position: relative;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: start;
}
.brand-orb {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  color: #1c120b;
  display: grid;
  place-items: center;
  font-size: 22px;
  box-shadow: 0 8px 24px rgba(224, 142, 69, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5);
}
.brand h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
  background: linear-gradient(90deg, #fff6eb, #f3b562);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.brand p {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}
.card {
  background: var(--glass);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border);
  border-radius: 22px;
  padding: 18px;
  box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  margin-bottom: 14px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.col { display: flex; flex-direction: column; gap: 12px; }
input {
  font: inherit;
  font-size: 14px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 14px;
  width: 100%;
  background: rgba(14, 10, 7, 0.65);
  color: var(--text);
  transition: border-color .18s, box-shadow .18s, background .18s;
}
input::placeholder { color: #8c7a6c; }
input:focus {
  outline: none;
  border-color: var(--accent);
  background: rgba(14, 10, 7, 0.9);
  box-shadow: 0 0 0 3px rgba(224, 142, 69, 0.18);
}
button {
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  color: #1b110a;
  border: 0;
  border-radius: 14px;
  padding: 11px 18px;
  cursor: pointer;
  transition: transform .12s, box-shadow .18s, filter .18s;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(224, 142, 69, 0.25);
}
button:hover { filter: brightness(1.07); transform: translateY(-1px); }
button:active { transform: scale(0.97); }
button.ghost {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  border: 1px solid var(--border);
  box-shadow: none;
  font-weight: 600;
  padding: 8px 13px;
  font-size: 13px;
}
button.ghost:hover { background: rgba(255, 255, 255, 0.12); }
button.ready-btn {
  background: linear-gradient(135deg, #34d399, #16a34a);
  color: #052e16;
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.28);
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}
.stat {
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 12px 10px;
  text-align: center;
}
.stat-num { font-size: 22px; font-weight: 800; line-height: 1.1; }
.stat-lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }
.chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 10px;
}
.chip {
  background: rgba(255, 255, 255, 0.05);
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: none;
}
.chip:hover { color: var(--text); border-color: var(--accent); background: rgba(224, 142, 69, 0.12); transform: none; }
.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}
.menu-item {
  background: rgba(14, 10, 7, 0.55);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px 10px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  box-shadow: none;
  transition: border-color .15s, background .15s, transform .12s;
}
.menu-item:hover { border-color: var(--accent); background: rgba(224, 142, 69, 0.10); transform: none; }
.menu-item.selected {
  background: rgba(224, 142, 69, 0.22);
  border-color: var(--accent-2);
  color: var(--accent-2);
  box-shadow: 0 0 0 2px rgba(243, 181, 98, 0.18);
}
.table-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(243, 181, 98, 0.16);
  color: var(--accent-2);
  border: 1px solid rgba(243, 181, 98, 0.28);
  margin-inline-start: 6px;
}
.tables-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}
.table-card {
  background: var(--glass);
  backdrop-filter: blur(18px);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  box-shadow: 0 12px 28px -12px rgba(0, 0, 0, 0.5);
}
.table-card.is-busy { border-color: rgba(243, 181, 98, 0.35); }
.table-card.is-ready { border-color: rgba(34, 197, 94, 0.45); box-shadow: 0 10px 26px -10px var(--ready-glow); }
.table-num { font-size: 16px; font-weight: 700; }
.table-info { font-size: 12px; color: var(--muted); min-height: 34px; }
.table-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.btn-sm { padding: 6px 10px; font-size: 12px; border-radius: 10px; }
.kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
.bar-row { margin-bottom: 10px; }
.bar-row:last-child { margin-bottom: 0; }
.bar-track { height: 7px; border-radius: 99px; background: rgba(255, 255, 255, 0.07); overflow: hidden; margin-top: 5px; }
.bar-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); }
.table-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.table-pill {
  padding: 5px 11px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  color: var(--muted);
}
.table-pill.busy { background: rgba(243, 181, 98, 0.16); color: var(--accent-2); border-color: rgba(243, 181, 98, 0.35); }
.table-pill.ready { background: rgba(34, 197, 94, 0.16); color: #4ade80; border-color: rgba(34, 197, 94, 0.4); }
button.danger {
  background: linear-gradient(135deg, #ef4444, #b91c1c);
  color: #fff;
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.25);
}
.tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border);
  padding: 5px;
  border-radius: 15px;
}
.tab {
  flex: 1;
  background: transparent;
  color: var(--muted);
  padding: 8px 10px;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 700;
  box-shadow: none;
}
.tab:hover { color: var(--text); background: rgba(255, 255, 255, 0.04); transform: none; }
.tab.active {
  background: rgba(224, 142, 69, 0.18);
  color: var(--accent-2);
  border: 1px solid rgba(243, 181, 98, 0.25);
}
.tag {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--muted);
  border: 1px solid transparent;
}
.tag.preparing { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border-color: rgba(245, 158, 11, 0.3); }
.tag.ready { background: rgba(34, 197, 94, 0.16); color: #4ade80; border-color: rgba(34, 197, 94, 0.35); }
.tag.done { background: rgba(255, 255, 255, 0.05); color: #8c7a6c; }
.order-card {
  position: relative;
  overflow: hidden;
  border-right: 4px solid rgba(245, 208, 169, 0.25);
  transition: transform .16s, border-color .16s;
}
.order-card:hover { transform: translateY(-2px); }
.order-card.st-preparing { border-right-color: var(--prep); }
.order-card.st-ready {
  border-right-color: var(--ready);
  border-color: rgba(34, 197, 94, 0.38);
  box-shadow: 0 12px 32px -10px var(--ready-glow);
}
.order-title { font-size: 17px; font-weight: 800; color: var(--text); }
.order-meta { font-size: 12px; color: var(--muted); margin-top: 3px; }
.order-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed rgba(245, 208, 169, 0.14);
  flex-wrap: wrap;
}
.links { display: flex; gap: 12px; align-items: center; font-size: 13px; font-weight: 600; }
a { color: var(--accent-2); text-decoration: none; }
a:hover { text-decoration: underline; }
.err {
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 14px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 14px;
}
.qr-box { text-align: center; }
.qr-frame {
  display: inline-block;
  padding: 12px;
  background: #fff;
  border-radius: 18px;
  margin: 12px 0;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
}
.empty { text-align: center; color: var(--muted); padding: 32px 16px; font-size: 14px; }

/* Customer Ticket Hero */
.ticket {
  text-align: center;
  padding: 28px 20px;
  position: relative;
  overflow: hidden;
}
.ticket.is-ready {
  background: linear-gradient(155deg, rgba(16, 125, 68, 0.92), rgba(10, 74, 42, 0.96));
  border-color: rgba(74, 222, 128, 0.45);
  box-shadow: 0 20px 50px -10px rgba(34, 197, 94, 0.4);
}
.steps {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  position: relative;
  margin: 8px 0 26px;
}
.steps::before {
  content: '';
  position: absolute;
  top: 17px;
  left: 16%;
  right: 16%;
  height: 2px;
  background: rgba(255, 255, 255, 0.14);
}
.step { flex: 1; position: relative; z-index: 1; font-size: 13px; font-weight: 600; opacity: 0.42; }
.step.on { opacity: 1; font-weight: 800; }
.dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  margin: 0 auto 7px;
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 800;
}
.step.on .dot {
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  color: #1c120b;
  border-color: transparent;
  box-shadow: 0 0 18px rgba(224, 142, 69, 0.45);
}
.ticket.is-ready .step.on .dot {
  background: #fff;
  color: #0f6b3a;
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.35);
}
.code-box {
  background: rgba(0, 0, 0, 0.28);
  border: 1.5px dashed rgba(255, 255, 255, 0.55);
  border-radius: 18px;
  padding: 12px 22px;
  margin: 14px auto 10px;
  display: inline-block;
}
.code {
  font-size: 54px;
  letter-spacing: 12px;
  font-weight: 800;
  line-height: 1.1;
  direction: ltr;
  text-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
}
.steam-wrap { margin: 0 auto 10px; width: 56px; height: 56px; display: grid; place-items: center; }
.steam path { animation: floatSteam 2s ease-in-out infinite; transform-origin: center; }
.steam path:nth-child(2) { animation-delay: .4s; }
.steam path:nth-child(3) { animation-delay: .8s; }
@keyframes floatSteam {
  0%, 100% { transform: translateY(0); opacity: 0.4; }
  50% { transform: translateY(-4px); opacity: 1; }
}
`;

const LABEL = { received: 'اتستلم', preparing: 'بيتحضّر', ready: 'جاهز', done: 'اتسلّم' };

const api = async (path, opts = {}, pin, adminPin) => {
  const r = await fetch(path, {
    ...opts,
    headers: {
      'content-type': 'application/json',
      ...(pin ? { 'x-pin': pin } : {}),
      ...(adminPin ? { 'x-admin-pin': adminPin } : {}),
    },
  });
  try {
    const data = await r.json();
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: r.status, data: { error: 'invalid response' } };
  }
};

function usePoll(fn, ms) {
  useEffect(() => {
    let on = true;
    const t = async () => { if (on && !document.hidden) await fn(); };
    t();
    const i = setInterval(t, ms);
    return () => { on = false; clearInterval(i); };
  }, []);
}

function beep() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    const o = a.createOscillator();
    o.connect(a.destination);
    o.frequency.value = 880;
    o.start();
    setTimeout(() => o.stop(), 400);
  } catch {}
}

const b64 = s => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b + '='.repeat((4 - b.length % 4) % 4)), c => c.charCodeAt(0));
};

function fmtTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function BrandIcon({ centered = false }) {
  return (
    <div className="brand-orb" style={centered ? { margin: '0 auto 4px' } : undefined}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 10h11v6a5.5 5.5 0 0 1-11 0v-6Z" />
        <path d="M16 11.5h2a2.5 2.5 0 0 1 0 5h-2" />
        <path d="M8 6.5c0-1.5 1-2 1-3" />
        <path d="M12 6.5c0-1.5 1-2 1-3" />
      </svg>
    </div>
  );
}

function SteamCup() {
  return (
    <div className="steam-wrap">
      <svg className="steam" width="52" height="52" viewBox="0 0 48 48" fill="none">
        <path d="M16 14c0-3 2-4 2-7" stroke="#f3b562" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M24 14c0-3 2-4 2-7" stroke="#f3b562" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M32 14c0-3 2-4 2-7" stroke="#f3b562" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M10 19h22v11a11 11 0 0 1-22 0V19Z" stroke="#fbf6f0" strokeWidth="2.4" fill="rgba(243,181,98,0.12)" />
        <path d="M32 21h4a4 4 0 0 1 0 8h-4" stroke="#fbf6f0" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function Customer({ id }) {
  const [o, setO] = useState(null);
  const [nf, setNf] = useState('');
  const last = useRef('');

  usePoll(async () => {
    const r = await api('/api/order?id=' + id);
    if (r.status === 404) return setO({ missing: true });
    if (!r.ok) return;
    if (r.data.status === 'ready' && last.current && last.current !== 'ready') {
      navigator.vibrate?.([300, 100, 300]);
      beep();
    }
    last.current = r.data.status;
    setO(r.data);
  }, 2500);

  async function enable() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw 0;
      if (await Notification.requestPermission() !== 'granted') throw 1;
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const { data } = await api('/api/vapid');
      if (!data.key) throw 2;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(data.key) });
      await api('/api/subscribe', { method: 'POST', body: JSON.stringify({ id, sub }) });
      setNf('on');
    } catch {
      setNf('no');
    }
  }

  if (!o) return <main><div className="card empty">لحظة واحدة بنجيب حالة طلبك...</div></main>;
  if (o.missing) return <main><div className="card empty"><h2>الطلب مش موجود</h2><p>تأكد من رابط أو كود الـ QR</p></div></main>;

  const step = { received: 1, preparing: 2, ready: 3, done: 3 }[o.status] || 1;
  const isReady = o.status === 'ready';

  return (
    <main>
      <div className="topbar">
        <div className="brand">
          <BrandIcon />
          <div>
            <h1>{o.item}</h1>
            <p>
              {o.name ? `طلب باسم: ${o.name}` : 'تذكرة متابعة الطلب'}
              {o.table_num ? ` • ترابيزة ${o.table_num}` : ''}
            </p>
          </div>
        </div>
        <span className={'tag ' + o.status}>{LABEL[o.status]}</span>
      </div>

      <div className={'card ticket ' + (isReady ? 'is-ready' : '')}>
        <div className="steps">
          {['اتستلم', 'بيتحضّر', 'جاهز'].map((t, i) => (
            <div key={i} className={'step ' + (i < step ? 'on' : '')}>
              <div className="dot">{i + 1 < step ? '✓' : i + 1}</div>
              {t}
            </div>
          ))}
        </div>

        {isReady ? (
          <>
            <h2 style={{ margin: '0 0 4px', fontSize: 26 }}>طلبك جاهز! 🎉</h2>
            <div style={{ opacity: 0.9, fontSize: 14 }}>كود الاستلام</div>
            <div className="code-box"><div className="code">{o.code}</div></div>
            <div style={{ opacity: 0.88, fontSize: 13 }}>وري الكود ده للكاشير</div>
          </>
        ) : o.status === 'done' ? (
          <>
            <h2 style={{ margin: '0 0 6px' }}>اتسلّم، بالهنا والشفا ☕</h2>
            <div style={{ color: 'var(--muted)', fontSize: 14 }}>نورتنا ونتمنى يعجبك!</div>
          </>
        ) : o.status === 'preparing' ? (
          <>
            <SteamCup />
            <div style={{ fontSize: 17, fontWeight: 700, color: '#fbbf24' }}>بنحضّر طلبك بكل حب دلوقتي...</div>
          </>
        ) : (
          <div style={{ fontSize: 16, fontWeight: 700 }}>استلمنا طلبك وهنبدأ تحضيره حالاً ✨</div>
        )}
      </div>

      {o.status !== 'done' && (
        <div className="card" style={{ textAlign: 'center' }}>
          {nf === 'on' ? (
            <div style={{ fontWeight: 700, color: '#4ade80' }}>✅ الإشعار متفعّل — هننبهك أول ما يجهز</div>
          ) : (
            <>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>عايز إشعار أول ما طلبك يجهز؟</div>
              <button onClick={enable}>🔔 فعّل الإشعار</button>
              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)' }}>
                {nf === 'no'
                  ? 'الإشعار مش متاح هنا. سيب الصفحة مفتوحة وهترن وتهتز لما يجهز.'
                  : 'على iPhone: ضيف الصفحة للشاشة الرئيسية الأول (Share ← Add to Home Screen).'}
              </div>
            </>
          )}
        </div>
      )}
    </main>
  );
}

const MENU_ITEMS = ['لاتيه', 'سبانيش لاتيه', 'إسبريسو', 'كابتشينو', 'ماتشا', 'كركديه مثلج', 'كرواسون', 'تشيز كيك'];

function CustomerOrder() {
  const initialTable = new URLSearchParams(location.search).get('table') || '';
  const [item, setItem] = useState('');
  const [name, setName] = useState('');
  const [tableNum, setTableNum] = useState(initialTable);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    if (!item.trim()) { setErr('اختار مشروب أو اكتب طلبك الأول'); return; }
    if (!name.trim()) { setErr('اكتب اسمك عشان نندهلك لما يجهز'); return; }
    setErr('');
    setBusy(true);
    const r = await api('/api/order', {
      method: 'POST',
      body: JSON.stringify({ item: item.trim(), name: name.trim(), table_num: tableNum.trim() }),
    });
    setBusy(false);
    if (r.ok && r.data?.id) {
      location.href = '/o/' + r.data.id;
    } else {
      setErr('حصل خطأ أثناء إرسال الطلب، جرب تاني' + (r.data?.error ? ` (${r.data.error})` : ''));
    }
  }

  return (
    <main>
      <div className="topbar">
        <div className="brand">
          <BrandIcon />
          <div>
            <h1>جاهز</h1>
            <p>اطلب من مكانك وتابع طلبك لحظة بلحظة</p>
          </div>
        </div>
        {tableNum && <span className="table-badge">ترابيزة {tableNum}</span>}
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>اختار طلبك</div>
        <div className="menu-grid">
          {MENU_ITEMS.map(m => (
            <button
              key={m}
              type="button"
              className={'menu-item ' + (item === m ? 'selected' : '')}
              onClick={() => setItem(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <input
          placeholder="أو اكتب طلب تاني بنفسك..."
          value={item}
          onChange={e => setItem(e.target.value)}
        />
      </div>

      <div className="card col">
        <div style={{ fontWeight: 700, fontSize: 15 }}>بياناتك</div>
        <input
          placeholder="الاسم (مثلاً: سيف)"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          inputMode="numeric"
          placeholder="رقم الترابيزة (اختياري)"
          value={tableNum}
          onChange={e => setTableNum(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
        />
        {err && <div className="err" style={{ marginBottom: 0 }}>{err}</div>}
        <button onClick={submit} disabled={busy}>
          {busy ? 'جاري إرسال الطلب...' : 'تأكيد الطلب ✓'}
        </button>
      </div>
    </main>
  );
}

function QR({ url }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(url, { width: 240, margin: 1 }).then(setSrc);
  }, [url]);
  return src ? <img src={src} width="185" height="185" alt="QR" style={{ display: 'block', borderRadius: 8 }} /> : null;
}

function Cashier() {
  const [pin, setPin] = useState(localStorage.pin || '');
  const [inp, setInp] = useState('');
  const [list, setList] = useState(null);
  const [codes, setCodes] = useState({});
  const [qrUrl, setQrUrl] = useState(null);
  const [qrTitle, setQrTitle] = useState('');
  const [qrTable, setQrTable] = useState('');
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('active');
  const [copied, setCopied] = useState(false);
  const [tableCount, setTableCount] = useState(() => Number(localStorage.tableCount || 6));
  const [tableResetAt, setTableResetAt] = useState(() => {
    try { return JSON.parse(localStorage.tableResetAt || '{}'); } catch { return {}; }
  });

  async function load(p = pin) {
    if (!p) return;
    const r = await api('/api/orders', {}, p);
    if (r.status === 401) {
      localStorage.removeItem('pin');
      setPin('');
      setErr('الرقم السري غلط');
      return;
    }
    if (r.ok && Array.isArray(r.data)) {
      setList(r.data);
      localStorage.pin = p;
      setErr('');
    } else {
      setErr('تعذر تحميل الطلبات (تأكد من تشغيل API)');
    }
  }

  useEffect(() => {
    if (!pin) return;
    const t = () => !document.hidden && load();
    t();
    const i = setInterval(t, 3000);
    return () => clearInterval(i);
  }, [pin]);

  function openMenuQr(t = qrTable) {
    const clean = t.trim();
    const u = location.origin + '/order' + (clean ? '?table=' + encodeURIComponent(clean) : '');
    setQrTitle(clean ? `QR الطلب — ترابيزة ${clean}` : 'QR المنيو والطلب للعملاء');
    setQrUrl(u);
  }

  function updateTableCount(delta) {
    const next = Math.max(1, Math.min(30, tableCount + delta));
    setTableCount(next);
    localStorage.tableCount = String(next);
  }

  async function resetTable(num) {
    await api('/api/status', { method: 'POST', body: JSON.stringify({ action: 'reset_table', table_num: String(num) }) }, pin);
    const next = { ...tableResetAt, [String(num)]: new Date().toISOString() };
    setTableResetAt(next);
    localStorage.tableResetAt = JSON.stringify(next);
    load();
  }

  async function st(id, status, code) {
    const r = await api('/api/status', { method: 'POST', body: JSON.stringify({ id, status, code }) }, pin);
    if (!r.ok) alert(r.data.error === 'wrong code' ? 'الكود غلط' : 'مش ممكن');
    load();
  }

  function logout() {
    localStorage.removeItem('pin');
    setPin('');
    setList(null);
    setErr('');
  }

  function copyLink(url) {
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (!pin) {
    return (
      <main style={{ paddingTop: 64 }}>
        <div className="card col" style={{ textAlign: 'center', padding: 28 }}>
          <BrandIcon centered />
          <h2 style={{ margin: 0 }}>لوحة الكاشير</h2>
          <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--muted)' }}>ادخل الرقم السري للمتابعة</p>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="الرقم السري"
            value={inp}
            onChange={e => setInp(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (setErr(''), setPin(inp))}
          />
          <button onClick={() => { setErr(''); setPin(inp); }}>دخول</button>
          {err && <div className="err" style={{ marginBottom: 0 }}>{err}</div>}
        </div>
      </main>
    );
  }

  const orders = Array.isArray(list) ? list : [];
  const receivedCount = orders.filter(o => o.status === 'received').length;
  const prepCount = orders.filter(o => o.status === 'preparing').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;
  const activeCount = receivedCount + prepCount + readyCount;

  const shown = orders.filter(o => {
    if (filter === 'active') return o.status !== 'done';
    if (filter === 'done') return o.status === 'done';
    return true;
  });

  const NEXT = { received: ['ابدأ التحضير', 'preparing'], preparing: ['جاهز ✓', 'ready'] };

  return (
    <main>
      <div className="topbar">
        <div className="brand">
          <BrandIcon />
          <div>
            <h1>جاهز</h1>
            <p>لوحة تحكم الكاشير</p>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="ghost" onClick={() => openMenuQr()}>QR المنيو</button>
          <button className="ghost" onClick={() => (location.href = '/admin')}>الإدارة</button>
          <button className="ghost" onClick={logout}>خروج</button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--text)' }}>{receivedCount}</div>
          <div className="stat-lbl">جديد</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: '#fbbf24' }}>{prepCount}</div>
          <div className="stat-lbl">بيتحضّر</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: '#4ade80' }}>{readyCount}</div>
          <div className="stat-lbl">جاهز للاستلام</div>
        </div>
      </div>

      {qrUrl && (
        <div className="card qr-box">
          <div className="row">
            <strong style={{ fontSize: 14 }}>{qrTitle}</strong>
            <button className="ghost" onClick={() => setQrUrl(null)}>إغلاق ✕</button>
          </div>
          {qrUrl.includes('/order') && (
            <div className="row" style={{ marginTop: 10 }}>
              <input
                inputMode="numeric"
                placeholder="رقم الترابيزة (اختياري لعمل QR مخصص للترابيزة)"
                value={qrTable}
                onChange={e => { setQrTable(e.target.value); openMenuQr(e.target.value); }}
              />
            </div>
          )}
          <div className="qr-frame"><QR url={qrUrl} /></div>
          <div style={{ fontSize: 12, color: 'var(--muted)', direction: 'ltr', marginBottom: 10 }}>
            {qrUrl}
          </div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="ghost" onClick={() => copyLink(qrUrl)}>{copied ? '✓ تم النسخ' : 'نسخ الرابط'}</button>
            <a href={qrUrl} target="_blank" rel="noreferrer"><button className="ghost">فتح الشاشة ↗</button></a>
          </div>
        </div>
      )}

      {err && <div className="err">{err}</div>}

      <div className="tabs">
        <button className={'tab ' + (filter === 'active' ? 'active' : '')} onClick={() => setFilter('active')}>
          النشطة ({activeCount})
        </button>
        <button className={'tab ' + (filter === 'tables' ? 'active' : '')} onClick={() => setFilter('tables')}>
          الترابيزات ({tableCount})
        </button>
        <button className={'tab ' + (filter === 'done' ? 'active' : '')} onClick={() => setFilter('done')}>
          المسلّمة ({orders.length - activeCount})
        </button>
        <button className={'tab ' + (filter === 'all' ? 'active' : '')} onClick={() => setFilter('all')}>
          الكل ({orders.length})
        </button>
      </div>

      {filter === 'tables' ? (
        <>
          <div className="card row" style={{ padding: '12px 16px' }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>عدد الترابيزات في المكان: {tableCount}</span>
            <div className="row" style={{ gap: 6 }}>
              <button className="ghost btn-sm" onClick={() => updateTableCount(-1)}>-</button>
              <button className="ghost btn-sm" onClick={() => updateTableCount(1)}>+</button>
            </div>
          </div>
          <div className="tables-grid">
            {Array.from({ length: tableCount }, (_, i) => String(i + 1)).map(tNum => {
              const resetIso = tableResetAt[tNum] || '';
              const tOrders = orders.filter(o => String(o.table_num || '') === tNum && (!resetIso || (o.created || '') > resetIso));
              const latest = tOrders[0];
              const isBusy = Boolean(latest);
              const isReady = latest?.status === 'ready';
              return (
                <div key={tNum} className={`table-card ${isReady ? 'is-ready' : isBusy ? 'is-busy' : ''}`}>
                  <div className="row">
                    <span className="table-num">ترابيزة {tNum}</span>
                    <span className={'tag ' + (latest ? latest.status : '')}>
                      {latest ? LABEL[latest.status] : 'متاحة'}
                    </span>
                  </div>
                  <div className="table-info">
                    {latest ? (
                      <>
                        <div style={{ color: 'var(--text)', fontWeight: 700 }}>{latest.item}</div>
                        <div>{latest.name || 'بدون اسم'}{tOrders.length > 1 ? ` (+${tOrders.length - 1})` : ''}</div>
                      </>
                    ) : (
                      'جاهزة لاستقبال عملاء جدد'
                    )}
                  </div>
                  <div className="table-actions">
                    <button className="ghost btn-sm" onClick={() => { setQrTable(tNum); openMenuQr(tNum); }}>
                      QR
                    </button>
                    {isBusy && (
                      <button className="btn-sm" onClick={() => resetTable(tNum)}>
                        تصفير ↻
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : shown.map(o => (
        <div className={`card order-card st-${o.status}`} key={o.id}>
          <div className="row">
            <div>
              <div className="order-title">
                {o.item}
                {o.name ? ` — ${o.name}` : ''}
                {o.table_num ? <span className="table-badge">ترابيزة {o.table_num}</span> : null}
              </div>
              <div className="order-meta">
                #{o.id}{o.created ? ` • ${fmtTime(o.created)}` : ''}
                {o.status === 'ready' && o.code ? ` • كود: ${o.code}` : ''}
              </div>
            </div>
            <span className={'tag ' + o.status}>{LABEL[o.status]}</span>
          </div>

          <div className="order-actions">
            <div className="row" style={{ gap: 6 }}>
              {NEXT[o.status] && (
                <button
                  className={o.status === 'preparing' ? 'ready-btn' : ''}
                  onClick={() => st(o.id, NEXT[o.status][1])}
                >
                  {NEXT[o.status][0]}
                </button>
              )}
              {o.status === 'ready' && (
                <div className="row" style={{ gap: 6 }}>
                  <input
                    style={{ width: 105, padding: '8px 10px' }}
                    inputMode="numeric"
                    placeholder="كود العميل"
                    value={codes[o.id] || ''}
                    onChange={e => setCodes({ ...codes, [o.id]: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && st(o.id, 'done', codes[o.id])}
                  />
                  <button onClick={() => st(o.id, 'done', codes[o.id])}>تسليم</button>
                </div>
              )}
            </div>

            <div className="links">
              <a href={'/o/' + o.id} target="_blank" rel="noreferrer">شاشة العميل ↗</a>
              <a href="#" onClick={e => { e.preventDefault(); setQrTitle('QR متابعة الطلب'); setQrUrl(location.origin + '/o/' + o.id); }}>QR</a>
            </div>
          </div>
        </div>
      ))}

      {filter !== 'tables' && list && !shown.length && (
        <div className="card empty">
          {orders.length ? 'مفيش طلبات في القسم ده' : 'مفيش طلبات لسه — اعرض QR المنيو للعملاء من فوق'}
        </div>
      )}
    </main>
  );
}

function Admin() {
  const [pin, setPin] = useState(localStorage.adminPin || '');
  const [inp, setInp] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState(false);
  const tableCount = Number(localStorage.tableCount || 6);
  const tableResetAt = (() => {
    try { return JSON.parse(localStorage.tableResetAt || '{}'); } catch { return {}; }
  })();

  async function load(p = pin) {
    if (!p) return;
    const r = await api('/api/orders', {}, null, p);
    if (r.status === 401) {
      localStorage.removeItem('adminPin');
      setPin('');
      setErr('كلمة سر الإدارة غلط');
      return;
    }
    if (r.ok && Array.isArray(r.data)) {
      setList(r.data);
      localStorage.adminPin = p;
      setErr('');
    } else {
      setErr('تعذر تحميل البيانات');
    }
  }

  useEffect(() => {
    if (!pin) return;
    const t = () => !document.hidden && load();
    t();
    const i = setInterval(t, 3000);
    return () => clearInterval(i);
  }, [pin]);

  async function clearAll() {
    setBusy(true);
    const r = await api('/api/status', { method: 'POST', body: JSON.stringify({ action: 'clear_all' }) }, null, pin);
    setBusy(false);
    setConfirmClear(false);
    if (r.ok) {
      localStorage.removeItem('tableResetAt');
      setList([]);
    } else {
      setErr('تعذر مسح الطلبات');
    }
  }

  function logoutAdmin() {
    localStorage.removeItem('adminPin');
    setPin('');
    setList(null);
    setErr('');
  }

  if (!pin) {
    return (
      <main style={{ paddingTop: 64 }}>
        <div className="card col" style={{ textAlign: 'center', padding: 28 }}>
          <BrandIcon centered />
          <h2 style={{ margin: 0 }}>لوحة الإدارة</h2>
          <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--muted)' }}>ادخل الرقم السري للمتابعة</p>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="الرقم السري"
            value={inp}
            onChange={e => setInp(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (setErr(''), setPin(inp))}
          />
          <button onClick={() => { setErr(''); setPin(inp); }}>دخول</button>
          {err && <div className="err" style={{ marginBottom: 0 }}>{err}</div>}
        </div>
      </main>
    );
  }

  const orders = Array.isArray(list) ? list : [];
  const activeOrders = orders.filter(o => o.status !== 'done');
  const doneOrders = orders.filter(o => o.status === 'done');

  const itemCounts = {};
  for (const o of orders) {
    const k = o.item || 'طلب';
    itemCounts[k] = (itemCounts[k] || 0) + 1;
  }
  const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxItemCount = topItems[0]?.[1] || 1;

  const tables = Array.from({ length: tableCount }, (_, i) => String(i + 1)).map(tNum => {
    const resetIso = tableResetAt[tNum] || '';
    const tOrders = orders.filter(o => String(o.table_num || '') === tNum && (!resetIso || (o.created || '') > resetIso));
    return { tNum, latest: tOrders[0] || null };
  });
  const busyTablesCount = tables.filter(t => t.latest).length;

  return (
    <main>
      <div className="topbar">
        <div className="brand">
          <BrandIcon />
          <div>
            <h1>الإدارة</h1>
            <p>ملخص التشغيل اليومي</p>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="ghost" onClick={() => (location.href = '/')}>العودة للكاشير</button>
          <button className="ghost" onClick={logoutAdmin}>خروج</button>
        </div>
      </div>

      {err && <div className="err">{err}</div>}

      <div className="kpi-grid">
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--accent-2)' }}>{orders.length}</div>
          <div className="stat-lbl">إجمالي طلبات اليوم</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: '#fbbf24' }}>{activeOrders.length}</div>
          <div className="stat-lbl">طلبات شغالة الآن</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: '#4ade80' }}>{doneOrders.length}</div>
          <div className="stat-lbl">طلبات اتسلّمت</div>
        </div>
        <div className="stat">
          <div className="stat-num" style={{ color: 'var(--text)' }}>{busyTablesCount} / {tableCount}</div>
          <div className="stat-lbl">ترابيزات مشغولة</div>
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>حالة الترابيزات</div>
        <div className="table-pills">
          {tables.map(({ tNum, latest }) => (
            <span
              key={tNum}
              className={'table-pill ' + (latest?.status === 'ready' ? 'ready' : latest ? 'busy' : '')}
            >
              ترابيزة {tNum}: {latest ? LABEL[latest.status] : 'متاحة'}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>الأصناف الأكثر طلباً</div>
        {topItems.length ? topItems.map(([name, count]) => (
          <div className="bar-row" key={name}>
            <div className="row" style={{ fontSize: 13 }}>
              <span style={{ fontWeight: 600 }}>{name}</span>
              <span style={{ color: 'var(--muted)' }}>{count} طلب</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${Math.round((count / maxItemCount) * 100)}%` }} />
            </div>
          </div>
        )) : (
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>مفيش طلبات مسجلة لسه</div>
        )}
      </div>

      <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.28)' }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>نهاية اليوم وبداية يوم جديد</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
          هيمسح كل الطلبات من قاعدة البيانات ويصفّر كل الترابيزات عشان تبدأوا من الصفر.
        </div>
        {!confirmClear ? (
          <button className="danger" onClick={() => setConfirmClear(true)} disabled={busy}>
            تصفير اليوم ومسح كل الطلبات
          </button>
        ) : (
          <div className="row" style={{ gap: 8 }}>
            <button className="danger" onClick={clearAll} disabled={busy}>
              {busy ? 'جاري المسح...' : 'تأكيد المسح النهائي ✓'}
            </button>
            <button className="ghost" onClick={() => setConfirmClear(false)} disabled={busy}>
              إلغاء
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>سجل الطلبات ({orders.length})</div>
        {orders.length ? orders.map(o => (
          <div key={o.id} className="row" style={{ padding: '8px 0', borderBottom: '1px dashed rgba(245, 208, 169, 0.1)', fontSize: 13 }}>
            <div>
              <strong>{o.item}</strong>{o.name ? ` — ${o.name}` : ''}
              {o.table_num ? <span className="table-badge">ترابيزة {o.table_num}</span> : null}
            </div>
            <div className="row" style={{ gap: 8 }}>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtTime(o.created)}</span>
              <span className={'tag ' + o.status}>{LABEL[o.status]}</span>
            </div>
          </div>
        )) : (
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>السجل فاضي (0 طلبات)</div>
        )}
      </div>
    </main>
  );
}

export default function App() {
  const m = location.pathname.match(/^\/o\/([a-z0-9]+)/i);
  const isOrder = location.pathname === '/order' || location.pathname === '/order/';
  const isAdmin = location.pathname === '/admin' || location.pathname === '/admin/';
  return (
    <>
      <style>{css}</style>
      <div className="bg-canvas" />
      <div className="bg-grid" />
      {m ? <Customer id={m[1]} /> : isOrder ? <CustomerOrder /> : isAdmin ? <Admin /> : <Cashier />}
    </>
  );
}
