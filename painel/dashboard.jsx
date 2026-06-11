/* Amazon Mix — Painel: Visão geral (dashboard de vendas) */

function startOfDay(ts) { const d = new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function isoDate(ts) { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function fmtShort(ts) { return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', ''); }
const DAY = 86400000;

function rangeFor(anchor, mode) {
  if (mode === 'day') return { start: anchor, end: anchor + DAY, days: 1 };
  const days = mode === '7d' ? 7 : 30;
  return { start: anchor - (days - 1) * DAY, end: anchor + DAY, days };
}

function useMetrics(anchor, mode) {
  const orders = AMX.getOrders();
  const today = startOfDay(Date.now());
  const { start, end, days } = rangeFor(anchor, mode);
  const inRange = (o) => o.createdAt >= start && o.createdAt < end;

  const cur = orders.filter(inRange);
  const prevStart = start - days * DAY, prevEnd = start;
  const prev = orders.filter(o => o.createdAt >= prevStart && o.createdAt < prevEnd);

  const sum = (list) => list.reduce((s, o) => s + o.total, 0);
  const rev = sum(cur), prevRev = sum(prev);
  const itemsSold = cur.reduce((s, o) => s + o.items.reduce((a, it) => a + it.qty, 0), 0);
  const avg = cur.length ? rev / cur.length : 0;
  const delta = prevRev ? ((rev - prevRev) / prevRev) * 100 : (rev > 0 ? 100 : 0);

  // chart series
  let series = [];
  if (mode === 'day') {
    const buckets = [];
    for (let h = 8; h < 24; h += 2) buckets.push({ h, rev: 0 });
    cur.forEach(o => {
      const hr = new Date(o.createdAt).getHours();
      let b = buckets.find(x => hr >= x.h && hr < x.h + 2);
      if (!b) b = hr < 8 ? buckets[0] : buckets[buckets.length - 1];
      b.rev += o.total;
    });
    const peak = Math.max(...buckets.map(b => b.rev), 0);
    series = buckets.map(b => ({ key: b.h, label: b.h + 'h', rev: b.rev, showLabel: true, highlight: b.rev === peak && peak > 0 }));
  } else {
    const dayRev = (d) => orders.filter(o => startOfDay(o.createdAt) === d).reduce((s, o) => s + o.total, 0);
    for (let i = days - 1; i >= 0; i--) {
      const d = anchor - i * DAY;
      const showLabel = days <= 7 || i % 5 === 0 || i === 0;
      const label = days <= 7 ? new Date(d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') : new Date(d).getDate() + '';
      series.push({ key: d, label, rev: dayRev(d), showLabel, highlight: d === anchor && mode === '7d' });
    }
  }

  // category + top products within range
  const catMap = {}, prodMap = {};
  cur.forEach(o => o.items.forEach(it => {
    catMap[it.category] = (catMap[it.category] || 0) + it.price * it.qty;
    const k = it.name;
    if (!prodMap[k]) prodMap[k] = { name: it.name, category: it.category, sizeLabel: it.sizeLabel, qty: 0, rev: 0 };
    prodMap[k].qty += it.qty; prodMap[k].rev += it.price * it.qty;
  }));
  const byCat = Object.entries(catMap).map(([id, v]) => ({ id, v })).sort((a, b) => b.v - a.v);
  const catTotal = byCat.reduce((s, c) => s + c.v, 0) || 1;
  const topProducts = Object.values(prodMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

  // payment split
  const payMap = { pix: 0, card: 0, cash: 0 };
  cur.forEach(o => { payMap[o.payment] = (payMap[o.payment] || 0) + o.total; });

  const recent = cur.slice().sort((a, b) => b.createdAt - a.createdAt);

  return {
    orders, cur, rev, itemsSold, avg, delta, series, byCat, catTotal, topProducts, payMap, recent,
    count: cur.length, start, end, days,
    pending: orders.filter(o => o.status !== 'delivered' && startOfDay(o.createdAt) === today).length,
  };
}

/* ---------- period controls ---------- */
function PeriodControls({ mode, setMode, anchor, setAnchor }) {
  const today = startOfDay(Date.now());
  const step = mode === 'day' ? 1 : mode === '7d' ? 7 : 30;
  const atToday = anchor >= today;
  const go = (dir) => setAnchor(a => Math.min(today, a + dir * step * DAY));

  const { start } = rangeFor(anchor, mode);
  let label;
  if (mode === 'day') {
    label = anchor === today ? 'Hoje' : anchor === today - DAY ? 'Ontem' : new Date(anchor).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace(/\./g, '');
  } else {
    label = fmtShort(start) + ' – ' + fmtShort(anchor);
  }

  const opts = [{ id: 'day', label: 'Dia' }, { id: '7d', label: '7 dias' }, { id: '30d', label: '30 dias' }];
  return (
    <div className="amx-period-controls" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <div style={{ display: 'inline-flex', background: 'var(--amx-bg-2)', borderRadius: 999, padding: 4 }}>
        {opts.map(o => (
          <button key={o.id} onClick={() => setMode(o.id)} style={{ padding: '8px 15px', borderRadius: 999, fontWeight: 700, fontSize: 13.5, background: mode === o.id ? 'var(--amx-card)' : 'transparent', color: mode === o.id ? 'var(--amx-ink)' : 'var(--amx-muted)', boxShadow: mode === o.id ? 'var(--sh-sm)' : 'none', transition: 'all .15s' }}>{o.label}</button>
        ))}
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--amx-card)', borderRadius: 999, padding: 4, boxShadow: 'var(--sh-sm)' }}>
        <button onClick={() => go(-1)} style={navArrow} aria-label="anterior"><Icon.back width={18} height={18}/></button>
        <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 7, padding: '0 12px', fontWeight: 700, fontSize: 13.5, cursor: 'pointer', minWidth: mode === 'day' ? 96 : 128, justifyContent: 'center', textTransform: 'capitalize' }}>
          <Icon.clock width={15} height={15} style={{ color: 'var(--amx-orange-600)' }}/>
          {label}
          <input type="date" value={isoDate(anchor)} max={isoDate(today)} onChange={e => { if (e.target.value) setAnchor(Math.min(today, startOfDay(new Date(e.target.value + 'T00:00:00').getTime()))); }} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}/>
        </label>
        <button onClick={() => go(1)} disabled={atToday} style={{ ...navArrow, opacity: atToday ? .3 : 1, pointerEvents: atToday ? 'none' : 'auto' }} aria-label="próximo"><Icon.chevron width={18} height={18}/></button>
      </div>

      {!atToday && <button onClick={() => setAnchor(today)} className="amx-btn amx-btn--ghost" style={{ padding: '9px 14px', fontSize: 13 }}>Hoje</button>}
    </div>
  );
}
const navArrow = { width: 34, height: 34, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--amx-ink-2)', background: 'transparent' };

function KPI({ label, value, sub, delta, deltaLabel, accent }) {
  return (
    <PShell.Card pad={20} style={{ flex: 1, minWidth: 0 }} className="amx-kpi-card">
      <div style={{ fontSize: 13, color: 'var(--amx-muted)', fontWeight: 600 }}>{label}</div>
      <div className="amx-kpi-value" style={{ fontSize: 29, fontWeight: 800, letterSpacing: '-.03em', marginTop: 8, color: accent || 'var(--amx-ink)' }}>{value}</div>
      {delta !== undefined ? (
        <div className="amx-kpi-delta" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10, fontSize: 12.5, fontWeight: 700, padding: '4px 9px', borderRadius: 999, background: delta >= 0 ? 'var(--amx-green-50)' : '#FCEBE7', color: delta >= 0 ? 'var(--amx-green)' : 'var(--amx-red)' }}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(0)}% {deltaLabel}
        </div>
      ) : sub ? <div style={{ fontSize: 12.5, color: 'var(--amx-faint)', marginTop: 10, fontWeight: 600 }}>{sub}</div> : null}
    </PShell.Card>
  );
}

