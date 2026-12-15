/* Pricing Evaluator + My Stack tracker
 *
 * Public tab: "What's My Collection Worth?"
 * - Retail/melt estimates ONLY. Never wholesale or Buy Desk rates.
 * - CPG values, when connected, must be labeled "CPG Price" with a link to
 *   greysheet.com/prices and shown only for coins in the user's collection.
 * - Estimate only, not an offer. Final value after in-person verification.
 *
 * My Stack (login-verified):
 * - Personal stack inventory for stackers: pieces, quantity, cost basis,
 *   live melt value, gain/loss, ounces by metal, CSV export.
 * - Auth + storage via Supabase (magic-link email login, Postgres with
 *   row-level security so each stacker sees only their own stack).
 *   Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel to activate.
 *   Schema + setup: docs/stack-tracker-supabase.sql
 * - Until those env vars are set, My Stack runs in preview mode on
 *   localStorage so the tab can be reviewed end to end.
 */
import { useEffect, useMemo, useState } from 'react';
import { Calculator, Coins, Lock, LogOut, Plus, Trash2, Download, ShieldCheck } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const AUTH_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Common bullion presets: fine troy ounces of metal content.
const PRESETS = [
  { name: 'American Silver Eagle 1 oz', metal: 'silver', oz: 1 },
  { name: 'Silver Maple Leaf 1 oz', metal: 'silver', oz: 1 },
  { name: 'Silver Round / Bar 1 oz', metal: 'silver', oz: 1 },
  { name: 'Silver Bar 10 oz', metal: 'silver', oz: 10 },
  { name: 'Silver Kilo Bar (32.15 oz)', metal: 'silver', oz: 32.1507 },
  { name: 'Morgan / Peace Dollar (90%)', metal: 'silver', oz: 0.7734 },
  { name: '90% Junk Silver — $1 face', metal: 'silver', oz: 0.715 },
  { name: 'American Gold Eagle 1 oz', metal: 'gold', oz: 1 },
  { name: 'Gold Maple Leaf 1 oz', metal: 'gold', oz: 1 },
  { name: 'Gold Bar 1 oz', metal: 'gold', oz: 1 },
  { name: 'Gold 1/2 oz', metal: 'gold', oz: 0.5 },
  { name: 'Gold 1/4 oz', metal: 'gold', oz: 0.25 },
  { name: 'Gold 1/10 oz', metal: 'gold', oz: 0.1 },
  { name: 'Gold Bar 1 gram', metal: 'gold', oz: 0.03215 },
  { name: 'Platinum Eagle 1 oz', metal: 'platinum', oz: 1 },
  { name: 'Copper Round 1 oz', metal: 'copper', oz: 1 },
];

const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

function meltValue(item, spotPrices) {
  if (item.metal === 'copper') return 0; // copper priced by piece, not melt
  const spot = spotPrices[item.metal] || 0;
  return spot * item.oz * item.qty;
}

