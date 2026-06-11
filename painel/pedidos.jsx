/* Amazon Mix — Painel: Pedidos / Separação (kanban) */

const FLOW = { new: 'separating', separating: 'ready', ready: 'out' };
const ACTION = { new: 'Iniciar separação', separating: 'Marcar como pronto', ready: 'Saiu para entrega' };
const COLS = [
  { id: 'new', title: 'Novos' },
  { id: 'separating', title: 'Em separação' },
  { id: 'ready', title: 'Prontos' },
  { id: 'done', title: 'Saiu / entregue' },
];

function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'agora';
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60); if (h < 24) return `há ${h}h`;
  return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function OrderCard({ o, checks, toggle, onPrint }) {
  const total = o.items.reduce((a, it) => a + it.qty, 0);
  const done = o.items.filter(it => checks[it.id]).reduce((a, it) => a + it.qty, 0);
  const interactive = o.status === 'separating';
  const allChecked = o.items.every(it => checks[it.id]);
  return (
    <div className="amx-card" style={{ padding: 14, borderRadius: 16, boxShadow: 'var(--sh-sm)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="amx-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--amx-ink)', background: 'var(--amx-bg-2)', padding: '3px 8px', borderRadius: 7 }}>{o.id}</span>
        <span style={{ fontSize: 12, color: 'var(--amx-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><Icon.clock width={13} height={13}/> {timeAgo(o.createdAt)}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 15 }}>{o.customer}</div>
      <div style={{ fontSize: 12.5, color: 'var(--amx-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}><Icon.pin width={13} height={13}/> {o.address}</div>

      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {o.items.map(it => {
          const ck = !!checks[it.id];
          return (
            <button key={it.id} onClick={() => interactive && toggle(o.id, it.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '7px 8px', borderRadius: 10, textAlign: 'left', width: '100%',
              background: ck ? 'var(--amx-green-50)' : 'var(--amx-bg)', cursor: interactive ? 'pointer' : 'default',
            }}>
              <span style={{ width: 22, height: 22, borderRadius: 7, flex: 'none', display: 'grid', placeItems: 'center', background: ck ? 'var(--amx-green)' : '#fff', color: '#fff', boxShadow: ck ? 'none' : 'inset 0 0 0 1.5px var(--amx-line-2)' }}>{ck && <Icon.check width={14} height={14}/>}</span>
              <span style={{ width: 26, height: 26, flex: 'none' }}><ProductMedia product={it} rounded={7} showLabel={false}/></span>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 600, textDecoration: ck ? 'line-through' : 'none', color: ck ? 'var(--amx-muted)' : 'var(--amx-ink)' }}>
                {it.name}
                {it.addons && it.addons.length > 0 && <span style={{ display: 'block', fontSize: 11, color: 'var(--amx-orange-700)', fontWeight: 600 }}>+ {it.addons.map(a => a.name).join(', ')}</span>}
                {it.note && <span style={{ display: 'block', fontSize: 11, color: 'var(--amx-muted)', fontStyle: 'italic' }}>“{it.note}”</span>}
              </span>
              <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--amx-orange-600)' }}>×{it.qty}</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--amx-line)' }}>
        <button onClick={() => onPrint(o)} style={{ fontSize: 12, fontWeight: 700, color: 'var(--amx-ink-2)', display: 'flex', alignItems: 'center', gap: 5 }}>⎙ Comanda</button>
        <div style={{ fontWeight: 800, fontSize: 15 }}>{AMX.money(o.total)}</div>
      </div>
      <div style={{ fontSize: 12.5, color: 'var(--amx-muted)', marginTop: 4 }}>{PShell.PAYMENT[o.payment]}{o.troco ? ` · troco p/ ${o.troco}` : ''}{o.discount > 0 ? ` · cupom ${o.coupon}` : ''}</div>

      {interactive && <div style={{ fontSize: 12, color: 'var(--amx-muted)', textAlign: 'center', marginTop: 8 }}>{done}/{total} itens separados</div>}

      {FLOW[o.status] && (
        <button className="amx-btn amx-btn--block" onClick={() => AMX.setOrderStatus(o.id, FLOW[o.status])}
          disabled={o.status === 'separating' && !allChecked}
          style={{ marginTop: 10, padding: 12, fontSize: 14, background: o.status === 'ready' ? 'var(--amx-green)' : 'var(--amx-ink)', color: '#fff' }}>
          {ACTION[o.status]} <Icon.chevron width={16} height={16}/>
        </button>
      )}
    </div>
  );
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.start(); o.stop(ctx.currentTime + 0.5);
    setTimeout(() => { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.connect(g2); g2.connect(ctx.destination); o2.type='sine'; o2.frequency.value=1175; g2.gain.setValueAtTime(0.001,ctx.currentTime); g2.gain.exponentialRampToValueAtTime(0.25,ctx.currentTime+0.02); g2.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.4); o2.start(); o2.stop(ctx.currentTime+0.4); }, 180);
  } catch (e) {}
}

function Comanda({ order, onClose }) {
  const itemsTotal = order.items.reduce((s, it) => s + it.price * it.qty, 0);
  return (
    <LojaCart.Overlay onClose={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width: 'min(360px, 94vw)', maxHeight: '92vh', overflow: 'auto', background: '#fff', borderRadius: 18, animation: 'amxPop .2s ease' }}>
        <div className="amx-print" style={{ padding: '22px 24px', fontFamily: 'var(--font-mono)', color: '#000' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px dashed #ccc', paddingBottom: 12, marginBottom: 12 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, letterSpacing: '-.02em' }}>AMAZON MIX</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>conveniência · delivery</div>
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{order.id}</b><span>{new Date(order.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>
            <div>Cliente: {order.customer}</div>
            <div>Tel: {order.phone || '—'}</div>
            <div>End: {order.address}</div>
          </div>
          <div style={{ borderTop: '2px dashed #ccc', margin: '12px 0', paddingTop: 12, fontSize: 12.5 }}>
            {order.items.map((it, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span><b>{it.qty}x</b> {it.name}</span><span>{AMX.money(it.price * it.qty)}</span></div>
                {it.addons && it.addons.length > 0 && <div style={{ paddingLeft: 18, fontSize: 11 }}>+ {it.addons.map(a => a.name).join(', ')}</div>}
                {it.note && <div style={{ paddingLeft: 18, fontSize: 11, fontStyle: 'italic' }}>obs: {it.note}</div>}
              </div>
            ))}
          </div>
          <div style={{ borderTop: '2px dashed #ccc', paddingTop: 12, fontSize: 12.5, lineHeight: 1.7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{AMX.money(order.subtotal)}</span></div>
            {order.discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Desconto {order.coupon}</span><span>- {AMX.money(order.discount)}</span></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Entrega</span><span>{order.fee === 0 ? 'Grátis' : AMX.money(order.fee)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, marginTop: 6 }}><span>TOTAL</span><span>{AMX.money(order.total)}</span></div>
            <div style={{ marginTop: 8 }}>Pagamento: {PShell.PAYMENT[order.payment]}{order.troco ? ` (troco p/ ${order.troco})` : ''}</div>
          </div>
          <div style={{ textAlign: 'center', fontSize: 11, marginTop: 14, borderTop: '2px dashed #ccc', paddingTop: 12 }}>Obrigado pela preferência! 🧊</div>
        </div>
        <div style={{ display: 'flex', gap: 10, padding: '0 24px 22px' }} className="amx-noprint">
          <button className="amx-btn amx-btn--ghost" style={{ flex: 1 }} onClick={onClose}>Fechar</button>
          <button className="amx-btn amx-btn--dark" style={{ flex: 1 }} onClick={() => window.print()}>⎙ Imprimir</button>
        </div>
      </div>
    </LojaCart.Overlay>
  );
}

function Pedidos() {
  const [orders, setOrders] = useState(() => AMX.getOrders());
  const [checks, setChecks] = useState({});
  const [comanda, setComanda] = useState(null);
  const [sound, setSound] = useState(() => localStorage.getItem('amx_sound') !== '0');
  const prevNew = useRef(orders.filter(o => o.status === 'new').length);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => AMX.subscribe(() => {
    const fresh = AMX.getOrders();
    const n = fresh.filter(o => o.status === 'new').length;
    if (n > prevNew.current && soundRef.current) beep();
    prevNew.current = n;
    setOrders(fresh);
  }), []);
  useEffect(() => { localStorage.setItem('amx_sound', sound ? '1' : '0'); }, [sound]);

  const toggle = (oid, iid) => setChecks(c => ({ ...c, [iid]: !c[iid] }));
  const byCol = (id) => id === 'done' ? orders.filter(o => o.status === 'out' || o.status === 'delivered').slice(0, 12) : orders.filter(o => o.status === id);

  return (
    <div>
      <PShell.TopBar title="Pedidos" subtitle="Acompanhe e separe os pedidos em tempo real. Ao marcar “Saiu para entrega”, o pedido vai para o app do entregador."
        right={<button onClick={() => setSound(s => !s)} className="amx-btn amx-btn--ghost" style={{ padding: '10px 16px' }}>{sound ? '🔔 Som ligado' : '🔕 Som desligado'}</button>} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(250px, 1fr))', gap: 14, alignItems: 'start' }} className="amx-kanban">
        {COLS.map(col => {
          const list = byCol(col.id);
          const s = PShell.STATUS[col.id === 'done' ? 'delivered' : col.id];
          return (
            <div key={col.id} style={{ background: 'var(--amx-bg-2)', borderRadius: 18, padding: 12, minHeight: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px 12px' }}>
                <span style={{ width: 9, height: 9, borderRadius: 999, background: s.color }}/>
                <h3 style={{ fontSize: 15, fontWeight: 800 }}>{col.title}</h3>
                <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 800, color: 'var(--amx-muted)', background: '#fff', borderRadius: 999, padding: '2px 9px' }}>{list.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {list.length === 0 && <div style={{ textAlign: 'center', padding: '24px 10px', fontSize: 13, color: 'var(--amx-faint)' }}>Nenhum pedido aqui</div>}
                {list.map(o => <OrderCard key={o.id} o={o} checks={checks} toggle={toggle} onPrint={setComanda}/>)}
              </div>
            </div>
          );
        })}
      </div>
      {comanda && <Comanda order={comanda} onClose={() => setComanda(null)} />}
    </div>
  );
}

window.PPedidos = { Pedidos };