function RevenueChart({ series, title, subtitle, total }) {
  const max = Math.max(...series.map(s => s.rev), 1);
  const thin = series.length > 12;
  return (
    <PShell.Card style={{ flex: 2 }}>
      <div className="amx-chart-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div><h3 style={{ fontSize: 18, fontWeight: 800 }}>{title}</h3><div style={{ fontSize: 13, color: 'var(--amx-muted)', marginTop: 3 }}>{subtitle}</div></div>
        <div className="amx-pill" style={{ background: 'var(--amx-bg-2)', color: 'var(--amx-ink-2)' }}>Total {AMX.money(total)}</div>
      </div>
      <div className="amx-chart-scroll">
        <div className="amx-chart-inner" style={{ display: 'flex', alignItems: 'flex-end', gap: thin ? 4 : 12, height: 180 }}>
          {series.map((s) => (
            <div key={s.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end', minWidth: 0 }}>
              {!thin && <div style={{ fontSize: 11, fontWeight: 700, color: s.highlight ? 'var(--amx-orange-600)' : 'var(--amx-faint)', whiteSpace: 'nowrap' }}>{s.rev > 0 ? AMX.money(s.rev).replace('R$ ', '') : ''}</div>}
              <div title={AMX.money(s.rev)} style={{ width: '100%', maxWidth: thin ? 18 : 46, height: `${(s.rev / max) * 100}%`, minHeight: s.rev > 0 ? 6 : 3, borderRadius: '8px 8px 4px 4px', background: s.highlight ? 'var(--amx-orange)' : s.rev > 0 ? 'color-mix(in oklab, var(--amx-orange) 38%, var(--amx-bg-2))' : 'var(--amx-bg-2)', transition: 'height .4s ease' }}/>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--amx-muted)', textTransform: 'capitalize', height: 14, whiteSpace: 'nowrap' }}>{s.showLabel ? s.label : ''}</div>
            </div>
          ))}
        </div>
      </div>
    </PShell.Card>
  );
}