/* ---------- Supabase REST helpers (no SDK dependency) ---------- */
async function supabaseFetch(path, options = {}, accessToken) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Supabase request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export default function PricingEvaluator({ spotPrices }) {
  const [mode, setMode] = useState('evaluator'); // 'evaluator' | 'stack'

  /* ----- public evaluator state ----- */
  const [presetIdx, setPresetIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [customName, setCustomName] = useState('');
  const [customMetal, setCustomMetal] = useState('silver');
  const [customOz, setCustomOz] = useState('');
  const [collection, setCollection] = useState([]);

  const collectionTotal = useMemo(
    () => collection.reduce((sum, item) => sum + meltValue(item, spotPrices), 0),
    [collection, spotPrices]
  );

  const addPreset = () => {
    const p = PRESETS[presetIdx];
    setCollection((c) => [...c, { ...p, qty: Math.max(1, Number(qty) || 1), id: Date.now() }]);
  };

  const addCustom = () => {
    const oz = parseFloat(customOz);
    if (!customName.trim() || !(oz > 0)) return;
    setCollection((c) => [
      ...c,
      { name: customName.trim(), metal: customMetal, oz, qty: 1, id: Date.now() },
    ]);
    setCustomName('');
    setCustomOz('');
  };

  /* ----- My Stack auth state ----- */
  const [user, setUser] = useState(null); // { email, accessToken }
  const [email, setEmail] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [stack, setStack] = useState([]);
  const [form, setForm] = useState({ name: '', metal: 'silver', oz: '1', qty: '1', cost: '' });

  // Restore session: Supabase magic link returns tokens in the URL hash.
  useEffect(() => {
    if (!AUTH_CONFIGURED) return;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token');
    if (accessToken) {
      supabaseFetch('/auth/v1/user', {}, accessToken)
        .then((u) => {
          setUser({ email: u.email, accessToken });
          localStorage.setItem('syg-stack-session', JSON.stringify({ email: u.email, accessToken }));
          window.location.hash = 'worth';
        })
        .catch(() => setAuthMsg('That login link expired — request a fresh one below.'));
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem('syg-stack-session') || 'null');
      if (saved?.accessToken) setUser(saved);
    } catch { /* no saved session */ }
  }, []);

  // Load stack: Supabase when logged in, localStorage in preview mode.
  useEffect(() => {
    if (AUTH_CONFIGURED && user) {
      supabaseFetch('/rest/v1/stack_items?select=*&order=created_at.asc', {}, user.accessToken)
        .then((rows) =>
          setStack(rows.map((r) => ({ ...r, oz: Number(r.oz), qty: Number(r.qty), cost: Number(r.cost || 0) })))
        )
        .catch(() => setAuthMsg('Could not load your stack — try signing in again.'));
    } else if (!AUTH_CONFIGURED) {
      try {
        setStack(JSON.parse(localStorage.getItem('syg-my-stack-preview') || '[]'));
      } catch { setStack([]); }
    }
  }, [user]);

  const persistPreview = (next) => {
    setStack(next);
    localStorage.setItem('syg-my-stack-preview', JSON.stringify(next));
  };

  const sendMagicLink = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    try {
      await supabaseFetch('/auth/v1/otp', {
        method: 'POST',
        body: JSON.stringify({ email, create_user: true }),
      });
      setAuthMsg('Check your email — we sent you a secure login link. No password needed.');
    } catch {
      setAuthMsg('Could not send the login link. Double-check the email and try again.');
    }
  };

  const signOut = () => {
    setUser(null);
    setStack([]);
    localStorage.removeItem('syg-stack-session');
  };

  const addStackItem = async (e) => {
    e.preventDefault();
    const item = {
      name: form.name.trim(),
      metal: form.metal,
      oz: parseFloat(form.oz) || 0,
      qty: Math.max(1, parseInt(form.qty, 10) || 1),
      cost: parseFloat(form.cost) || 0, // total cost basis for the line
    };
    if (!item.name || item.oz <= 0) return;
    if (AUTH_CONFIGURED && user) {
      const [row] = await supabaseFetch(
        '/rest/v1/stack_items',
        { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(item) },
        user.accessToken
      );
      setStack((s) => [...s, { ...row, oz: Number(row.oz), qty: Number(row.qty), cost: Number(row.cost || 0) }]);
    } else {
      persistPreview([...stack, { ...item, id: Date.now() }]);
    }
    setForm({ name: '', metal: 'silver', oz: '1', qty: '1', cost: '' });
  };

  const removeStackItem = async (id) => {
    if (AUTH_CONFIGURED && user) {
      await supabaseFetch(`/rest/v1/stack_items?id=eq.${id}`, { method: 'DELETE' }, user.accessToken);
      setStack((s) => s.filter((i) => i.id !== id));
    } else {
      persistPreview(stack.filter((i) => i.id !== id));
    }
  };

  const stackTotals = useMemo(() => {
    const byMetal = {};
    let value = 0;
    let cost = 0;
    for (const item of stack) {
      byMetal[item.metal] = (byMetal[item.metal] || 0) + item.oz * item.qty;
      value += meltValue(item, spotPrices);
      cost += item.cost || 0;
    }
    return { byMetal, value, cost, gain: value - cost };
  }, [stack, spotPrices]);

  const exportCsv = () => {
    const rows = [
      ['Name', 'Metal', 'Oz each', 'Qty', 'Total oz', 'Cost basis', 'Melt value'],
      ...stack.map((i) => [
        i.name, i.metal, i.oz, i.qty, (i.oz * i.qty).toFixed(4),
        (i.cost || 0).toFixed(2), meltValue(i, spotPrices).toFixed(2),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-stack.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    'w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-primary';

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">
          What&apos;s My Collection Worth?
        </h1>
        <p className="mt-3 text-text-main/70 max-w-2xl mx-auto">
          We look up every piece of bullion and coin — so you don&apos;t just get melt price
          on a piece that might have value 10 times higher.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm font-bold">
          <span className="border border-border rounded-full px-4 py-1.5">Gold {money(spotPrices.gold)}</span>
          <span className="border border-border rounded-full px-4 py-1.5">Silver {money(spotPrices.silver)}</span>
          <span className="border border-border rounded-full px-4 py-1.5">Platinum {money(spotPrices.platinum)}</span>
        </div>
      </div>

      <div className="flex justify-center gap-2 mb-8">
        <button
          onClick={() => setMode('evaluator')}
          className={`px-5 py-2.5 rounded-full font-black uppercase tracking-widest text-sm border ${
            mode === 'evaluator' ? 'bg-primary text-background border-primary' : 'border-border hover:border-primary'
          }`}
        >
          <Calculator size={16} className="inline mr-2 -mt-0.5" /> Evaluator
        </button>
        <button
          onClick={() => setMode('stack')}
          className={`px-5 py-2.5 rounded-full font-black uppercase tracking-widest text-sm border ${
            mode === 'stack' ? 'bg-primary text-background border-primary' : 'border-border hover:border-primary'
          }`}
        >
          <Coins size={16} className="inline mr-2 -mt-0.5" /> My Stack
        </button>
      </div>

      {mode === 'evaluator' && (
        <div className="space-y-6">
          <section className="border border-border rounded-2xl p-6">
            <h2 className="font-black uppercase tracking-widest mb-4">1 · Add your pieces</h2>
            <div className="grid md:grid-cols-[1fr_110px_auto] gap-3">
              <select value={presetIdx} onChange={(e) => setPresetIdx(Number(e.target.value))} className={inputCls}>
                {PRESETS.map((p, i) => (
                  <option key={p.name} value={i}>{p.name}</option>
                ))}
              </select>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className={inputCls} aria-label="Quantity" />
              <button onClick={addPreset} className="bg-primary text-background font-black uppercase tracking-widest px-6 py-2.5 rounded-lg">
                <Plus size={16} className="inline mr-1 -mt-0.5" /> Add
              </button>
            </div>
            <div className="grid md:grid-cols-[1fr_140px_140px_auto] gap-3 mt-3">
              <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Custom piece — e.g. 1887 Morgan, estate coin…" className={inputCls} />
              <select value={customMetal} onChange={(e) => setCustomMetal(e.target.value)} className={inputCls}>
                <option value="silver">Silver</option>
                <option value="gold">Gold</option>
                <option value="platinum">Platinum</option>
                <option value="copper">Copper</option>
              </select>
              <input type="number" step="0.0001" min="0" value={customOz} onChange={(e) => setCustomOz(e.target.value)} placeholder="Fine oz" className={inputCls} />
              <button onClick={addCustom} className="border border-primary text-primary font-black uppercase tracking-widest px-6 py-2.5 rounded-lg">
                Add custom
              </button>
            </div>
            <p className="text-xs text-text-main/60 mt-3">
              Melt calculator built in: fine troy ounces × live spot. Numismatic pieces can be worth
              far more than melt — that&apos;s what the in-person look-up is for.
            </p>
          </section>

          <section className="border border-border rounded-2xl p-6">
            <h2 className="font-black uppercase tracking-widest mb-4">2 · Your collection</h2>
            {collection.length === 0 ? (
              <p className="text-text-main/60 text-sm">Nothing added yet — add a piece above to see its melt value.</p>
            ) : (
              <>
                {collection.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2.5 border-b border-border text-sm">
                    <span>{item.name} <span className="text-text-main/50">× {item.qty}</span></span>
                    <span className="flex items-center gap-3">
                      <strong>{item.metal === 'copper' ? 'Priced by piece' : money(meltValue(item, spotPrices))}</strong>
                      <button onClick={() => setCollection((c) => c.filter((i) => i.id !== item.id))} aria-label="Remove">
                        <Trash2 size={16} />
                      </button>
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-4 font-black text-lg">
                  <span>Estimated melt value</span>
                  <span>{money(collectionTotal)}</span>
                </div>
              </>
            )}
            <p className="text-xs text-text-main/60 mt-3">
              Estimate only — not an offer. Retail and collector value can exceed melt.
              Final value after in-person verification: acid, weight, XRF, and Sigma Precious
              Metal Verifier PRO testing through sealed packaging.
            </p>
          </section>

          <section className="rounded-2xl p-6 bg-surface border border-primary/40 text-center">
            <h2 className="font-black uppercase tracking-widest mb-2">3 · Get a real number</h2>
            <p className="text-sm text-text-main/70 mb-4">
              Text <strong>Gold</strong> to <strong>510.999.GOLD</strong> (510.999.4653) to sell your
              gold or silver today. We buy, sell and consign gold, silver and other precious
              metals for top dollar — Boston, Providence, Plymouth, Fall River, New Bedford, Worcester.
            </p>
            <a href="sms:5109994653?&body=Gold" className="inline-block bg-primary text-background font-black uppercase tracking-widest px-8 py-3 rounded-lg">
              Text us your list
            </a>
          </section>
        </div>
      )}

      {mode === 'stack' && (
        <div className="space-y-6">
          {!AUTH_CONFIGURED && (
            <p className="text-sm border border-border rounded-xl px-4 py-3 text-text-main/70">
              <Lock size={14} className="inline mr-2 -mt-0.5" />
              Preview mode — your stack is saved on this device only. Verified login
              (email magic link, private per-stacker storage) activates once the
              Supabase keys are set in Vercel.
            </p>
          )}

          {AUTH_CONFIGURED && !user && (
            <section className="border border-border rounded-2xl p-6 max-w-md mx-auto text-center">
              <ShieldCheck size={36} className="mx-auto mb-3 text-primary" />
              <h2 className="font-black uppercase tracking-widest mb-2">Track your stack</h2>
              <p className="text-sm text-text-main/70 mb-4">
                Log in to keep your personal stack inventory — what you own, what you paid,
                and what it&apos;s worth at live spot. Private to you.
              </p>
              <form onSubmit={sendMagicLink} className="space-y-3">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputCls} required />
                <button type="submit" className="w-full bg-primary text-background font-black uppercase tracking-widest px-6 py-3 rounded-lg">
                  Email me a login link
                </button>
              </form>
              {authMsg && <p className="text-sm mt-3">{authMsg}</p>}
            </section>
          )}

          {(!AUTH_CONFIGURED || user) && (
            <>
              <section className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                {[
                  ['Stack value (melt)', money(stackTotals.value)],
                  ['Cost basis', money(stackTotals.cost)],
                  ['Gain / loss', `${stackTotals.gain >= 0 ? '+' : ''}${money(stackTotals.gain)}`],
                  ['Pieces', String(stack.reduce((n, i) => n + i.qty, 0))],
                ].map(([label, value]) => (
                  <div key={label} className="border border-border rounded-2xl p-4">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-text-main/60">{label}</div>
                    <div className="text-xl font-black mt-1">{value}</div>
                  </div>
                ))}
              </section>

              {Object.keys(stackTotals.byMetal).length > 0 && (
                <p className="text-sm text-center text-text-main/70">
                  {Object.entries(stackTotals.byMetal)
                    .map(([metal, oz]) => `${oz.toFixed(2)} oz ${metal}`)
                    .join(' · ')}
                </p>
              )}

              <section className="border border-border rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-black uppercase tracking-widest">
                    My stack{user ? ` — ${user.email}` : ''}
                  </h2>
                  <span className="flex gap-2">
                    {stack.length > 0 && (
                      <button onClick={exportCsv} className="text-sm font-bold border border-border rounded-lg px-3 py-1.5">
                        <Download size={14} className="inline mr-1 -mt-0.5" /> CSV
                      </button>
                    )}
                    {user && (
                      <button onClick={signOut} className="text-sm font-bold border border-border rounded-lg px-3 py-1.5">
                        <LogOut size={14} className="inline mr-1 -mt-0.5" /> Sign out
                      </button>
                    )}
                  </span>
                </div>

                <form onSubmit={addStackItem} className="grid md:grid-cols-[1fr_120px_90px_80px_120px_auto] gap-3 mb-5">
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Piece — e.g. 2026 ASE" className={inputCls} required />
                  <select value={form.metal} onChange={(e) => setForm({ ...form, metal: e.target.value })} className={inputCls}>
                    <option value="silver">Silver</option>
                    <option value="gold">Gold</option>
                    <option value="platinum">Platinum</option>
                    <option value="copper">Copper</option>
                  </select>
                  <input type="number" step="0.0001" min="0" value={form.oz} onChange={(e) => setForm({ ...form, oz: e.target.value })} placeholder="Oz each" className={inputCls} aria-label="Fine ounces each" />
                  <input type="number" min="1" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} placeholder="Qty" className={inputCls} aria-label="Quantity" />
                  <input type="number" step="0.01" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="Paid ($ total)" className={inputCls} aria-label="Total cost basis" />
                  <button type="submit" className="bg-primary text-background font-black uppercase tracking-widest px-5 py-2.5 rounded-lg">
                    <Plus size={16} className="inline mr-1 -mt-0.5" /> Add
                  </button>
                </form>

                {stack.length === 0 ? (
                  <p className="text-text-main/60 text-sm">Your stack is empty — add your first piece above.</p>
                ) : (
                  stack.map((item) => {
                    const value = meltValue(item, spotPrices);
                    const gain = value - (item.cost || 0);
                    return (
                      <div key={item.id} className="flex items-center justify-between py-2.5 border-b border-border text-sm">
                        <span>
                          {item.name} <span className="text-text-main/50">× {item.qty} · {(item.oz * item.qty).toFixed(2)} oz {item.metal}</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="text-right">
                            <strong>{item.metal === 'copper' ? '—' : money(value)}</strong>
                            {item.cost > 0 && (
                              <span className={`block text-xs ${gain >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {gain >= 0 ? '+' : ''}{money(gain)} vs {money(item.cost)} paid
                              </span>
                            )}
                          </span>
                          <button onClick={() => removeStackItem(item.id)} aria-label="Remove">
                            <Trash2 size={16} />
                          </button>
                        </span>
                      </div>
                    );
                  })
                )}
                <p className="text-xs text-text-main/60 mt-3">
                  Values at live spot melt. Collector/retail value can exceed melt — text
                  <strong> Gold</strong> to 510.999.GOLD when you want a real number on any piece.
                </p>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
