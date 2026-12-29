/* Works out a Statement of Account and draws it as a PDF. */
(function () {
  'use strict';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MOVES = ['From owner', 'Sent to owner', 'Balance adjustment', 'Paid back'];
  const r2 = v => Math.round(v * 100) / 100;
  const peso = v => Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signed = v => (r2(v) < 0 ? '−' : '') + peso(v);
  const shortDay = d => MONTHS[+d.slice(5, 7) - 1].slice(0, 3) + ' ' + +d.slice(8);
  const longDay = d => MONTHS[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4);
  const monthName = m => MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
  // An entry changes the balance unless it is still waiting to be confirmed, or it settles money already counted as spent.
  const counts = e => e.status === 'ok' && e.category !== 'Paid back';
  const val = e => (e.type === 'in' ? e.amount : -e.amount);
  const sum = (list, f) => r2(list.reduce((a, e) => a + f(e), 0));
  const isIncome = e => e.type === 'in' && !MOVES.includes(e.category);
  const isCost = e => e.type === 'out' && !MOVES.includes(e.category);
  const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);

  function lineName(e) {
    const extra = e.name || e.note;
    if (e.category === 'Airbnb') return ['Airbnb', e.name, e.nights ? e.nights + (e.nights === 1 ? ' night' : ' nights') : ''].filter(Boolean).join(', ');
    if (e.category === 'Miscellaneous' || e.category === 'Other') return [e.name, e.note].filter(Boolean).join(', ') || e.category;
    return !extra ? e.category : extra.toLowerCase().startsWith(e.category.toLowerCase()) ? extra : e.category + ', ' + extra;
  }

  function build(entries, unit, period, today, opt) {
    const year = period.length === 4, mine = entries.filter(e => e.unit === unit.id && counts(e));
    const inside = mine.filter(e => (year ? e.month.slice(0, 4) : e.month) === period).sort(byDate), before = mine.filter(e => e.month < period);
    const start = sum(before, val), income = sum(inside.filter(isIncome), e => e.amount), costs = inside.filter(isCost), spent = sum(costs, e => e.amount);
    const fee = sum(costs.filter(e => e.category === 'Management fee'), e => e.amount);
    const got = sum(inside.filter(e => e.category === 'From owner'), e => e.amount), sent = inside.filter(e => e.category === 'Sent to owner'), sentT = sum(sent, e => e.amount);
    const adj = sum(inside.filter(e => e.category === 'Balance adjustment'), val), end = r2(start + sum(inside, val));
    const cats = {}; costs.forEach(e => { cats[e.category] = r2((cats[e.category] || 0) + e.amount); });
    const last = year ? period + '-12-31' : period + '-' + String(new Date(Date.UTC(+period.slice(0, 4), +period.slice(5), 0)).getUTCDate()).padStart(2, '0');
    const now = today.slice(0, period.length) === period, lastM = now ? +today.slice(5, 7) : 12;
    const label = year ? (lastM === 1 ? 'January ' : 'January to ' + MONTHS[lastM - 1] + ' ') + period : monthName(period);
    let run = start;
    return {
      unit: unit.name, period, year, label, no: 'SOA ' + period, file: 'SOA ' + unit.name.replace(/[^\p{L}\p{N}._ -]/gu, '') + ' - ' + label + '.pdf', to: unit.owner || 'Not set', by: opt.by || 'Not set', asOf: longDay(now ? today : last), today,
      start, income, fee, other: r2(spent - fee), spent, got, sentT, adj, end,
      rows: [['Beginning balance', start], ['Income', income], ['Management fee', -fee], ['Other expenses', -r2(spent - fee)]]
        .concat(got ? [['Received from owner', got]] : [], sentT ? [['Sent to owner', -sentT]] : [], adj ? [['Balance adjustment', adj]] : []),
      cats: Object.entries(cats).sort((a, b) => b[1] - a[1]), sent, startDay: year ? period + '-01-01' : period + '-01',
      lines: opt.list ? inside.map(e => { run = r2(run + val(e)); return { day: shortDay(e.date), what: lineName(e), v: val(e), run }; }) : []
    };
  }

  // ---------- PDF ----------
  let lib = null;
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.append(s); });
  async function load() {
    if (lib) return lib;
    if (!window.jspdf) await script('jspdf.js');
    const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error('offline'); return b64(await r.arrayBuffer()); };
    const [t, n, b] = await Promise.all(['Fraunces-600.ttf', 'NunitoSans-400.ttf', 'NunitoSans-700.ttf'].map(get));
    return (lib = { t, n, b });
  }

  /** proofs: [{ url, w, h, e }] pictures of the payments sent to the owner. */
  async function pdf(s, proofs) {
    const fonts = await load(), doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
    [['F.ttf', fonts.t, 'Title', 'normal'], ['N.ttf', fonts.n, 'Body', 'normal'], ['B.ttf', fonts.b, 'Body', 'bold']].forEach(([f, d, n, st]) => { doc.addFileToVFS(f, d); doc.addFont(f, n, st); });
    doc.setProperties({ title: 'Statement of Account, ' + s.unit + ', ' + s.label, author: s.by });
    const L = 48, R = 547, W = R - L, FOOT = 790, INK = '#2C1228', SOFT = '#6B5067', BR = '#6B1D4F', LINE = '#DCCBD7';
    let y = 0, page = 0;
    const font = (n, size, color, bold) => { doc.setFont(n, bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(color); };
    const put = (t, x, yy, a) => doc.text(String(t), x, yy, a ? { align: a } : undefined);
    const rule = (yy, c, w) => { doc.setDrawColor(c || LINE); doc.setLineWidth(w || 0.75); doc.line(L, yy, R, yy); };
    const cut = (t, w) => doc.splitTextToSize(String(t), w);
    const newPage = () => { if (page) doc.addPage(); page++; font('Title', 16.5, BR); put('Stay Booked', L, 62); font('Body', 10.5, SOFT); put(s.no + (page > 1 ? ', page ' + page : ''), R, 62, 'right'); y = 92; };
    const room = h => { if (y + h > FOOT) { newPage(); return true; } return false; };
    const h1 = t => { font('Title', 31, INK); put(t, L, y + 26); y += 54; };
    const h2 = t => { font('Body', 13, INK, true); put(t, L, y + 12); y += 24; };

    newPage(); h1('Statement of Account');
    const mw = [90, 160, 125, 124]; let x = L, most = 1;
    [['Unit', s.unit], ['Period', s.label], ['Prepared for', s.to], ['Prepared by', s.by]].forEach(([l, v], i) => { font('Body', 10, SOFT); put(l, x, y); font('Body', 12, INK, true); const t = cut(v, mw[i] - 10); doc.text(t, x, y + 16, { lineHeightFactor: 1.2 }); most = Math.max(most, t.length); x += mw[i]; });
    y += 34 + (most - 1) * 15; rule(y); y += 8;
    s.rows.forEach(([l, v]) => { font('Body', 11.5, INK); put(l, L, y + 13); font('Body', 11.5, INK, true); put(signed(v), R, y + 13, 'right'); y += 21; });
    y += 6; doc.setFillColor(BR); doc.roundedRect(L, y, W, 42, 9, 9, 'F'); font('Body', 12, '#FFFFFF', true); put('Ending balance as of ' + s.asOf, L + 15, y + 26); font('Title', 22, '#FFFFFF'); put((s.end < 0 ? '−' : '') + '₱' + peso(s.end), R - 15, y + 29, 'right'); y += 66;

    if (s.sent.length) {
      room(24 + 34); h2('Payments to owner');
      s.sent.forEach(e => { room(34); rule(y); font('Body', 10.5, SOFT); put(shortDay(e.date), L, y + 15); font('Body', 11, INK); put(e.how || 'Sent to owner', L + 60, y + 15); font('Body', 11, INK, true); put(peso(e.amount), R, y + 15, 'right'); font('Body', 9.5, SOFT); put(proofs.some(p => p.e.id === e.id) ? 'Proof on the last page' : 'No proof attached', L + 60, y + 27); y += 34; });
      y += 14;
    }
    if (s.cats.length) {
      room(24 + 42); h2('Expenses by category');
      s.cats.forEach(([l, v]) => { room(21); rule(y); font('Body', 11, INK); put(l, L, y + 14.5); put(peso(v), R, y + 14.5, 'right'); y += 21; });
      rule(y); font('Body', 11, INK, true); put('Total', L, y + 14.5); put(peso(s.spent), R, y + 14.5, 'right'); y += 38;
    }
    if (s.lines.length) {
      const cx = [L + 8, L + 58, 382, 462, R - 8];
      const head = () => { doc.setFillColor('#F4DFEC'); doc.roundedRect(L, y, W, 24, 4, 4, 'F'); font('Body', 10, BR, true); put('Date', cx[0], y + 16); put('Details', cx[1], y + 16); put('Money in', cx[2], y + 16, 'right'); put('Money out', cx[3], y + 16, 'right'); put('Balance', cx[4], y + 16, 'right'); y += 24; };
      const row = (d, what, v, run, bold) => {
        font('Body', 10.5, INK, bold); const t = cut(what, 208), h = 11 + t.length * 13;
        if (room(h)) { head(); font('Body', 10.5, INK, bold); }
        doc.text(t, cx[1], y + 15, { lineHeightFactor: 13 / 10.5 }); font('Body', 10.5, INK); put(d, cx[0], y + 15);
        if (v > 0) put(peso(v), cx[2], y + 15, 'right'); if (v < 0) put(peso(v), cx[3], y + 15, 'right'); put(signed(run), cx[4], y + 15, 'right'); y += h; rule(y);
      };
      room(110); h2('Every entry'); head(); row(shortDay(s.startDay), 'Beginning balance', 0, s.start, true); s.lines.forEach(l => row(l.day, l.what, l.v, l.run)); y += 20;
    }
    for (let i = 0; i < proofs.length; i += 2) {
      newPage(); h1('Proof of payment'); font('Body', 12, SOFT); const t = cut('Payments sent to ' + s.to + ' for ' + s.unit + ', ' + s.label, W); doc.text(t, L, y); y += 18 + (t.length - 1) * 15;
      const cw = (W - 18) / 2, ch = 440;
      proofs.slice(i, i + 2).forEach((p, k) => {
        const px = L + k * (cw + 18), q = Math.min(cw / p.w, ch / p.h), w = p.w * q, h = p.h * q; doc.setFillColor('#F5EFF3'); doc.roundedRect(px, y, cw, ch, 8, 8, 'F'); doc.addImage(p.url, 'JPEG', px + (cw - w) / 2, y + (ch - h) / 2, w, h);
        font('Body', 14, INK, true); put('₱' + peso(p.e.amount), px, y + ch + 24); font('Body', 11.5, INK); put(p.e.how || 'Sent to owner', px, y + ch + 42); font('Body', 11.5, SOFT); put(longDay(p.e.date), px, y + ch + 58);
      });
      y += ch + 80;
    }
    if (proofs.length) { rule(y, BR, 1.5); font('Body', 13, INK, true); put('Total sent', L, y + 22); put('₱' + peso(s.sentT), R, y + 22, 'right'); }
    for (let i = 1; i <= page; i++) { doc.setPage(i); font('Body', 9.5, SOFT); put('Amounts in Philippine pesos. Prepared ' + longDay(s.today) + '.', L, 812); if (page > 1) put(i + ' of ' + page, R, 812, 'right'); }
    return doc.output('blob');
  }

  window.SB = { MONTHS, MOVES, r2, peso, signed, shortDay, longDay, monthName, counts, val, sum, isIncome, isCost, byDate, build, pdf, load };
})();