function PaymentSplit({ payMap }) {
  const total = (payMap.pix + payMap.card + payMap.cash) || 1;
  const rows = [
    { id: 'pix', label: 'Pix', icon: <Icon.pix width={16} height={16}/>, color: 'var(--amx-orange)' },
    { id: 'card', label: 'Cartão', icon: <Icon.card width={16} height={16}/>, color: 'var(--amx-copper)' },
    { id: 'cash', label: 'Dinheiro', icon: <Icon.cash width={16} height={16}/>, color: 'var(--amx-blue)' },
  ];
  return (
    <PShell.Card style={{ flex: 1 }}>
      <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 18 }}>Formas de pagamento</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {rows.map(r => (
          <div key={r.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7, color: r.color }}>{r.icon} {r.label}</span>
              <span style={{ fontWeight: 700, color: 'var(--amx-ink-2)' }}>{AMX.money(payMap[r.id])} <span style={{ color: 'var(--amx-faint)', fontWeight: 600 }}>· {Math.round(payMap[r.id] / total * 100)}%</span></span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--amx-bg-2)', overflow: 'hidden' }}>
              <div style={{ width: `${payMap[r.id] / total * 100}%`, height: '100%', borderRadius: 999, background: r.color }}/>
            </div>
          </div>
        ))}
      </div>
    </PShell.Card>
  );
}

function CategorySplit({ byCat, catTotal }) {
  return (
    <PShell.Card style={{ flex: 1 }}>
      <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 18 }}>Vendas por categoria</h3>
      {byCat.length === 0 && <div style={{ fontSize: 13.5, color: 'var(--amx-faint)', padding: '20px 0' }}>Sem vendas no período.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {byCat.slice(0, 6).map(c => (
          <div key={c.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}><CatGlyph id={c.id} size={16} color={`var(--c-${c.id})`}/> {AMX.catName(c.id)}</span>
              <span style={{ fontWeight: 700, color: 'var(--amx-ink-2)' }}>{AMX.money(c.v)}</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--amx-bg-2)', overflow: 'hidden' }}>
              <div style={{ width: `${(c.v / catTotal) * 100}%`, height: '100%', borderRadius: 999, background: `var(--c-${c.id})` }}/>
            </div>
          </div>
        ))}
      </div>
    </PShell.Card>
  );
}

