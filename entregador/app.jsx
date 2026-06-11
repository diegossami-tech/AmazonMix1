/* Amazon Mix — App do Entregador (mobile) */
const { useState, useEffect, useRef, useMemo } = React;

function money(n) { return AMX.money(n); }
function digits(s) { return (s || '').replace(/\D/g, ''); }
function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60); return `há ${h}h`;
}

function Stat({ label, value, color }) {
  return (
    <div style={{ flex: 1, background: 'rgba(255,255,255,.1)', borderRadius: 14, padding: '12px 14px' }}>
      <div style={{ fontSize: 22, fontWeight: 800, color: color || '#fff', letterSpacing: '-.02em' }}>{value}</div>
      <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.65)', fontWeight: 600, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Header({ deliveries, earnings }) {
  return (
    <div style={{ background: 'linear-gradient(155deg, var(--amx-ink), #2c2620)', color: '#fff', padding: '20px 20px 22px', borderRadius: '0 0 26px 26px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{ width: 46, height: 46, borderRadius: 999, overflow: 'hidden', flex: 'none', boxShadow: '0 2px 8px rgba(0,0,0,.25)', background: '#F4ECDD' }}>
            <img src="assets/logo-amazonmix.jpg" alt="AmazonMix" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Olá, Diego 👋</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>Entregador · pedemix.delivery</div>
          </div>
        </div>
        <span className="amx-pill" style={{ background: 'rgba(30,158,87,.25)', color: '#7ff0b0', fontWeight: 700, fontSize: 12 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: '#2BE07A' }}/> Online</span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Stat label="Entregas hoje" value={deliveries}/>
        <Stat label="A receber (entregas)" value={money(earnings)} color="#FFB68A"/>
      </div>
    </div>
  );
}

const PILL = { ready: ['Pronto p/ retirar', 'var(--amx-green)'], out: ['Em rota', 'var(--amx-orange-600)'] };

function DeliveryCard({ o, expanded, onToggle, onAdvance }) {
  const itemsCount = o.items.reduce((a, it) => a + it.qty, 0);
  const collect = o.payment === 'cash';
  const [pillT, pillC] = PILL[o.status] || PILL.ready;
  return (
    <div className="amx-card" style={{ borderRadius: 18, overflow: 'hidden', boxShadow: expanded ? 'var(--sh-md)' : 'var(--sh-sm)', transition: 'box-shadow .2s' }}>
      <button onClick={onToggle} style={{ width: '100%', textAlign: 'left', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <span className="amx-pill" style={{ background: o.status === 'ready' ? 'var(--amx-green-50)' : 'var(--amx-orange-50)', color: pillC, fontSize: 12 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: pillC }}/>{pillT}</span>
          <span style={{ fontSize: 12, color: 'var(--amx-muted)' }}>{timeAgo(o.createdAt)}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%' }}>
          <span style={{ color: 'var(--amx-orange)', marginTop: 2, flex: 'none' }}><Icon.pin width={22} height={22}/></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.2 }}>{o.address}</div>
            <div style={{ fontSize: 13, color: 'var(--amx-muted)', marginTop: 3 }}>{o.customer} · {itemsCount} {itemsCount > 1 ? 'itens' : 'item'} · <b className="amx-mono" style={{ color: 'var(--amx-ink-2)' }}>{o.id}</b></div>
          </div>
          <span style={{ color: 'var(--amx-faint)', transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform .2s', flex: 'none' }}><Icon.chevron/></span>
        </div>
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 700, padding: '7px 10px', borderRadius: 10, background: 'var(--amx-bg-2)', textAlign: 'center' }}>{PShell.PAYMENT[o.payment]}</span>
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 700, padding: '7px 10px', borderRadius: 10, background: collect ? '#FCEBE7' : 'var(--amx-green-50)', color: collect ? 'var(--amx-red)' : 'var(--amx-green)', textAlign: 'center' }}>{collect ? `Cobrar ${money(o.total)}` : `Pago · ${money(o.total)}`}</span>
        </div>
      </button>

      {expanded && (
        <div style={{ padding: '0 16px 16px', animation: 'amxFadeUp .2s ease' }}>
          {collect && o.troco && <div style={{ background: '#FFF7EC', border: '1px solid var(--amx-amber)', borderRadius: 12, padding: '10px 12px', fontSize: 13, fontWeight: 600, color: '#8A5A00', marginBottom: 12 }}>💵 Levar troco para {o.troco}</div>}

          <div style={{ background: 'var(--amx-bg)', borderRadius: 12, padding: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--amx-muted)', textTransform: 'uppercase', letterSpacing: '.03em', marginBottom: 8 }}>Itens ({itemsCount})</div>
            {o.items.map((it, i) => (
              <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'center', padding: '4px 0' }}>
                <span style={{ width: 22, textAlign: 'center', fontWeight: 800, fontSize: 13, color: 'var(--amx-orange-600)' }}>{it.qty}×</span>
                <span style={{ flex: 1, fontSize: 13.5 }}>{it.name}{it.addons && it.addons.length > 0 ? <span style={{ color: 'var(--amx-muted)' }}> (+{it.addons.map(a => a.name).join(', ')})</span> : ''}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <a href={LojaExtras.mapsLink(o.address)} target="_blank" className="amx-btn amx-btn--ghost" style={{ flex: 1, textDecoration: 'none', padding: 13 }}><Icon.pin width={18} height={18}/> Mapa</a>
            <a href={`tel:${digits(o.phone)}`} className="amx-btn amx-btn--ghost" style={{ flex: 1, textDecoration: 'none', padding: 13 }}>📞 Ligar</a>
            <a href={LojaExtras.waLink('55' + digits(o.phone), `Olá ${o.customer}! Sou o entregador da Amazon Mix, estou a caminho com seu pedido ${o.id} 🛵`)} target="_blank" className="amx-btn amx-btn--ghost" style={{ flex: 1, textDecoration: 'none', padding: 13 }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.3-.2-2.8.8.8-2.8-.2-.3A8 8 0 0 1 12 4zm-2.4 4.3c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.2 2.4 1 2.9.8 3.4.7.5 0 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.2-.7.1l-.7.9c-.1.2-.3.2-.5.1-.3-.1-1.2-.5-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5l-1-2.2c-.2-.5-.4-.4-.6-.4z"/></svg>
            </a>
          </div>

          {o.status === 'ready'
            ? <button className="amx-btn amx-btn--dark amx-btn--block" style={{ padding: 15 }} onClick={() => onAdvance(o, 'out')}>🛵 Peguei — sair para entrega</button>
            : <button className="amx-btn amx-btn--block" style={{ padding: 15, background: 'var(--amx-green)', color: '#fff' }} onClick={() => onAdvance(o, 'delivered')}><Icon.check/> Confirmar entrega</button>}
        </div>
      )}
    </div>
  );
}

function App() {
  const [orders, setOrders] = useState(() => AMX.getOrders());
  const [expanded, setExpanded] = useState(null);
  const [tab, setTab] = useState('fila'); // fila | feitas
  const [toast, setToast] = useState(null);
  useEffect(() => AMX.subscribe(() => setOrders(AMX.getOrders())), []);

  const queue = orders.filter(o => o.status === 'ready' || o.status === 'out')
    .sort((a, b) => (a.status === 'out' ? -1 : 1) - (b.status === 'out' ? -1 : 1));
  const done = orders.filter(o => o.status === 'delivered').slice(0, 15);
  const todayDone = orders.filter(o => o.status === 'delivered' && Date.now() - o.createdAt < 86400000);
  const earnings = todayDone.length * 6.9;

  function advance(o, status) {
    AMX.setOrderStatus(o.id, status);
    if (status === 'out') setExpanded(o.id);
    if (status === 'delivered') { setExpanded(null); setToast(`Pedido ${o.id} entregue! 🎉`); setTimeout(() => setToast(null), 2600); }
  }

  const list = tab === 'fila' ? queue : done;

  return (
    <div style={{ maxWidth: 460, margin: '0 auto', minHeight: '100vh', background: 'var(--amx-bg)', position: 'relative' }}>
      <Header deliveries={todayDone.length} earnings={earnings}/>

      <div style={{ display: 'flex', gap: 8, padding: '16px 16px 8px' }}>
        <button onClick={() => setTab('fila')} style={tabBtn(tab === 'fila')}>Minha fila {queue.length > 0 && <span style={countPill(tab === 'fila')}>{queue.length}</span>}</button>
        <button onClick={() => setTab('feitas')} style={tabBtn(tab === 'feitas')}>Entregues</button>
      </div>

      <div style={{ padding: '8px 16px 100px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {list.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--amx-muted)' }}>
            <div style={{ fontSize: 42, marginBottom: 10 }}>{tab === 'fila' ? '☕' : '📭'}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--amx-ink)' }}>{tab === 'fila' ? 'Nenhuma entrega na fila' : 'Nada entregue ainda'}</div>
            <div style={{ fontSize: 13.5, marginTop: 4 }}>{tab === 'fila' ? 'Quando a loja liberar um pedido, ele aparece aqui.' : 'Suas entregas concluídas aparecem aqui.'}</div>
          </div>
        )}
        {list.map(o => <DeliveryCard key={o.id} o={o} expanded={expanded === o.id} onToggle={() => setExpanded(e => e === o.id ? null : o.id)} onAdvance={advance}/>)}
      </div>

      {toast && <div style={{ position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)', background: 'var(--amx-green)', color: '#fff', padding: '12px 22px', borderRadius: 999, fontWeight: 700, fontSize: 14, boxShadow: 'var(--sh-lg)', zIndex: 50, animation: 'amxPop .3s ease', whiteSpace: 'nowrap' }}>{toast}</div>}

      <a href="index.html" style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 7, padding: '11px 18px', borderRadius: 999, background: 'var(--amx-ink)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 13, boxShadow: 'var(--sh-lg)', zIndex: 40 }}><Icon.spark width={15} height={15} style={{ color: 'var(--amx-orange)' }}/> Painéis</a>
    </div>
  );
}

function tabBtn(active) { return { flex: 1, padding: '11px 14px', borderRadius: 999, fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', background: active ? 'var(--amx-ink)' : 'var(--amx-card)', color: active ? '#fff' : 'var(--amx-ink-2)', boxShadow: active ? 'none' : 'var(--sh-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }; }
function countPill(active) { return { minWidth: 20, height: 20, padding: '0 6px', borderRadius: 999, background: active ? 'var(--amx-orange)' : 'var(--amx-bg-2)', color: active ? '#fff' : 'var(--amx-ink-2)', fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center' }; }

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
