/* Stay Booked: the screens. */
(function () {
  'use strict';
  const { MONTHS, peso, signed, shortDay, longDay, monthName, counts, val, sum, isIncome, isCost, r2 } = window.SB;
  const API = String(window.STAY_BOOKED_LINK || '').trim(), READY = /^https?:\/\/\S+$/.test(API);

  // ---------- Drawing ----------
  class Raw { constructor(s) { this.s = s; } }
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const out = v => (v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v));
  /** Everything put into a template is made safe first, so text from emails or entries can never run as code. */
  const h = (t, ...v) => new Raw(t.reduce((a, s, i) => a + out(v[i - 1]) + s));
  const raw = s => new Raw(s);

  function morph(a, b) {
    const A = [...a.childNodes], B = [...b.childNodes];
    B.forEach((n, i) => {
      const o = A[i];
      if (!o) a.append(n);
      else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (n.nodeType === 1 && o.getAttribute('data-k') !== n.getAttribute('data-k'))) o.replaceWith(n);
      else if (n.nodeType === 3) { if (o.data !== n.data) o.data = n.data; }
      else if (n.nodeType === 1) {
        for (const x of [...o.attributes]) if (!n.hasAttribute(x.name)) o.removeAttribute(x.name);
        for (const x of n.attributes) if (o.getAttribute(x.name) !== x.value) o.setAttribute(x.name, x.value);
        if (o.nodeName === 'INPUT') { if (o.type === 'checkbox') o.checked = n.hasAttribute('checked'); else if (o.type !== 'file' && o.value !== (n.getAttribute('value') || '')) o.value = n.getAttribute('value') || ''; }
        if (!o.hasAttribute('data-keep')) morph(o, n);
        if (o.nodeName === 'SELECT') { const s = n.querySelector('[selected]'); if (s && o.value !== s.value) o.value = s.value; }
      }
    });
    A.slice(B.length).forEach(n => n.remove());
  }

  const IC = {
    'Association dues': 'M5 21V4h9v17M14 10h5v11M3 21h18M8.5 8h2M8.5 12h2M8.5 16h2', Miscellaneous: 'M6 8h12l1 13H5L6 8zM9 8V6a3 3 0 0 1 6 0v2', 'Management fee': 'M6 18L18 6M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', Electricity: 'M13 3L5 14h6l-1 7 8-11h-6l1-7z', Cleaning: 'M14 4l-2 9M6 13h10l2 8H4l2-8zM9 17v4M13 17v4', Wifi: 'M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M10 17a3 3 0 0 1 4 0', Laundry: 'M5 3h14v18H5zM12 17.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 6h2', Airbnb: 'M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-8v6M6.5 13a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', Water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', Other: 'M12 5v14M5 12h14',
    home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', chat: 'M4 5h16v11H9l-5 4z', more: 'M5 12h.01M12 12h.01M19 12h.01', down: 'M6 9l6 6 6-6', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', tick: 'M5 12.5l4.5 4.5L19 7.5', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4', doc: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6', cloud: 'M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7-1A4.5 4.5 0 0 1 17 18z', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', cal: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', cash: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', swap: 'M4 8h14l-4-4M20 16H6l4 4'
  };
  IC.Rent = IC.home; IC['From owner'] = IC['Sent to owner'] = IC['Paid back'] = IC['Balance adjustment'] = IC.swap;
  const svg = (n, s = 20, w = 1.8) => raw(`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n] || IC.Other}"></path></svg>`);
  const ico = n => h`<span class="ico">${svg(n)}</span>`, chev = () => h`<span class="soft">${svg('right', 18)}</span>`;
  const at = (a, arg) => raw(` data-do="${a}"` + (arg === undefined ? '' : ` data-arg="${esc(arg)}"`));
  const seg = (labels, cur, act) => { const n = labels.length, i = Math.max(0, labels.findIndex(l => l[0] === cur)); return h`<div class="seg" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><i aria-hidden="true" style="width:calc((100% - 6px) / ${n});transform:translateX(${i * 100}%)"></i>${labels.map(([k, l]) => h`<button${at(act, k)} aria-pressed="${String(k === cur)}">${l}</button>`)}</div>`; };
  const chips = (list, cur, act) => h`<div class="chips">${list.map(([k, l]) => h`<button class="chip tap"${at(act, k)} aria-pressed="${String(k === cur)}">${l}</button>`)}</div>`;
  const field = (label, bind, value, more = '', ph = '') => h`<label class="fld">${label}<input data-in="${bind}" value="${value}" placeholder="${ph}" ${raw(more || 'autocomplete="off"')}></label>`;
  const btn = (label, act, arg, cls = '') => h`<button class="tap main ${cls}"${at(act, arg)}>${label}</button>`;
  const busyBtn = (label, act, cls = '') => h`<button class="tap main ${cls}"${at(act)} ${S.busy ? raw('disabled') : ''}>${S.busy ? h`<span class="spin"></span>` : ''}<span>${label}</span></button>`;

  // ---------- What the app remembers ----------
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('sb.' + k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('sb.' + k) : localStorage.setItem('sb.' + k, JSON.stringify(v)); } catch (e) { /* storage is full or off */ } } };
  let DB = store.get('data'), token = store.get('token'), box = [];
  const localDay = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const S = { auth: token ? '' : 'in', a: { name: '', email: store.get('email') || '', pin: '', code: '' }, err: '', busy: false, lights: false, tab: 0, page: '', unit: store.get('unit') || '', month: localDay().slice(0, 7), open: '', last: 'Income', q: '', f: 'all', inbox: 'all', draft: null, sheet: false, ask: null, form: {}, pick: {}, soa: { unit: '', period: '', list: true, by: store.get('by') || '' }, soaOpen: false, view: null, cover: false, dates: null, billEdit: false, off: false };

  // Entries waiting to be sent live in the phone's own database until the Sheet has them.
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open('stay-booked', 1); r.onupgradeneeded = () => r.result.createObjectStore('box', { keyPath: 'n', autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await idb(); try { return await new Promise((ok, no) => { const t = d.transaction('box', mode), r = fn(t.objectStore('box')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };

  async function api(action, body, noToken) {
    if (!READY) throw Object.assign(new Error('The app is not connected yet. Finish Part 3 of the setup guide.'), { said: true });
    const stopper = new AbortController(), timer = setTimeout(() => stopper.abort(), 90000); let j;
    try {
      const r = await fetch(API, { method: 'POST', body: JSON.stringify({ ...body, action, token: noToken ? undefined : token }), signal: stopper.signal });
      j = await r.json();
    } catch (e) { throw Object.assign(new Error('No internet connection. Try again when you’re back online.'), { net: true }); } finally { clearTimeout(timer); }
    if (!j.ok) { if (j.code === 'SIGNIN') lock(); throw Object.assign(new Error(j.error), { said: true, code: j.code }); }
    return j.data;
  }

  function lock() { token = null; store.set('token', null); S.auth = 'in'; S.sheet = false; S.page = ''; S.err = 'Please sign in again.'; paint(); }

  let ver = 0;
  async function refresh() {
    if (!token) return;
    const v = ver, t = token;
    try {
      const d = await api('data');
      if (t !== token) return;
      if (v !== ver) return refresh();
      DB = d; store.set('data', d); S.off = false; fixUnit();
    } catch (e) { if (e.net) S.off = true; else if (e.code !== 'SIGNIN') say(e.message); }
    paint();
  }
  function fixUnit() { if (!DB) return; const ids = DB.units.map(u => u.id); if (S.unit !== 'all' && !ids.includes(S.unit)) S.unit = ids[0] || ''; if (S.unit === 'all' && ids.length < 2) S.unit = ids[0] || ''; if (!ids.includes(S.soa.unit)) S.soa.unit = ids[0] || ''; }

  let sending = false;
  async function flush() {
    if (sending || !token || !DB) return;
    sending = true;
    try {
      while (true) {
        const it = box.find(x => x.email === DB.me.email && !x.error);
        if (!it) break;
        try {
          const r = await api(it.kind === 'delete' ? 'deleteEntry' : 'saveEntry', it.body);
          ver++;
          if (it.kind === 'delete') DB.entries = DB.entries.filter(e => e.id !== it.body.id);
          else { const ids = r.entries.map(e => e.id); DB.entries = DB.entries.filter(e => !ids.includes(e.id)).concat(r.entries); if (it.body.mail) DB.inbox.forEach(m => { if (m.id === it.body.mail) m.done = true; }); }
          store.set('data', DB); await tx('readwrite', s => s.delete(it.n)); box = box.filter(x => x !== it); S.off = false; paint();
        } catch (e) {
          if (e.net) { S.off = true; break; }
          if (e.code === 'SIGNIN') break;
          it.error = e.said ? e.message : 'Could not save. Try again.'; if (it.n) await tx('readwrite', s => s.put(it)); say(it.error); paint();
        }
      }
    } finally { sending = false; paint(); }
  }
  async function queue(kind, body, local) {
    const it = { kind, body, local, email: DB.me.email };
    try { it.n = await tx('readwrite', s => s.add(it)); } catch (e) { it.n = 0; }
    box.push(it); paint(); flush();
  }

  // ---------- Sums ----------
  let seenKey = '', seenList = [];
  function entries() {
    const mine = box.filter(b => DB && b.email === DB.me.email), key = DB.entries.length + '|' + ver + '|' + mine.map(b => b.n + b.kind + (b.error || '')).join() + '|' + (DB.stamp || '');
    if (key === seenKey && seenList.src === DB.entries) return seenList;
    const m = new Map(DB.entries.map(e => [e.id, e]));
    mine.forEach(b => { if (b.kind === 'delete') m.delete(b.body.id); else b.local.forEach(e => m.set(e.id, { ...e, waiting: true })); });
    seenKey = key; seenList = [...m.values()]; seenList.src = DB.entries; return seenList;
  }
  const inUnit = (e, u = S.unit) => u === 'all' || e.unit === u;
  const unitOf = id => DB.units.find(u => u.id === id);
  const unitName = id => (id === 'all' ? 'All units' : (unitOf(id) || { name: '' }).name);
  const today = localDay, thisMonth = () => today().slice(0, 7);
  const monthOnly = m => MONTHS[+m.slice(5) - 1];
  const step = (m, n) => { const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
  const range = () => { const ms = entries().filter(e => inUnit(e)).map(e => e.month); return [ms.reduce((a, b) => (b < a ? b : a), thisMonth()), ms.reduce((a, b) => (b > a ? b : a), thisMonth())]; };
  const balance = (u, m) => sum(entries().filter(e => inUnit(e, u) && counts(e) && e.month <= m), val);
  function billState(b, m) {
    const byName = ['Miscellaneous', 'Other'].includes(b.category) || DB.bills.filter(x => x.unit === b.unit && x.category === b.category).length > 1;
    const hits = entries().filter(e => e.unit === b.unit && e.month === m && e.type === 'out' && e.category === b.category && e.status === 'ok' && (!byName || (e.name + ' ' + e.note).toLowerCase().includes(b.name.toLowerCase())));
    const paid = hits.filter(e => !e.unpaid); return { paid: paid.length > 0, amount: sum(paid.length ? paid : hits, e => e.amount), date: paid.map(e => e.date).sort().pop(), open: hits.find(e => e.unpaid) };
  }
  const bills = m => DB.bills.filter(b => inUnit(b)).map(b => ({ ...b, ...billState(b, m) }));
  function owed(u) { const o = {}; entries().filter(e => inUnit(e, u) && e.paidBy && e.type === 'out' && e.status === 'ok').forEach(e => { o[e.paidBy] = r2((o[e.paidBy] || 0) + (e.category === 'Paid back' ? -e.amount : e.amount)); }); return Object.entries(o).filter(x => x[1] > 0); }
  const who = n => (DB && n === DB.me.name ? 'Me' : n);
  const first = e => e.name || (e.category === 'Miscellaneous' || e.category === 'Other' || e.category === 'Management fee' ? e.note : '') || e.category;
  const second = e => [e.category !== first(e) ? e.category : '', e.nights ? e.nights + (e.nights === 1 ? ' night' : ' nights') : '', e.note !== first(e) && !(e.nights && /^\d+ nights?$/i.test(e.note)) ? e.note : '', e.paidBy ? (e.category === 'Paid back' ? '' : 'paid by ') + who(e.paidBy) : '', e.status === 'check' ? 'not counted yet' : '', e.unpaid ? 'not yet paid' : '', S.unit === 'all' ? unitName(e.unit) : '', e.waiting ? 'waiting to send' : ''].filter(Boolean).join(', ');

  // ---------- Screens ----------
  function home() {
    const m = S.month, list = entries().filter(e => inUnit(e)), good = list.filter(counts), inM = good.filter(e => e.month === m), y = m.slice(0, 4), upTo = good.filter(e => e.month <= m), inY = upTo.filter(e => e.month >= y);
    const [lo, hi] = range(), bal = sum(upTo, val), A = e => e.amount;
    const iM = sum(inM.filter(isIncome), A), iY = sum(inY.filter(isIncome), A), cM = sum(inM.filter(isCost), A), cY = sum(inY.filter(isCost), A);
    const cats = {}; inM.filter(isCost).forEach(e => { cats[e.category] = r2((cats[e.category] || 0) + e.amount); });
    const from = sum(inY.filter(e => e.category === 'From owner'), A), to = sum(inY.filter(e => e.category === 'Sent to owner'), A), adj = sum(inY.filter(e => e.category === 'Balance adjustment'), val), back = owed(S.unit).reduce((a, x) => a + x[1], 0);
    const start = '“As of” starts in January ' + y;
    const P = {
      Income: { a: iM, b: iY, rows: inM.filter(isIncome).map(e => [e.category, [e.name, e.nights ? e.nights + (e.nights === 1 ? ' night' : ' nights') : ''].filter(Boolean).join(', '), e.amount]), foot: iM ? start + '.' : 'No income is counted for ' + monthOnly(m) + ' yet.' },
      Expenses: { a: cM, b: cY, rows: Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, '', v]), foot: start + ' and leaves out money sent to the owner.' },
      'Cash on hand': { a: iM - cM, b: bal, rows: [['Carried over from ' + (y - 1), '', sum(upTo.filter(e => e.month < y), val)], ['Income', '', iY], ['Expenses', '', -cY]].concat(from ? [['From owner', '', from]] : [], to ? [['Sent to owner', '', -to]] : [], adj ? [['Balance adjustment', '', adj]] : []), foot: 'These add up to the amount as of ' + monthOnly(m) + '.' + (back ? ' ₱' + peso(back) + ' is still to be paid back, and is already taken out.' : '') }
    }, p = P[S.last];
    const wait = list.filter(e => e.status === 'check' && e.month <= m), due = bills(thisMonth()).filter(b => !b.paid), bad = box.filter(b => b.error && b.email === DB.me.email), held = box.length - bad.length;
    const names = due.map(b => b.name), nm = names.length > 3 ? names.slice(0, 2).join(', ') + ' and ' + (names.length - 2) + ' more' : names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    return h`<div class="hero"><div class="bar"><button class="tap unitb"${at('page', 'units')} aria-label="Change unit, now ${unitName(S.unit)}"><span>${unitName(S.unit)}</span>${svg('down', 18, 2.4)}</button><div class="bar"><button class="sq"${at('month', -1)} aria-label="Previous month" ${m <= lo ? raw('disabled') : ''}>${svg('left', 22, 2.2)}</button><span class="s15 b">${monthOnly(m).slice(0, 3)} ${y}</span><button class="sq"${at('month', 1)} aria-label="Next month" ${m >= hi ? raw('disabled') : ''}>${svg('right', 22, 2.2)}</button></div></div>
<h1 class="bal f"><small>Balance</small><span id="bal" data-keep data-v="${bal}"></span></h1>
<div class="facts">${['Income', 'Expenses', 'Cash on hand'].map(k => h`<button class="fact tap"${at('fact', k)} aria-expanded="${String(S.open === k)}"><span>${k}</span>${svg('down', 18, 2.4)}</button>`)}</div></div>
<div style="padding:0 16px"><div class="fold ${S.open ? 'on' : ''}"><div><div style="padding-top:14px"><section class="card" aria-label="${S.last}"><div class="two" style="padding:14px 16px"><div><div class="s13 soft">${monthOnly(m)} only</div><div class="big">${signed(p.a)}</div></div><div><div class="s13 soft">As of ${monthOnly(m)}</div><div class="big">${signed(p.b)}</div></div></div>${p.rows.map(([n, s, v]) => h`<div class="li"><span class="grow1">${n} <span class="s13 soft">${s}</span></span><span class="b">${signed(v)}</span></div>`)}<p class="fine" style="padding:10px 16px 14px;border-top:1px solid var(--line)">${p.foot}</p></section></div></div></div>
${S.off || held ? h`<div class="card s15" style="margin-top:14px;padding:12px 16px">${S.off ? 'You’re offline. ' : ''}${held ? held + (held === 1 ? ' entry is' : ' entries are') + ' waiting to send. ' + (held === 1 ? 'It goes' : 'They go') + ' to the Sheet when you’re online.' : 'Showing the last saved figures.'}</div>` : ''}
${bad.map(b => h`<div class="warm"><div class="b">${b.kind === 'delete' ? 'An entry was not deleted' : first(b.local[0]) + ' was not saved'}</div><div class="s15" style="margin:2px 0 10px">${b.error}</div><div style="display:flex;gap:8px"><button class="sm tap"${at('retry', b.n)}>Try again</button><button class="sm tap" style="background:transparent;color:inherit"${at('discard', b.n)}>Discard</button></div></div>`)}
${S.unit === 'all' ? h`<h2 class="lab">Balance by unit</h2><div class="card">${DB.units.map(u => h`<button class="row"${at('unit', u.id)}>${ico('home')}<span class="grow1">${u.name}</span><span class="s15 b">${signed(balance(u.id, m))}</span></button>`)}</div>` : ''}
${!list.length && S.unit !== 'all' ? h`<div class="card" style="margin-top:14px;padding:20px 16px"><div class="b">${unitName(S.unit)} is ready</div><p class="s15 soft" style="margin:4px 0 14px">Add its first payment or expense. Its totals stay separate from your other units.</p><button class="sm tap"${at('add')}>Add first entry</button></div>` : ''}
${due.length ? h`<button class="card row tap" style="margin-top:14px"${at('bills')}>${ico('bill')}<span class="grow1"><span class="t b">${due.length} ${due.length === 1 ? 'bill' : 'bills'} to pay</span><span class="i">${nm}</span></span>${chev()}</button>` : ''}
${wait.length ? h`<div class="warm"><div class="b">Did ${wait.length === 1 ? 'this payment' : 'these payments'} arrive?</div><div class="s13">In the Sheet, but left out of its totals.</div>${wait.map(e => h`<div style="display:flex;align-items:center;gap:10px;min-height:56px"><button class="grow1 s15" style="text-align:left;min-height:44px"${at('edit', e.id)}><strong>${e.name || e.category}</strong>, ${shortDay(e.date)}<br>₱${peso(e.amount)}</button><button class="sm tap"${at('count', e.id)}>Count it</button></div>`)}</div>` : ''}
<button class="card row tap" style="margin-top:14px"${at('page', 'soa')}>${ico('doc')}<span class="grow1"><span class="t b">Make a statement</span><span class="i">SOA for a unit’s owner</span></span>${chev()}</button></div>`;
  }

  function entriesView() {
    const q = S.q.trim().toLowerCase(), all = entries().filter(e => inUnit(e) && (q ? true : e.month === S.month) && (S.f === 'all' || e.type === S.f) && (!q || (e.name + ' ' + e.category + ' ' + e.note + ' ' + e.amount.toFixed(2)).toLowerCase().includes(q))).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), days = [];
    all.slice(0, 300).forEach(e => { let d = days[days.length - 1]; if (!d || d.date !== e.date) days.push(d = { date: e.date, rows: [] }); d.rows.push(e); });
    const D = d => { const x = new Date(d + 'T00:00:00Z'); return x.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) + ', ' + shortDay(d) + (d.slice(0, 4) !== thisMonth().slice(0, 4) ? ', ' + d.slice(0, 4) : ''); }, net = sum(all.filter(counts), val), [lo, hi] = range();
    return h`<div class="head" style="align-items:center"><h1>Entries</h1><div class="bar" style="color:var(--brand)"><button class="sq"${at('month', -1)} aria-label="Previous month" ${S.month <= lo ? raw('disabled') : ''}>${svg('left', 20, 2.2)}</button><span>${monthOnly(S.month).slice(0, 3)} ${S.month.slice(0, 4)}</span><button class="sq"${at('month', 1)} aria-label="Next month" ${S.month >= hi ? raw('disabled') : ''}>${svg('right', 20, 2.2)}</button></div></div>
<label class="search">${svg('find')}<input data-in="q" aria-label="Search all entries" placeholder="Guest, category or note" value="${S.q}" enterkeyhint="search" autocomplete="off"></label>
${seg([['all', 'All'], ['in', 'Money in'], ['out', 'Money out']], S.f, 'f')}
<div class="s15 soft" style="display:flex;justify-content:space-between;padding:12px 4px 0"><span>${all.length} ${all.length === 1 ? 'entry' : 'entries'}${q ? ', all months' : ''}</span><span class="b" style="color:var(--ink)">${all.length ? 'Net ' + signed(net) : ''}</span></div>
${days.map(d => h`<h2 class="lab" style="padding:16px 4px 6px">${D(d.date)}</h2><div class="card">${d.rows.map(e => h`<button class="row"${at('edit', e.id)}>${ico(e.category)}<span class="grow1"><span class="t wrapany">${first(e)}</span><span class="i wrapany">${second(e)}</span></span><span class="s15 b" style="color:${e.type === 'in' ? 'var(--blue)' : 'inherit'}">${e.type === 'in' ? '+' : '−'}${peso(e.amount)}</span></button>`)}</div>`)}
${all.length > 300 ? h`<p class="fine">Showing the newest 300. Search for something more exact to see the rest.</p>` : ''}
${!all.length ? h`<p class="soft" style="padding:20px 4px">${q ? 'Nothing matches. Try a guest’s name or “Laundry”.' : 'No entries for ' + monthOnly(S.month) + ' yet. Tap + to add one.'}</p>` : ''}`;
  }

  function billsView() {
    const m = thisMonth(), all = bills(m), due = all.filter(b => !b.paid), paid = all.filter(b => b.paid), o = owed(S.unit), nx = step(m, 1);
    const row = b => h`<div class="row">${ico(b.category === 'Miscellaneous' ? 'bill' : b.category)}<span class="grow1"><span class="t">${b.name}</span><span class="i">${b.paid ? 'Paid ' + shortDay(b.date) : b.open ? 'Not paid yet' : 'No amount yet'}${S.unit === 'all' ? ', ' + unitName(b.unit) : ''}</span></span>${S.billEdit ? h`<button class="red s15" style="height:44px"${at('billDel', b.id)} aria-label="Remove ${b.name}">Remove</button>` : h`<span class="s15 b">${b.amount ? peso(b.amount) : ''}</span>${b.paid ? '' : h`<button class="sm tap"${at('pay', b.id)} aria-label="Pay ${b.name}">Pay</button>`}`}</div>`;
    return h`<div class="head"><h1>Bills</h1><span>${monthOnly(m)}</span></div>
${all.length ? h`<div class="meter" role="img" aria-label="${paid.length} of ${all.length} bills paid">${all.map((b, i) => h`<i class="${i < paid.length ? 'on' : ''}" style="animation-delay:${i * 0.07}s"></i>`)}</div><div class="s15 soft" style="padding:8px 4px 0">${paid.length} of ${all.length} paid</div>` : h`<p class="soft" style="padding:0 4px 12px">No monthly bills for ${unitName(S.unit)} yet.</p>`}
${due.length ? h`<h2 class="lab">To pay</h2><div class="card">${due.map(row)}</div>` : ''}${paid.length ? h`<h2 class="lab">Paid</h2><div class="card">${paid.map(row)}</div>` : ''}
${S.form.kind === 'bill' ? h`<div class="card pad" style="margin-top:12px">${S.unit === 'all' ? h`<div class="fld">Unit${chips(DB.units.map(u => [u.id, u.name]), S.form.unit, 'billUnit')}</div>` : ''}${field('Bill name', 'form.name', S.form.name, 'autocomplete="off" maxlength="40"', 'Water')}<div class="fld">Category${chips(['Water', 'Electricity', 'Wifi', 'Association dues', 'Miscellaneous'].map(c => [c, c]), S.form.category, 'billCat')}</div>${S.err ? h`<span class="err" role="alert">${S.err}</span>` : ''}${busyBtn('Add bill', 'billAdd')}<button class="link"${at('billNo')}>Cancel</button></div>`
        : h`<button class="tap main alt" style="margin-top:12px"${at('billNew')}>Add a monthly bill</button>${all.length ? h`<button class="link s15" style="width:100%"${at('billEdit')}>${S.billEdit ? 'Done' : 'Edit this list'}</button>` : ''}`}
<p class="fine">${monthOnly(nx)}’s list appears on ${monthOnly(nx).slice(0, 3)} 1. Unpaid bills are emailed on the 1st and 15th.</p>
<h2 class="lab">To pay back</h2><div class="card">${o.length ? o.map(([n, v]) => h`<div class="row"><span class="face">${who(n)[0].toUpperCase()}</span><span class="grow1">${who(n)}</span><span class="b">${peso(v)}</span>${S.unit === 'all' ? '' : h`<button class="sm tap"${at('payback', n)}>Pay back</button>`}</div>`) : h`<div class="row"><span class="grow1">Nothing owed</span><span class="b">0.00</span></div>`}</div>`;
  }

  const KIND = { message: ['chat', 'Reply in Airbnb'], request: ['chat', 'Open in Airbnb'], booking: ['cal', 'See dates'], cancel: ['x', 'See dates'], payout: ['cash', 'Add to income'], review: ['chat', 'Read in Airbnb'] };
  function inboxView() {
    const g = { all: () => true, guests: m => ['message', 'request', 'review'].includes(m.kind), bookings: m => ['booking', 'cancel', 'request'].includes(m.kind), payouts: m => m.kind === 'payout' };
    const list = DB.inbox.filter(m => (S.unit === 'all' || !m.unit || m.unit === S.unit) && g[S.inbox](m)).slice().reverse();
    return h`<div class="head"><h1>Inbox</h1><span>Airbnb</span></div>${seg([['all', 'All'], ['guests', 'Guests'], ['bookings', 'Bookings'], ['payouts', 'Payouts']], S.inbox, 'inbox')}
<p class="fine" style="padding:10px 4px 12px">From your Airbnb emails. New ones show within about 10 minutes.</p>
<div style="display:flex;flex-direction:column;gap:12px">${list.map(m => { const k = KIND[m.kind] || KIND.message, done = m.kind === 'payout' && (m.done || box.some(b => b.body.mail === m.id)); return h`<div class="card" data-k="${m.id}" style="padding:14px;display:flex;gap:12px">${ico(k[0])}<div class="grow1"><div style="display:flex;justify-content:space-between;gap:8px"><span class="b">${m.title}</span><span class="s13 soft" style="white-space:nowrap;line-height:22px">${shortDay(m.date)}</span></div><div class="s15 soft wrapany">${m.guest ? h`<strong style="color:var(--ink)">${m.guest}.</strong> ` : ''}${m.text}</div>${!m.unit && DB.me.admin && DB.units.length > 1 ? h`<div class="s13 soft" style="margin:8px 0 6px">Which unit is this for?</div>${chips(DB.units.map(u => [m.id + '|' + u.id, u.name]), '', 'mailUnit')}` : ''}${done ? h`<div class="s15 b" style="margin-top:10px;color:var(--brand)">Added to income</div>` : h`<button class="sm tap" style="margin-top:10px"${at('mail', m.id)}>${k[1]}</button>`}</div></div>`; })}</div>
${!list.length ? h`<p class="soft" style="padding:8px 4px">Nothing here yet. Airbnb messages, bookings and payouts show up as their emails arrive.</p>` : ''}`;
  }

  function moreView() {
    const ask = (DB.people || []).filter(p => p.status === 'pending'), r = (p, ic, t, i, n) => h`<button class="row"${at('page', p)}>${ico(ic)}<span class="grow1"><span class="t">${t}</span><span class="i">${i}</span></span>${n ? h`<span class="badge">${n}</span>` : ''}${chev()}</button>`;
    return h`<div class="head"><h1>More</h1></div><div class="card">${r('units', 'home', 'Units', DB.units.length === 1 ? DB.units[0].name + (DB.me.admin ? ', add more any time' : '') : DB.units.length + ' units')}${r('dates', 'cal', 'Booked dates', 'From your Airbnb calendars')}${r('soa', 'doc', 'Statements', 'Make an SOA')}${DB.me.admin ? [r('people', 'people', 'People', ask.length ? ask.map(p => p.name).join(' and ') + (ask.length === 1 ? ' wants' : ' want') + ' to join' : DB.people.length === 1 ? 'Only you' : DB.people.length + ' people', ask.length), r('store', 'cloud', 'Receipt storage', DB.drive)] : ''}</div>
<p class="fine">Signed in as ${DB.me.name}, ${DB.me.email}</p><div class="card" style="margin-top:20px"><button class="red" style="width:100%;height:52px"${at('signOut')}>Sign out</button></div>`;
  }

  const pages = {
    units: () => { const a = DB.me.admin, F = S.form.kind === 'unit' ? S.form : {}; return ['Units', h`<div style="height:12px"></div><div class="card">${(DB.units.length > 1 ? [{ id: 'all', name: 'All units', i: 'Everything added together' }] : []).concat(DB.units).map(u => h`<div class="row" style="padding-right:8px"><button class="grow1" style="display:flex;align-items:center;gap:12px;text-align:left;min-height:44px"${at('unit', u.id)} aria-pressed="${String(S.unit === u.id)}">${ico('home')}<span class="grow1"><span class="t">${u.name}</span><span class="i">${u.i || (u.owner ? 'Owner: ' + u.owner : 'No owner yet') + ', ' + u.fee + '% fee'}</span></span>${S.unit === u.id ? h`<span style="color:var(--brand)">${svg('tick', 22, 2.6)}</span>` : ''}</button>${a && u.id !== 'all' ? h`<button class="link s15" style="padding:0 8px"${at('unitEdit', u.id)} aria-label="Edit ${u.name}">Edit</button>` : ''}</div>`)}</div>
${a ? h`<h2 class="lab" id="unitform">${F.id ? 'Edit ' + unitName(F.id) : 'Add a unit'}</h2><div class="card pad"><div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:10px">${field('Unit name', 'form.name', F.name || '', 'autocomplete="off" maxlength="50"', 'Condo 1204')}${field('Fee %', 'form.fee', F.fee == null ? '20' : F.fee, 'inputmode="decimal" autocomplete="off"', '20')}</div>${field('Owner’s name', 'form.owner', F.owner || '', 'autocomplete="off" maxlength="60"', 'Name')}${field('Owner’s email', 'form.ownerEmail', F.ownerEmail || '', 'type="email" autocomplete="off" autocapitalize="off"', 'name@example.com')}${field('Airbnb calendar link (optional)', 'form.calendar', F.calendar || '', 'type="url" autocomplete="off" autocapitalize="off"', 'Paste the export link')}${field('Airbnb listing title (optional)', 'form.listing', F.listing || '', 'autocomplete="off" maxlength="120"', 'As guests see it')}<span class="s13 soft" style="margin-top:-8px">The title tells the Inbox which unit an email is about.</span>${S.err ? h`<span class="err" role="alert">${S.err}</span>` : ''}${busyBtn(F.id ? 'Save changes' : 'Add unit', 'unitSave')}${F.id ? h`<button class="link"${at('unitNo')}>Cancel</button>` : ''}</div><p class="fine">Add as many as you manage. Each one keeps its own income, expenses, bills and receipts.</p>` : ''}`]; },
    people: () => { const P = DB.people || [], ask = P.filter(p => p.status === 'pending'), inn = P.filter(p => p.status === 'active');
      const boxes = p => { const cur = S.pick[p.email] || p.units; return h`<div><span class="s15 b">Which units can ${p.name} open?</span>${DB.units.map(u => h`<label class="tick"><input type="checkbox" data-in="pick" data-arg="${p.email}|${u.id}" ${cur.includes(u.id) ? raw('checked') : ''}><span>${u.name}</span></label>`)}</div>`; };
      const f = p => h`<span class="face">${(p.name[0] || '?').toUpperCase()}</span>`;
      return ['People', h`${ask.length ? h`<h2 class="lab">Waiting for your approval</h2>${ask.map(p => h`<div class="card pad" data-k="${p.email}" style="margin-bottom:12px"><div style="display:flex;gap:12px;align-items:center">${f(p)}<span class="grow1"><span class="b" style="display:block">${p.name}</span><span class="s13 soft wrapany">${p.email}<br>Asked to join ${p.asked === DB.today ? 'today' : shortDay(p.asked)}</span></span></div>${boxes(p)}${S.err && S.errFor === p.email ? h`<span class="err" role="alert">${S.err}</span>` : ''}<div class="two" style="gap:10px"><button class="sm tap"${at('remove', p.email)}>Decline</button><button class="sm tap solid"${at('approve', p.email)}>Approve</button></div></div>`)}` : ''}
<h2 class="lab">Can use Stay Booked</h2><div class="card">${inn.map(p => h`<div data-k="${p.email}" style="border-bottom:1px solid var(--line)"><div class="row" style="border:0">${f(p)}<span class="grow1"><span class="t">${p.email === DB.me.email ? 'You' : p.name}</span><span class="i">${p.admin ? 'Approves accounts' : 'Can open ' + p.units.map(unitName).filter(Boolean).join(' and ')}</span></span>${p.admin ? '' : h`<button class="link s15"${at('person', p.email)}>${S.person === p.email ? 'Close' : 'Edit'}</button>`}</div>${S.person === p.email ? h`<div class="pad" style="padding-top:0">${boxes(p)}${S.err && S.errFor === p.email ? h`<span class="err" role="alert">${S.err}</span>` : ''}<div class="two" style="gap:10px"><button class="sm tap red"${at('remove', p.email)}>Remove</button><button class="sm tap solid"${at('approve', p.email)}>Save</button></div></div>` : ''}</div>`)}</div><p class="fine">New accounts can’t see anything until you approve them. You’ll get an email for each request.</p>`]; },
    store: () => ['Receipt storage', h`<h2 class="lab">Save new receipts to</h2><div class="card">${(DB.drives || []).map((d, i) => h`<button class="row"${at('drive', i)} aria-pressed="${String(d.active)}">${ico('cloud')}<span class="grow1"><span class="t">${d.name}</span><span class="i">${d.active ? 'In use, Stay Booked Receipts folder' : 'Connected'}</span></span>${d.active ? h`<span style="color:var(--brand)">${svg('tick', 22, 2.6)}</span>` : ''}</button>`)}</div><p class="fine">If a Drive is full, the app tells you and lets you switch. Old receipts stay where they are.</p><h2 class="lab">Connect another Drive</h2><div class="card pad"><div class="s15">1. Follow Part 5 of the setup guide in the other Google account.<br>2. Copy the link it gives you.<br>3. Paste the link here.</div>${field('Drive link', 'form.link', S.form.link || '', 'type="url" autocomplete="off" autocapitalize="off"', 'https://script.google.com/…')}${S.err ? h`<span class="err" role="alert">${S.err}</span>` : ''}${busyBtn('Connect Drive', 'driveAdd')}</div>`],
    dates: () => ['Booked dates', h`${DB.units.map(u => { const d = S.dates && S.dates[u.id]; return h`<h2 class="lab">${u.name}</h2><div class="card">${!u.hasCalendar ? h`<div class="row soft s15">${DB.me.admin ? 'Add this unit’s Airbnb calendar link in Units to see its dates.' : 'No calendar is connected for this unit.'}</div>` : !d ? h`<div class="row soft s15"><span class="spin"></span>Loading</div>` : d.error ? h`<div class="row s15">${d.error}</div>` : !d.length ? h`<div class="row soft s15">No upcoming bookings.</div>` : d.map(x => { const n = Math.round((Date.parse(x.end) - Date.parse(x.start)) / 864e5); return h`<div class="row">${ico(x.booked ? 'Airbnb' : 'x')}<span class="grow1"><span class="t">${shortDay(x.start)} to ${shortDay(x.end)}</span><span class="i">${x.booked ? 'Booked' : 'Blocked'}, ${n} ${n === 1 ? 'night' : 'nights'}${x.start <= today() && x.end > today() ? ', staying now' : ''}</span></span></div>`; })}</div>`; })}<p class="fine">Airbnb updates these calendars every few hours. Guest names are not included.</p>`],
    soa: () => {
      const u = unitOf(S.soa.unit), pm = step(thisMonth(), -1), per = S.soa.period || thisMonth(), yr = per.length === 4, E = entries().filter(e => e.unit === u.id), ms = [...new Set(E.map(e => e.month).concat(thisMonth()))].sort().reverse(), ys = [...new Set(ms.map(m => m.slice(0, 4)))];
      const ready = DB.settings.autoSoa ? DB.units.filter(x => entries().some(e => e.unit === x.id && e.month === pm) && !DB.statements.some(s => s.unit === x.id && s.period === pm)) : [], miss = E.filter(e => e.status === 'check' && (yr ? e.month.slice(0, 4) : e.month) <= per);
      const F = S.soa, own = F.owner == null ? u.owner : F.owner, mail = F.mail == null ? u.ownerEmail : F.mail;
      return ['Statement', h`${ready.map(x => h`<div style="margin:6px 0;background:var(--brand);color:#fff;border-radius:18px;padding:14px 16px;display:flex;align-items:center;gap:12px"><span class="grow1"><strong class="b" style="display:block">${monthOnly(pm)}’s SOA is ready</strong><span class="s13" style="color:var(--pale)">${x.name}${x.owner ? ', for ' + x.owner : ''}. Not sent yet.</span></span><button class="sm tap" style="background:#fff"${at('soaCheck', x.id)}>Check</button></div>`)}<p class="s15 soft" style="padding:4px 4px 14px">A statement of account (SOA) shows what came in, what went out and what’s left.</p>
<div class="card pad" style="gap:16px">${DB.units.length > 1 ? h`<div class="fld">Unit${chips(DB.units.map(x => [x.id, x.name]), u.id, 'soaUnit')}</div>` : ''}<div class="fld">Period${seg([['m', 'One month'], ['y', 'Whole year']], yr ? 'y' : 'm', 'soaKind')}</div><label class="fld">${yr ? 'Year' : 'Month'}<select data-in="soa.period">${(yr ? ys : ms).map(p => h`<option value="${p}" ${p === per ? raw('selected') : ''}>${yr ? p : monthName(p)}</option>`)}</select></label>
${DB.me.admin ? h`${field('Prepared for', 'soa.owner', own, 'autocomplete="off" maxlength="60"', 'Owner’s name')}${field('Owner’s email', 'soa.mail', mail, 'type="email" autocomplete="off" autocapitalize="off"', 'name@example.com')}<span class="s13 soft" style="margin-top:-8px">Saved with this unit, so next time it fills in by itself.</span>` : h`<div><div class="s15 b">Prepared for</div><div>${u.owner || 'Not set'}</div></div>`}${field('Prepared by', 'soa.by', F.by || DB.me.name, 'autocomplete="off" maxlength="60"', 'Your name')}<label class="tick"><input type="checkbox" data-in="soa.list" ${F.list ? raw('checked') : ''}><span>List every entry</span></label>${F.list ? h`<span class="s13 soft" style="margin-top:-8px">The owner sees your notes too. Check them in the preview, and edit any entry you want to reword.</span>` : ''}</div>
${miss.length ? h`<div class="warm s15"><strong>Not counted yet: ${miss.map(e => (e.name || e.category) + '’s ' + peso(e.amount)).join(' and ')}.</strong> This statement leaves ${miss.length === 1 ? 'it' : 'them'} out until you count ${miss.length === 1 ? 'it' : 'them'} on Home.</div>` : ''}${S.err ? h`<p class="err" role="alert" style="margin-top:14px">${S.err}</p>` : ''}<div style="height:16px"></div>${busyBtn('Preview statement', 'soaOpen')}
${DB.me.admin ? h`<label class="card" style="margin-top:20px;padding:14px 16px;display:flex;align-items:center;gap:12px"><span class="grow1"><span style="display:block">Prepare SOAs every month</span><span class="s13 soft">On the 1st, for every unit. You check before anything is sent.</span></span><input type="checkbox" data-in="autoSoa" style="width:26px;height:26px;margin:0;accent-color:var(--brand)" ${DB.settings.autoSoa ? raw('checked') : ''}></label>` : ''}
<h2 class="lab">Past statements</h2>${DB.statements.length ? h`<div class="card">${DB.statements.slice().reverse().map(x => h`<button class="row"${at('past', x.id)}>${ico('doc')}<span class="grow1"><span class="t">${unitName(x.unit)}, ${x.period.length === 4 ? x.period : monthName(x.period)}</span><span class="i">${x.how} ${shortDay(x.date)}${x.to ? ', for ' + x.to : ''}</span></span>${chev()}</button>`)}</div>` : h`<p class="card s15 soft" style="padding:16px">None yet. SOAs you share, email or save show here.</p>`}`]; }
  };

  function sheetView() {
    const d = S.draft; if (!d) return '';
    const u = unitOf(d.unit) || DB.units[0], isIn = d.type === 'in', air = isIn && d.category === 'Airbnb', n = num(d.amount), fee = r2(n * u.fee / 100), toOwner = d.category === 'Sent to owner', back = d.category === 'Paid back';
    const cats = (isIn ? ['Airbnb', 'Rent', 'From owner', 'Other'] : ['Cleaning', 'Laundry', 'Electricity', 'Water', 'Wifi', 'Association dues', 'Management fee', 'Miscellaneous', 'Sent to owner']).concat(!isIn && (back || owed(d.unit).length) ? ['Paid back'] : []); if (d.category && !cats.includes(d.category)) cats.push(d.category);
    const people = [...new Set(DB.names.concat(d.paidBy || []))].sort((a, b) => (a === DB.me.name ? -1 : b === DB.me.name ? 1 : 0)).map(x => [x, who(x)]), has = d.file || (d.hasFile && !d.drop), bars = d.bars.length;
    const file = (air ? 'Airbnb' : d.name.trim() || d.category || 'Name') + ' - ' + (d.date ? d.date.slice(5, 7) + '/' + d.date.slice(8) + '/' + d.date.slice(0, 4) : 'mm/dd/yyyy');
    return h`<div class="shead"><button class="link"${at('close')}>Cancel</button><h2>${d.isNew ? 'Add entry' : 'Edit entry'}</h2><span></span></div>
<div class="sbody scroll" id="sbody">${seg([['in', 'Money in'], ['out', 'Money out']], d.type, 'dType')}
${DB.units.length > 1 ? h`<div class="fld">Unit${chips(DB.units.map(x => [x.id, x.name]), d.unit, 'dUnit')}</div>` : ''}
<label class="card money"><span class="s13 soft">Amount</span><span><span class="soft">₱</span><input data-in="draft.amount" inputmode="decimal" placeholder="0.00" value="${d.amount}" autocomplete="off"></span></label>
<div class="two" style="gap:10px">${field(air ? 'Guest' : isIn ? 'Received from' : 'Paid to', 'draft.name', d.name, 'autocomplete="off" maxlength="80"', 'Name')}${field('Date', 'draft.date', d.date, 'type="date" autocomplete="off"')}</div>
${has ? h`<div class="card" style="padding:10px 4px 10px 14px;display:flex;align-items:center;gap:12px">${ico('bill')}<button class="grow1" style="text-align:left;min-height:44px"${at('seeReceipt')}><strong class="s15 b wrapany" style="display:block">${d.file ? file : d.receipt}</strong><span class="s13 soft">${bars || (d.covered && !d.file) ? (bars ? bars + (bars === 1 ? ' part' : ' parts') : 'Details') + ' covered' : toOwner ? 'Goes on the SOA' : d.file ? 'Saves to ' + DB.drive : 'Tap to view'}</span></button>${toOwner ? h`<button class="sm tap" style="padding:0 14px"${at('cover')}>Cover</button>` : ''}<button class="sq soft"${at('noReceipt')} aria-label="Remove receipt">${svg('x')}</button></div>`
        : h`<label class="tap main alt" style="position:relative;cursor:pointer">${svg('cam', 22)}<span>Add receipt or proof of payment</span><input type="file" accept="image/*" data-in="photo" aria-label="Add receipt or proof of payment" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>`}
<div class="fld">Category${chips(cats.map(c => [c, c]), d.category, 'dCat')}</div>
${back ? h`<div class="fld">Who was paid back?${chips(people, d.paidBy, 'dPaid')}</div>` : !isIn && !toOwner ? h`<div class="fld">Who paid?${chips([['', 'Unit money']].concat(people), d.paidBy, 'dPaid')}</div>` : ''}
${air ? field('Nights', 'draft.nights', d.nights || '', 'inputmode="numeric" autocomplete="off" maxlength="3"', '3') : ''}
${toOwner ? h`<div class="fld">How was it sent?${chips(['Bank deposit', 'Bank transfer', 'GCash', 'Cash'].map(x => [x, x]), d.how, 'dHow')}<span class="s13 soft" style="font-weight:400">This and the proof of payment go on the owner’s SOA.</span></div>` : ''}
${field('Note', 'draft.note', d.note, 'autocomplete="off" maxlength="300"', 'Optional')}
${air && d.isNew && u.fee ? h`<label class="card" style="padding:14px 16px;display:flex;gap:12px;align-items:center"><input type="checkbox" data-in="draft.fee" style="width:24px;height:24px;margin:0;accent-color:var(--brand);flex-shrink:0" ${d.fee ? raw('checked') : ''}><span class="s15"><strong>Add ${u.fee}% management fee</strong><br>₱${peso(fee)} out, ₱${peso(n - (d.fee ? fee : 0))} stays</span></label>` : ''}
${!d.isNew && entries().some(e => e.id === d.id + '-fee') ? h`<p class="s13 soft">The management fee is its own entry. If you change or delete this one, check the fee too.</p>` : ''}
${d.status === 'check' ? h`<p class="s13 soft">Saving this counts the payment in your totals.</p>` : ''}
${d.isNew ? '' : h`<button class="red" style="height:48px"${at('askDelete')}>Delete entry</button>`}</div>
<div class="sfoot">${S.err ? h`<span class="err" role="alert">${S.err}</span>` : ''}${busyBtn(d.isNew ? 'Save entry' : d.unpaid ? 'Save as paid' : 'Save changes', 'save')}</div>`;
  }

  function soaView() {
    const s = S.soaOpen && S.stmt; if (!s) return '';
    const L = (l, v, d) => h`<div class="pl">${d ? h`<span class="d">${d}</span>` : ''}<span class="grow1">${l}</span><span class="b">${v}</span></div>`;
    const mail = unitOf(S.soa.unit).ownerEmail, wait = !S.pdf || S.busy;
    return h`<div style="padding:calc(14px + var(--top)) 16px 8px;display:flex;justify-content:space-between;align-items:center;gap:12px"><button class="link"${at('soaClose')}>${S.soaDone ? 'Done' : 'Edit'}</button><span class="s13 soft" style="text-align:right">${s.file}</span></div>
<div class="scroll" style="flex:1;min-height:0;padding:4px 16px 16px"><article class="paper"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><span class="f" style="color:var(--brand)">Stay Booked</span><span class="s13 soft">${s.no}</span></div><h2 class="f" style="margin:14px 0 12px;font-size:27px;line-height:32px;letter-spacing:-0.3px">Statement of Account</h2>
<div class="two" style="gap:10px 14px;padding-bottom:16px">${[['Unit', s.unit], ['Period', s.label], ['Prepared for', s.to], ['Prepared by', s.by]].map(([l, v]) => h`<div><div class="s13 soft">${l}</div><div class="s15 b wrapany">${v}</div></div>`)}</div>${s.rows.map(([l, v]) => L(l, signed(v)))}<div class="end"><span>Ending balance</span><span class="f">${s.end < 0 ? '−' : ''}₱${peso(s.end)}</span></div>
${s.sent.length ? h`<h3>Payments to owner</h3>${s.sent.map(e => L(h`${e.how || 'Sent to owner'}<br><span class="s13 soft">${e.hasFile ? (e.covered ? 'Proof attached, details covered' : 'Proof attached') : 'No proof attached'}</span>`, peso(e.amount), shortDay(e.date)))}` : ''}
${s.cats.length ? h`<h3>Expenses by category</h3>${s.cats.map(([l, v]) => L(l, peso(v)))}` : ''}${s.lines.length ? h`<h3>Every entry</h3>${s.lines.map(l => L(l.what, (l.v < 0 ? '−' : '+') + peso(l.v), l.day))}` : ''}
<p class="s13 soft" style="margin-top:18px">Amounts in Philippine pesos. Prepared ${longDay(s.today)}.</p></article></div>
<div class="sfoot">${S.err ? h`<span class="err" role="alert">${S.err}</span>` : S.soaDone ? h`<span class="s15 b" style="color:var(--brand)">${S.soaDone}</span>` : ''}<div class="two" style="gap:10px"><button class="tap main alt"${at('soaSave')} ${wait ? raw('disabled') : ''}>Save to Drive</button><button class="tap main"${at('soaShare')} ${wait ? raw('disabled') : ''}>${wait ? h`<span class="spin"></span>` : ''}Share PDF</button></div>${mail && DB.me.admin ? h`<button class="link"${at('soaMail')} ${wait ? raw('disabled') : ''}>Email it to ${s.to}</button>` : ''}</div>`;
  }

  function viewView() {
    const v = S.view; if (!v) return '';
    return h`<div style="padding:calc(14px + var(--top)) 16px 8px;display:flex;justify-content:space-between;align-items:center;gap:12px"><button class="link"${at('viewClose')}>Done</button><span class="s13 soft wrapany" style="text-align:right">${v.name}</span></div><div class="shot">${v.error ? h`<p class="soft">${v.error}</p>` : v.pdf ? h`<div style="text-align:center">${ico('doc')}<p class="soft" style="margin:12px 0">The PDF is ready.</p></div>` : v.url ? h`<img class="pic" alt="${v.name}" src="${v.url}">` : h`<span class="spin"></span>`}</div><div class="sfoot">${v.blob ? btn('Share or save', 'viewShare') : ''}</div>`;
  }

  function coverView() {
    const d = S.draft; if (!S.cover || !d) return '';
    const n = d.bars.length;
    return h`<div style="padding:calc(14px + var(--top)) 16px 4px;display:flex;justify-content:space-between;align-items:center"><button class="link"${at('undo')} ${n ? '' : raw('disabled')}>Undo</button><span class="s15 soft">${n ? n + (n === 1 ? ' part covered' : ' parts covered') : 'Nothing covered'}</span></div><div style="padding:0 20px 14px"><h2 class="f" style="font-size:30px;line-height:36px">Cover details</h2><p class="s15 soft" style="margin-top:4px">Drag across anything the owner shouldn’t see, like an account number.</p></div>
<div class="shot">${d.src ? h`<div class="cov" data-cover><img alt="Proof of payment" src="${d.src}" draggable="false">${d.bars.map(b => h`<b style="left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%"></b>`)}</div>` : h`<span class="spin"></span>`}</div><p class="s13 soft" style="padding:12px 20px 0">The SOA gets the covered copy. The original stays in your Drive.</p><div class="sfoot">${btn('Done', 'coverDone')}</div>`;
  }

  function authView() {
    const k = S.auth || 'in', a = S.a, T = { in: ['Stay Booked', 'Income and expenses for every unit you manage.', 'Sign in'], new: ['Make account', 'The owner approves each new account before it opens.', 'Ask to join'], forgot: ['Forgot PIN', 'Choose a new PIN. We’ll email you a code to confirm it’s you.', 'Email me a code'], code: ['Check your email', 'Enter the 6-digit code we sent to ' + a.email + '. It can take a minute.', 'Continue'], wait: ['Request sent', 'You can sign in once the owner approves you. We’ll email you.', 'Back to sign in'] }[k];
    const pin = (l, ac) => field(l, 'a.pin', a.pin, `type="password" inputmode="numeric" maxlength="6" autocomplete="${ac}"`, '6 digits');
    return h`${raw(window.SCENE)}<div class="abody scroll"><h1 class="title" style="margin-bottom:4px">${T[0]}</h1><p class="soft" style="margin-bottom:20px">${T[1]}</p><div style="display:flex;flex-direction:column;gap:16px">
${k === 'new' ? field('Your name', 'a.name', a.name, 'autocomplete="name" maxlength="60"', 'Name') : ''}${['in', 'new', 'forgot'].includes(k) ? h`${field('Email', 'a.email', a.email, 'type="email" autocomplete="username" autocapitalize="off" spellcheck="false"', 'name@example.com')}${pin(k === 'in' ? 'PIN' : k === 'new' ? 'Choose a PIN' : 'New PIN', k === 'in' ? 'current-password' : 'new-password')}` : ''}${k === 'code' ? field('Code', 'a.code', a.code, 'inputmode="numeric" autocomplete="one-time-code" maxlength="6"', '6 digits') : ''}
${S.err ? h`<span class="err" role="alert">${S.err}</span>` : ''}${busyBtn(T[2], 'auth')}<div style="display:flex;justify-content:center;gap:24px">${k === 'in' ? h`<button class="link"${at('go', 'new')}>Make account</button><button class="link"${at('go', 'forgot')}>Forgot PIN</button>` : k === 'code' ? h`<button class="link"${at('resend')}>Send a new code</button><button class="link"${at('go', 'in')}>Cancel</button>` : k === 'wait' ? '' : h`<button class="link"${at('go', 'in')}>I already have an account</button>`}</div></div></div>`;
  }

  // ---------- Putting it on the screen ----------
  const root = document.getElementById('app'), views = [home, entriesView, billsView, inboxView, moreView], TABS = [['Home', 'home'], ['Entries', 'list'], ['Bills', 'bill'], ['Inbox', 'chat'], ['More', 'more']];
  let lastPage = '', lastPageHtml = '', lastSheet = '', lastSoa = '', lastView = '', lastCover = '';
  const layer = (cls, on, label, html, k) => h`<section class="${cls} ${on ? 'on' : ''}" aria-label="${label}" ${on ? '' : raw('inert')} data-k="${k || cls}">${html}</section>`;
  function paint() {
    const ready = DB && DB.units.length, live = ready && !S.auth; let pg = '';
    if (live) {
      fixUnit(); if (S.page) { const [t, b] = pages[S.page](); lastPage = t; lastPageHtml = h`<div class="back"><button${at('back')}>${svg('left', 24, 2.2)}<span>${TABS[S.tab][0]}</span></button></div><h1 class="title ptitle">${t}</h1><div class="pbody scroll" data-k="${S.page}">${b}</div>`; } pg = lastPageHtml;
      if (S.sheet) lastSheet = sheetView(); if (S.soaOpen) lastSoa = soaView(); if (S.view) lastView = viewView(); if (S.cover) lastCover = coverView();
    }
    const cover = !!(S.page || S.sheet || S.soaOpen || S.view || S.cover || S.auth), note = live && DB.me.admin && DB.people.some(p => p.status === 'pending'), pay = live && DB.inbox.some(m => m.kind === 'payout' && !m.done);
    const html = h`<main ${cover ? raw('inert') : ''}>${live ? h`<div class="view scroll pane ${S.tab ? '' : 'home'}" data-k="t${S.tab}">${views[S.tab]()}</div><div class="dock"><nav aria-label="Main"><i aria-hidden="true" style="transform:translateX(${S.tab * 100}%)"></i>${TABS.map(([l, ic], i) => h`<button${at('tab', i)} ${S.tab === i ? raw('aria-current="page"') : ''}>${svg(ic, 24, ic === 'more' ? 3 : 1.8)}<span>${l}</span>${(i === 4 && note) || (i === 3 && pay) ? h`<em aria-label="New"></em>` : ''}</button>`)}</nav><button class="add tap"${at('add')} aria-label="Add entry">${svg('plus', 28, 2.4)}</button></div>`
      : !S.auth ? h`<div class="view" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center">${S.off ? h`<p>No internet connection. Connect once to load your figures.</p><button class="sm"${at('reload')}>Try again</button>` : DB && !DB.units.length ? h`<p>No units yet. Ask the approver to give you one.</p><button class="sm"${at('signOut')}>Sign out</button>` : h`<span class="spin"></span><p class="soft">Getting your figures</p>`}</div>` : ''}</main>
${layer('page', live && S.page, lastPage || 'Page', pg)}<div class="dim ${S.sheet && live ? 'on' : ''}" data-k="dim"></div>${layer('sheet', live && S.sheet, 'Entry', lastSheet)}${layer('full', live && S.soaOpen, 'Statement preview', lastSoa, 'soa')}${layer('full', live && S.view, 'Document', lastView, 'view')}${layer('full', live && S.cover, 'Cover details', lastCover, 'cover')}
${layer('auth ' + (S.lights ? 'lights' : S.typing ? 'typing' : ''), S.auth || S.lights, 'Sign in', authView(), 'auth')}${S.ask ? h`<div class="ask" data-k="ask" role="alertdialog" aria-label="${S.ask.title}"><div><h2>${S.ask.title}</h2><p class="soft">${S.ask.text}</p><button class="main tap ${S.ask.bad ? 'bad' : ''}"${at('askYes')}>${S.ask.yes}</button><button class="link"${at('askNo')}>Cancel</button></div></div>` : ''}`;
    const t = document.createElement('template'); t.innerHTML = html.s; morph(root, t.content);
    document.querySelector('meta[name=theme-color]').content = S.auth ? '#4B1339' : live && !S.tab && !S.page && !S.soaOpen && !S.view ? '#6B1D4F' : '#F5EFF3';
    count();
  }
  // The balance counts up or down to its new amount.
  let shown = null, raf = 0;
  function count() {
    const el = document.getElementById('bal'); if (!el) return;
    const to = +el.dataset.v, put = v => { shown = v; el.textContent = (r2(v) < 0 ? '−' : '') + '₱' + peso(v); };
    if (shown === to || shown === null || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) { cancelAnimationFrame(raf); count.to = to; return put(to); }
    if (count.to === to) { if (!el.textContent) put(shown); return; }
    count.to = to; cancelAnimationFrame(raf); const a = shown, t0 = performance.now(), go = t => { const k = Math.min(1, (t - t0) / 600); put(k === 1 ? to : a + (to - a) * (1 - Math.pow(1 - k, 4))); if (k < 1) raf = requestAnimationFrame(go); }; put(a); raf = requestAnimationFrame(go);
  }
  let sayT = 0; const sayEl = document.getElementById('say');
  function say(m) { sayEl.textContent = m; sayEl.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => sayEl.classList.remove('on'), 3800); }

  // ---------- Pictures ----------
  const readUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const picture = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('bad picture')); i.src = u; });
  async function shrink(src, bars) {
    const i = await picture(src), q = Math.min(1, 1700 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * q); c.height = Math.round(i.naturalHeight * q);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); g.fillStyle = '#26181F'; (bars || []).forEach(b => g.fillRect(b[0] * c.width, b[1] * c.height, b[2] * c.width, b[3] * c.height));
    return { url: c.toDataURL('image/jpeg', 0.84), w: c.width, h: c.height };
  }
  const send = u => ({ mime: 'image/jpeg', data: u.split(',')[1] }), fileOf = f => 'data:' + f.mime + ';base64,' + f.data, blobOf = f => new Blob([Uint8Array.from(atob(f.data), c => c.charCodeAt(0))], { type: f.mime });
  async function share(blob, name) {
    const f = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ---------- What each tap does ----------
  const num = v => { const n = parseFloat(String(v).replace(/[,\s₱]/g, '')); return isFinite(n) ? r2(n) : 0; }, newId = () => (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''));
  function draft(o) { S.draft = { id: newId(), isNew: true, unit: S.unit === 'all' || !S.unit ? DB.units[0].id : S.unit, type: 'out', amount: '', name: '', date: today(), category: '', paidBy: '', how: 'Bank deposit', nights: '', note: '', fee: true, bars: [], file: null, src: '', drop: false, status: 'ok', ...o }; S.err = ''; S.sheet = true; const b = document.getElementById('sbody'); if (b) b.scrollTop = 0; paint(); }
  const work = async (fn, forWho) => { if (S.busy) return false; S.busy = true; S.err = ''; S.errFor = forWho || ''; paint(); try { return (await fn()) !== false; } catch (e) { S.err = e.net || e.said ? e.message : 'Something went wrong. Please try again.'; if (!e.net && !e.said) console.error(e); return false; } finally { S.busy = false; paint(); } };
  const tell = async (fn, done) => { try { await fn(); await refresh(); if (done) say(done); } catch (e) { say(e.net || e.said ? e.message : 'Something went wrong. Please try again.'); paint(); } };
  const reset = () => { S.err = ''; S.form = {}; S.pick = {}; S.person = ''; };
  const askFor = o => { S.ask = o; paint(); };
  async function getPic(d) { if (!d.src) d.src = d.file ? d.file.url : fileOf(await api('receipt', { id: d.id })); return d.src; }
  const opened = r => { if (r.step === 'code') { S.auth = 'code'; S.a.code = ''; } else if (r.step === 'wait') { S.auth = 'wait'; S.a.pin = ''; } else { token = r.token; store.set('token', token); store.set('email', S.a.email.trim().toLowerCase()); S.a.pin = S.a.code = ''; DB = null; S.lights = true; S.typing = false; S.auth = ''; S.tab = 0; S.page = ''; S.month = thisMonth(); shown = null; document.activeElement && document.activeElement.blur(); setTimeout(() => { S.lights = false; paint(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900); refresh().then(flush); } };

  async function soaMake() {
    const u = unitOf(S.soa.unit), F = S.soa, key = (S.soaKey = {});
    if (DB.me.admin && ((F.owner != null && F.owner.trim() !== u.owner) || (F.mail != null && F.mail.trim() !== u.ownerEmail))) { await api('saveUnit', { unit: { ...u, owner: F.owner == null ? u.owner : F.owner, ownerEmail: F.mail == null ? u.ownerEmail : F.mail } }); u.owner = F.owner == null ? u.owner : F.owner.trim(); u.ownerEmail = F.mail == null ? u.ownerEmail : F.mail.trim().toLowerCase(); }
    F.owner = F.mail = null; S.stmt = window.SB.build(entries(), u, F.period || thisMonth(), today(), { by: (F.by || DB.me.name).trim(), list: F.list }); S.pdf = null; S.soaDone = ''; S.soaOpen = true;
    // The PDF is prepared while the preview is being read, so sharing starts right away.
    (async () => {
      try {
        const proofs = [];
        for (const e of S.stmt.sent.filter(x => x.hasFile)) { const f = await api('receipt', { id: e.id, covered: e.covered }); if (/^image\//.test(f.mime)) proofs.push({ ...(await shrink(fileOf(f))), e }); }
        const b = await window.SB.pdf(S.stmt, proofs); if (S.soaKey === key) S.pdf = b;
      } catch (e) { if (S.soaKey === key) S.err = e.net || e.said ? e.message : e.message === 'offline' ? 'Connect to the internet to make the PDF.' : 'The PDF could not be made. Go back and try again.'; if (!e.net && !e.said) console.error(e); }
      paint();
    })();
  }
  const keepSoa = async (how, msg) => { const s = S.stmt, d = await readUrl(S.pdf); await api('saveStatement', { unit: S.soa.unit, period: s.period, label: s.label, how, file: { mime: 'application/pdf', data: d.split(',')[1] } }); S.soaDone = msg; refresh(); };

  const DO = {
    go: k => { S.auth = k; S.typing = false; S.err = ''; S.a.pin = ''; paint(); },
    auth: () => { const a = S.a, k = S.auth; if (k === 'wait') return DO.go('in'); work(async () => {
      if (k !== 'code') { if (k === 'new' && !a.name.trim()) throw Object.assign(new Error('Add your name.'), { said: true }); if (!/^\S+@\S+\.\S+$/.test(a.email.trim())) throw Object.assign(new Error('Enter your email.'), { said: true }); if (!/^\d{6}$/.test(a.pin)) throw Object.assign(new Error('Your PIN needs 6 digits.'), { said: true }); }
      opened(await api({ in: 'login', new: 'signup', forgot: 'forgot', code: 'verify' }[k], { name: a.name, email: a.email, pin: a.pin, code: a.code }, true)); }); },
    resend: () => work(async () => { await api('resend', { email: S.a.email }, true); say('A new code is on its way.'); }),
    signOut: () => { const n = box.filter(b => DB && b.email === DB.me.email).length; askFor({ title: 'Sign out?', text: n ? n + (n === 1 ? ' entry has' : ' entries have') + ' not reached the Sheet yet. ' + (n === 1 ? 'It stays' : 'They stay') + ' on this phone and go up when you sign in again.' : 'Your figures are removed from this phone. They stay safe in your Google Sheet.', yes: 'Sign out', act: () => { api('logout').catch(() => {}); token = null; DB = null; ['token', 'data', 'unit'].forEach(k => store.set(k, null)); shown = null; S.auth = 'in'; S.page = ''; S.unit = ''; S.err = ''; S.tab = 0; reset(); } }); },
    reload: () => { S.off = false; paint(); refresh(); },
    tab: i => { S.tab = +i; S.page = ''; S.billEdit = false; reset(); if (+i === 2) S.month = thisMonth(); paint(); refreshSoon(); }, bills: () => DO.tab(2),
    month: n => { const [lo, hi] = range(), m = step(S.month, +n); if (m >= lo && m <= hi) { S.month = m; paint(); } },
    fact: k => { S.open = S.open === k ? '' : k; S.last = k; paint(); },
    page: p => { reset(); S.page = p; if (p === 'soa') { S.soa.unit = S.unit === 'all' ? DB.units[0].id : S.unit; S.soa.owner = S.soa.mail = null; } if (p === 'dates') loadDates(); paint(); const b = document.querySelector('.pbody'); if (b) b.scrollTop = 0; },
    back: () => { S.page = ''; reset(); paint(); },
    unit: id => { S.unit = id; store.set('unit', id); S.page = ''; S.tab = 0; const [lo, hi] = range(); S.month = S.month < lo ? lo : S.month > hi ? hi : S.month; reset(); paint(); },
    unitEdit: id => { const u = unitOf(id); S.form = { kind: 'unit', ...u, fee: String(u.fee) }; S.err = ''; paint(); document.getElementById('unitform').scrollIntoView({ behavior: 'smooth' }); }, unitNo: () => { reset(); paint(); },
    unitSave: () => { const f = S.form, isNew = !f.id; work(async () => { const r = await api('saveUnit', { unit: { id: f.id, name: f.name, fee: f.fee == null || f.fee === '' ? 20 : f.fee, owner: f.owner, ownerEmail: f.ownerEmail, calendar: f.calendar, listing: f.listing } }); await refresh(); reset(); S.dates = null; say(isNew ? 'Unit added' : 'Changes saved'); if (isNew) DO.unit(r.id); }); },
    person: e => { S.person = S.person === e ? '' : e; S.err = ''; paint(); },
    approve: e => { const p = DB.people.find(x => x.email === e); work(async () => { await api('setPerson', { email: e, units: S.pick[e] || p.units }); await refresh(); reset(); say(p.status === 'pending' ? p.name + ' can now sign in' : 'Changes saved'); }, e); },
    remove: e => { const p = DB.people.find(x => x.email === e), pend = p.status === 'pending'; askFor({ title: pend ? 'Decline ' + p.name + '?' : 'Remove ' + p.name + '?', text: pend ? 'The request is removed. They can ask again.' : p.name + ' is signed out and can’t open Stay Booked. Entries they added stay.', yes: pend ? 'Decline' : 'Remove', bad: true, act: () => tell(() => api('removePerson', { email: e }), pend ? 'Request declined' : p.name + ' was removed') }); },
    drive: i => { if (!DB.drives[i].active) tell(() => api('useDrive', { index: +i }), 'New receipts now go to ' + DB.drives[i].name); },
    driveAdd: () => work(async () => { if (!(S.form.link || '').trim()) throw Object.assign(new Error('Paste the link first.'), { said: true }); await api('addDrive', { link: S.form.link }); await refresh(); reset(); say('Drive connected. New receipts go there.'); }),
    f: k => { S.f = k; paint(); }, inbox: k => { S.inbox = k; paint(); },
    billNew: () => { S.form = { kind: 'bill', name: '', category: 'Miscellaneous', unit: S.unit === 'all' ? DB.units[0].id : S.unit }; S.err = ''; S.billEdit = false; paint(); }, billNo: () => { reset(); paint(); }, billCat: c => { S.form.category = c; paint(); }, billUnit: u => { S.form.unit = u; paint(); }, billEdit: () => { S.billEdit = !S.billEdit; paint(); },
    billAdd: () => work(async () => { await api('saveBill', { unit: S.form.unit, name: S.form.name, category: S.form.category }); await refresh(); reset(); say('Bill added'); }),
    billDel: id => { const b = DB.bills.find(x => x.id === id); askFor({ title: 'Remove ' + b.name + '?', text: 'It leaves the monthly list. Payments already recorded stay.', yes: 'Remove', bad: true, act: () => tell(() => api('removeBill', { id }), b.name + ' was removed') }); },
    pay: id => { const b = bills(thisMonth()).find(x => x.id === id); if (b.open) return DO.edit(b.open.id); draft({ unit: b.unit, category: b.category, name: b.category === b.name ? '' : b.name }); },
    payback: n => { const v = owed(S.unit).find(x => x[0] === n); draft({ category: 'Paid back', paidBy: n, name: n, amount: v ? peso(v[1]) : '' }); },
    mailUnit: a => { const [id, unit] = a.split('|'); tell(() => api('mailUnit', { id, unit })); },
    mail: id => { const m = DB.inbox.find(x => x.id === id);
      if (m.kind === 'payout') { const near = entries().find(e => e.type === 'in' && e.amount === m.amount && m.amount > 0 && (!m.unit || e.unit === m.unit) && Math.abs(Date.parse(e.date) - Date.parse(m.date)) < 15 * 864e5);
        if (near) return askFor({ title: 'This may already be in your entries', text: (near.name || near.category) + ', ' + shortDay(near.date) + ', ₱' + peso(near.amount) + (near.status === 'check' ? ', is waiting to be counted. Count it now?' : ', has the same amount.'), yes: near.status === 'check' ? 'Count it' : 'It’s the same payment', act: () => { if (near.status === 'check') countIt(near, m.id); else tell(() => api('mailDone', { id: m.id })); } });
        return draft({ type: 'in', category: 'Airbnb', amount: m.amount ? peso(m.amount) : '', date: m.date, name: m.guest, mail: m.id, unit: m.unit || (S.unit === 'all' ? DB.units[0].id : S.unit) }); }
      if (['booking', 'cancel'].includes(m.kind) && DB.units.some(u => u.hasCalendar)) return DO.page('dates');
      window.open(m.kind === 'message' || m.kind === 'request' ? 'https://www.airbnb.com/hosting/messages' : m.kind === 'review' ? 'https://www.airbnb.com/hosting/reviews' : 'https://www.airbnb.com/hosting/reservations', '_blank', 'noopener'); },
    add: () => draft({}), close: () => { S.sheet = false; S.err = ''; paint(); },
    edit: id => { const e = entries().find(x => x.id === id); if (!e) return; if (e.category === 'Balance adjustment') return say('This keeps the app in line with your old Sheet, so it can’t be changed.'); draft({ ...e, isNew: false, amount: peso(e.amount), how: e.how || 'Bank deposit', nights: e.nights || '', fee: false, bars: [], file: null, src: '' }); },
    dType: k => { const d = S.draft; if (d.type !== k) { d.type = k; d.category = k === 'in' ? 'Airbnb' : ''; d.paidBy = ''; } paint(); }, dUnit: u => { S.draft.unit = u; paint(); }, dCat: c => { S.draft.category = c; paint(); }, dPaid: p => { S.draft.paidBy = p; paint(); }, dHow: x => { S.draft.how = x; paint(); },
    noReceipt: () => { const d = S.draft; d.file = null; d.src = ''; d.bars = []; d.drop = d.hasFile; paint(); },
    seeReceipt: () => { const d = S.draft, v = (S.view = { name: d.file ? 'Receipt' : d.receipt }); paint(); (async () => { try { v.url = await getPic(d); v.blob = d.bars.length ? null : blobOf(send(v.url)); } catch (e) { v.error = e.message; } paint(); })(); },
    viewClose: () => { S.view = null; paint(); }, viewShare: () => share(S.view.blob, S.view.file || S.view.name.replace(/\//g, '-') + '.jpg').catch(() => {}),
    cover: () => { S.cover = true; paint(); getPic(S.draft).then(paint, e => { S.cover = false; say(e.message); paint(); }); }, undo: () => { S.draft.bars.pop(); paint(); }, coverDone: () => { S.cover = false; paint(); },
    save: () => work(async () => {
      const d = S.draft, n = num(d.amount), bad = m => { throw Object.assign(new Error(m), { said: true }); };
      if (!(n > 0)) bad('Enter an amount above zero.'); if (!d.date) bad('Choose a date.'); if (!d.category) bad('Choose a category.'); if (d.category === 'Paid back' && !d.paidBy) bad('Choose who was paid back.');
      const own = d.category === 'Sent to owner', u = unitOf(d.unit);
      const e = { id: d.id, unit: d.unit, date: d.date, type: d.type, category: d.category, amount: n, name: d.name.trim(), nights: d.category === 'Airbnb' ? parseInt(d.nights, 10) || 0 : 0, note: d.note.trim(), paidBy: d.type === 'out' && !own ? d.paidBy : '', how: own ? d.how : '' };
      const body = { entry: e, dropFile: d.drop && !d.file }; if (d.file) body.file = send(d.file.url); if (own && d.bars.length) body.cover = send((await shrink(await getPic(d), d.bars)).url); if (d.mail) body.mail = d.mail;
      const old = entries().find(x => x.id === d.id), local = [{ ...e, month: old && old.date === d.date ? old.month : d.date.slice(0, 7), receipt: d.file ? 'Receipt' : body.dropFile ? '' : d.receipt || '', hasFile: !!d.file || (!!d.hasFile && !d.drop), covered: !!body.cover || (!!d.covered && !d.file && !d.drop), status: 'ok', unpaid: false, by: DB.me.name }];
      if (d.isNew && d.fee && e.category === 'Airbnb' && u.fee) { body.fee = true; local.push({ ...e, id: d.id + '-fee', type: 'out', category: 'Management fee', amount: r2(n * u.fee / 100), nights: 0, note: e.name ? 'From ' + e.name + '’s stay' : '', month: d.date.slice(0, 7), receipt: '', hasFile: false, covered: false, status: 'ok', unpaid: false }); }
      S.sheet = false; if (local[0].month !== S.month && S.tab < 2) { const [lo, hi] = range(); S.month = local[0].month > hi || local[0].month < lo ? S.month : local[0].month; }
      await queue('save', body, local); say(d.isNew ? 'Entry saved' : 'Changes saved'); if (S.page === 'soa') S.page = '';
    }),
    askDelete: () => { const d = S.draft; askFor({ title: 'Delete this entry?', text: '₱' + d.amount + ' ' + (d.type === 'in' ? 'in' : 'out') + ' leaves your totals. The row stays in the Sheet, marked “deleted”.', yes: 'Delete entry', bad: true, act: () => { S.sheet = false; queue('delete', { id: d.id }, []); say('Entry deleted'); } }); },
    count: id => countIt(entries().find(e => e.id === id)),
    retry: n => { const b = box.find(x => x.n === +n); if (b) { delete b.error; paint(); flush(); } }, discard: n => askFor({ title: 'Discard this change?', text: 'It was never saved to the Sheet.', yes: 'Discard', bad: true, act: async () => { await tx('readwrite', s => s.delete(+n)).catch(() => {}); box = box.filter(b => b.n !== +n); paint(); } }),
    askNo: () => { S.ask = null; paint(); }, askYes: () => { const a = S.ask.act; S.ask = null; a(); paint(); },
    soaUnit: u => { S.soa.unit = u; S.soa.owner = S.soa.mail = null; S.soa.period = S.soa.period && S.soa.period.length === 4 ? S.soa.period : ''; paint(); }, soaKind: k => { S.soa.period = k === 'y' ? thisMonth().slice(0, 4) : thisMonth(); S.soa.list = k !== 'y'; paint(); },
    soaCheck: u => { S.soa.unit = u; S.soa.period = step(thisMonth(), -1); S.soa.list = true; S.soa.owner = S.soa.mail = null; DO.soaOpen(); }, soaOpen: () => work(soaMake), soaClose: () => { S.soaOpen = false; S.err = ''; paint(); },
    soaSave: () => work(() => keepSoa('Saved to Drive', 'Saved to your Google Drive')),
    soaShare: () => { const b = S.pdf, f = S.stmt.file; share(b, f).then(() => work(() => keepSoa('Shared', 'Shared, and a copy is in your Google Drive')), () => {}); },
    soaMail: () => { const u = unitOf(S.soa.unit); askFor({ title: 'Email this SOA?', text: S.stmt.label + ' goes to ' + (u.owner || 'the owner') + ' at ' + u.ownerEmail + '.', yes: 'Send email', act: () => work(() => keepSoa('Emailed', 'Emailed to ' + u.ownerEmail)) }); },
    past: id => { const x = DB.statements.find(s => s.id === id), nm = 'SOA ' + unitName(x.unit).replace(/[^\p{L}\p{N}._ -]/gu, '') + ' - ' + x.period + '.pdf', v = (S.view = { name: nm, file: nm }); paint(); api('statementFile', { id }).then(f => { v.pdf = true; v.blob = blobOf(f); }, e => { v.error = e.message; }).then(paint); }
  };
  function countIt(e, mail) { const x = { id: e.id, unit: e.unit, date: e.date, type: e.type, category: e.category, amount: e.amount, name: e.name, nights: e.nights, note: e.note, paidBy: e.paidBy, how: e.how }; queue('save', { entry: x, mail }, [{ ...e, status: 'ok' }]); say('₱' + peso(e.amount) + ' counted'); }
  function loadDates() { S.dates = S.dates || {}; DB.units.filter(u => u.hasCalendar && !Array.isArray(S.dates[u.id])).forEach(u => { delete S.dates[u.id]; api('calendar', { unit: u.id }).then(d => { S.dates[u.id] = d; }, e => { S.dates[u.id] = { error: e.message }; }).then(paint); }); }

  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset.arg); });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.auth') && e.target.nodeName === 'INPUT') { e.preventDefault(); DO.auth(); } if (e.key === 'Escape') { if (S.ask) DO.askNo(); else if (S.sheet) DO.close(); } });
  root.addEventListener('input', e => {
    const el = e.target, k = el.dataset.in; if (!k) return; const v = el.type === 'checkbox' ? el.checked : el.value;
    if (k === 'photo') { const f = el.files[0]; el.value = ''; if (!f) return; (async () => { try { S.busy = true; paint(); const src = URL.createObjectURL(f); try { S.draft.file = await shrink(src); } finally { URL.revokeObjectURL(src); } S.draft.src = S.draft.file.url; S.draft.bars = []; S.draft.covered = false; S.err = ''; } catch (x) { S.err = 'That file is not a picture. Try a photo or screenshot.'; } S.busy = false; paint(); })(); return; }
    if (k === 'pick') { const [m, u] = el.dataset.arg.split('|'), cur = S.pick[m] || DB.people.find(p => p.email === m).units; S.pick[m] = v ? cur.concat(u) : cur.filter(x => x !== u); S.err = ''; paint(); return; }
    if (k === 'autoSoa') { DB.settings.autoSoa = v; paint(); tell(() => api('saveSettings', { autoSoa: v })); return; }
    const [a, b] = k.split('.'); if (!b) S[a] = v; else { if (a === 'form' && S.page === 'units' && S.form.kind !== 'unit') S.form = { kind: 'unit' }; S[a][b] = a === 'a' && b !== 'name' && b !== 'email' ? v.replace(/\D/g, '') : v; }
    if (k === 'soa.by') store.set('by', v); S.err = ''; paint();
  });
  root.addEventListener('focusin', e => { if (!S.typing && innerWidth < 600 && e.target.nodeName === 'INPUT' && e.target.closest('.auth')) { S.typing = true; paint(); } });
  // Older iPhones can still nudge the whole screen up when a field gets the keyboard.
  root.addEventListener('scroll', () => { root.scrollTop = 0; root.scrollLeft = 0; });
  // Drawing the bars that hide account numbers.
  let bar = null;
  const spot = (el, e) => { const q = el.getBoundingClientRect(), c = v => Math.max(0, Math.min(1, v)); return [c((e.clientX - q.left) / q.width), c((e.clientY - q.top) / q.height)]; };
  root.addEventListener('pointerdown', e => { const el = e.target.closest('[data-cover]'); if (!el) return; e.preventDefault(); const [x, y] = spot(el, e); bar = { el, x, y }; try { el.setPointerCapture(e.pointerId); } catch (_) { /* not needed */ } S.draft.bars.push([x, Math.max(0, y - 0.02), 0, 0.04]); paint(); });
  root.addEventListener('pointermove', e => { if (!bar) return; const [x, y] = spot(bar.el, e), t = Math.max(0, Math.min(y, bar.y) - 0.02), b = Math.min(1, Math.max(y, bar.y) + 0.02); S.draft.bars[S.draft.bars.length - 1] = [Math.min(x, bar.x), t, Math.abs(x - bar.x), b - t]; paint(); });
  const lift = () => { if (!bar) return; bar = null; const l = S.draft.bars[S.draft.bars.length - 1]; if (l[2] < 0.02) S.draft.bars.pop(); paint(); };
  root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift);

  let last = Date.now(); const refreshSoon = () => { if (Date.now() - last > 60000) { last = Date.now(); refresh(); } };
  addEventListener('online', () => flush().then(refresh)); document.addEventListener('visibilitychange', () => { if (!document.hidden && token) { if (S.month > thisMonth()) S.month = thisMonth(); flush().then(refreshSoon); } });
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

  if (!READY) S.err = 'The app is not connected yet. Finish Part 3 of the setup guide.';
  if (DB) fixUnit(); paint();
  tx('readonly', s => s.getAll()).then(r => { box = r || []; paint(); }, () => {}).then(refresh).then(flush);
})();