function TopProducts({ topProducts }) {
  return (
    <PShell.Card style={{ flex: 1 }}>
      <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>Mais vendidos</h3>
      {topProducts.length === 0 && <div style={{ fontSize: 13.5, color: 'var(--amx-faint)', padding: '12px 0' }}>Sem vendas no período.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {topProducts.map((p, i) => (
          <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--amx-faint)', width: 18 }}>{i + 1}</span>
            <div style={{ width: 42, height: 42, flex: 'none' }}><ProductMedia product={p} rounded={10} showLabel={false}/></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.15 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: 'var(--amx-muted)' }}>{p.qty} un · {AMX.money(p.rev)}</div>
            </div>
          </div>
        ))}
      </div>
    </PShell.Card>
  );
}

function RecentOrders({ recent, goPedidos }) {
  return (
    <PShell.Card style={{ flex: 2 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 18, fontWeight: 800 }}>Pedidos do período</h3>
        <button onClick={goPedidos} style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--amx-orange-600)', display: 'flex', alignItems: 'center', gap: 3 }}>Ver todos <Icon.chevron width={15} height={15}/></button>
      </div>
      {recent.length === 0 && <div style={{ fontSize: 13.5, color: 'var(--amx-faint)', padding: '20px 0' }}>Nenhum pedido neste período.</div>}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {recent.slice(0, 6).map((o, i) => (
          <div key={o.id} className="amx-recent-row" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0', borderTop: i ? '1px solid var(--amx-line)' : 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--amx-bg-2)', display: 'grid', placeItems: 'center', fontWeight: 800, color: 'var(--amx-ink-2)', flex: 'none' }}>{o.customer[0]}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{o.customer}</div>
              <div style={{ fontSize: 12, color: 'var(--amx-muted)' }} className="amx-mono">{o.id} · {new Date(o.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            <PShell.StatusBadge status={o.status} dot/>
            <div className="amx-recent-total" style={{ fontWeight: 800, fontSize: 15, width: 90, textAlign: 'right' }}>{AMX.money(o.total)}</div>
          </div>
        ))}
      </div>
    </PShell.Card>
  );
}

function Dashboard({ setActive }) {
  const [mode, setMode] = useState('day');
  const [anchor, setAnchor] = useState(() => startOfDay(Date.now()));
  const [, force] = useState(0);
  useEffect(() => AMX.subscribe(() => force(x => x + 1)), []);
  const m = useMetrics(anchor, mode);

  const periodWord = mode === 'day' ? 'no dia' : mode === '7d' ? 'nos 7 dias' : 'nos 30 dias';
  const deltaLabel = mode === 'day' ? 'vs. dia anterior' : 'vs. período anterior';
  const chartTitle = mode === 'day' ? 'Vendas por horário' : 'Faturamento';
  const chartSub = mode === 'day' ? 'Identifique os horários de pico' : (mode === '7d' ? 'Dia a dia · 7 dias' : 'Dia a dia · 30 dias');

  return (
    <div>
      <PShell.TopBar title="Visão geral" subtitle={`${m.count} ${m.count === 1 ? 'venda' : 'vendas'} ${periodWord} · ${m.pending} em aberto hoje`}
        right={<PeriodControls mode={mode} setMode={setMode} anchor={anchor} setAnchor={setAnchor} />} />

      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }} className="amx-kpis">
        <KPI label={`Faturamento ${periodWord}`} value={AMX.money(m.rev)} delta={m.delta} deltaLabel={deltaLabel} accent="var(--amx-orange-600)"/>
        <KPI label="Pedidos" value={m.count}/>
        <KPI label="Ticket médio" value={AMX.money(m.avg)}/>
        <KPI label="Itens vendidos" value={m.itemsSold}/>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'stretch' }} className="amx-row">
        <RevenueChart series={m.series} title={chartTitle} subtitle={chartSub} total={m.rev}/>
        <PaymentSplit payMap={m.payMap}/>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'stretch' }} className="amx-row">
        <RecentOrders recent={m.recent} goPedidos={() => setActive('pedidos')}/>
        <CategorySplit byCat={m.byCat} catTotal={m.catTotal}/>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }} className="amx-row">
        <TopProducts topProducts={m.topProducts}/>
        <div style={{ flex: 1 }}/>
      </div>
    </div>
  );
}

window.PDashboard = { Dashboard };
