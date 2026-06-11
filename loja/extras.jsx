/* Amazon Mix — Loja: extras (combos, adicionais, tracking, meus pedidos, helpers) */

const STORE_WA = '5511999990000'; // número da loja (demo)
function waLink(num, text) { return `https://wa.me/${num}?text=${encodeURIComponent(text)}`; }
function mapsLink(addr) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`; }

const TRACK_STEPS = [
  { id: 'new', label: 'Pedido recebido', desc: 'Confirmamos seu pedido' },
  { id: 'separating', label: 'Em separação', desc: 'Separando tudo geladinho' },
  { id: 'ready', label: 'Pronto', desc: 'Aguardando o entregador' },
  { id: 'out', label: 'Saiu para entrega', desc: 'A caminho do seu endereço' },
  { id: 'delivered', label: 'Entregue', desc: 'Bom proveito! 🎉' },
];
function trackIndex(status) { const i = TRACK_STEPS.findIndex(s => s.id === status); return i < 0 ? 0 : i; }

function lineUnit(product, addons, unitDiscount = 0) {
  return Math.max(0, product.price + (addons || []).reduce((s, a) => s + a.price, 0) - (unitDiscount || 0));
}
function lineKey(id, addons, note, variant = '') {
  return id + '|' + (addons || []).map(a => a.id).sort().join(',') + '|' + (note || '').trim() + '|' + variant;
}

/* ---------- adicionais ---------- */
function AddonPicker({ category, addons, setAddons, note, setNote }) {
  const group = AMX.addonsFor(category);
  const has = (id) => addons.some(a => a.id === id);
  function toggle(opt) {
    if (group.max === 1) { setAddons([opt]); return; }
    if (has(opt.id)) setAddons(addons.filter(a => a.id !== opt.id));
    else if (addons.length < group.max) setAddons([...addons, opt]);
  }
  return (
    <div style={{ marginTop: 18 }}>
      {group && <>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
          <h4 style={{ fontSize: 15, fontWeight: 800 }}>{group.title}</h4>
          <span style={{ fontSize: 12, color: 'var(--amx-muted)' }}>{group.max === 1 ? 'escolha 1' : `até ${group.max}`}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          {group.options.map(opt => {
            const on = has(opt.id);
            return (
              <button key={opt.id} onClick={() => toggle(opt)} style={{
                display: 'flex', alignItems: 'center', gap: 9, padding: '11px 12px', borderRadius: 12, textAlign: 'left',
                background: on ? 'var(--amx-orange-50)' : 'var(--amx-bg-2)', boxShadow: on ? 'inset 0 0 0 1.5px var(--amx-orange)' : 'none', transition: 'all .12s',
              }}>
                <span style={{ width: 20, height: 20, borderRadius: group.max === 1 ? 999 : 6, flex: 'none', display: 'grid', placeItems: 'center', background: on ? 'var(--amx-orange)' : '#fff', color: '#fff', boxShadow: on ? 'none' : 'inset 0 0 0 1.5px var(--amx-line-2)' }}>{on && <Icon.check width={13} height={13}/>}</span>
                <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{opt.name}</span>
                {opt.price > 0 && <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--amx-orange-700)' }}>+{AMX.money(opt.price).replace('R$ ', '')}</span>}
              </button>
            );
          })}
        </div>
      </>}
      <h4 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Observação</h4>
      <input className="amx-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Ex: bem gelado, sem canudo…" />
    </div>
  );
}

/* ---------- combos ---------- */
function CombosRow({ products, onAddCombo }) {
  return (
    <div style={{ maxWidth: 1180, margin: '24px auto 0', padding: '0 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--amx-red)', color: '#fff', display: 'grid', placeItems: 'center' }}><Icon.spark width={20} height={20}/></span>
        <h3 style={{ fontSize: 20, fontWeight: 800 }}>Combos & promoções</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
        {AMX.COMBOS.map(combo => {
          const items = combo.items.map(n => products.find(p => p.name === n)).filter(Boolean);
          const full = items.reduce((s, p) => s + p.price, 0);
          const price = full - combo.save;
          return (
            <div key={combo.id} className="amx-card amx-prod amx-combo-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', overflow: 'hidden' }}>
              <span className="amx-mono" style={{ position: 'absolute', top: 14, right: 14, fontSize: 10, fontWeight: 700, background: 'var(--amx-red)', color: '#fff', padding: '3px 8px', borderRadius: 6 }}>ECONOMIZE {AMX.money(combo.save).replace('R$ ', 'R$')}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {items.slice(0, 4).map((p, i) => <div key={i} style={{ width: 50, height: 50, flex: 'none' }}><ProductMedia product={p} rounded={10} showLabel={false}/></div>)}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{combo.name}</div>
                <div style={{ fontSize: 13, color: 'var(--amx-muted)', marginTop: 2 }}>{combo.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                <div style={{ lineHeight: 1 }}>
                  <span style={{ fontSize: 12, color: 'var(--amx-faint)', textDecoration: 'line-through' }}>{AMX.money(full)}</span>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--amx-red)' }}>{AMX.money(price)}</div>
                </div>
                <button className="amx-btn amx-btn--dark" onClick={() => onAddCombo(combo, items)} style={{ padding: '11px 16px' }}><Icon.plus/> Adicionar</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- order tracking ---------- */
function Tracking({ order, onClose, embedded }) {
  const [o, setO] = useState(order);
  useEffect(() => AMX.subscribe(() => { const fresh = AMX.getOrders().find(x => x.id === order.id); if (fresh) setO(fresh); }), []);
  const idx = trackIndex(o.status);
  const inner = (
    <div className="amx-card" style={{ width: embedded ? 'auto' : 'min(480px, 94vw)', maxHeight: '92vh', overflow: 'auto', borderRadius: 24, padding: 28, animation: embedded ? 'none' : 'amxPop .25s ease' }}>
      {!embedded && <button onClick={onClose} style={{ ...LojaCart.closeBtn, background: 'var(--amx-bg-2)' }}><Icon.x/></button>}
      <div className="amx-mono" style={{ fontSize: 12, color: 'var(--amx-muted)' }}>PEDIDO {o.id}</div>
      <h2 style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{TRACK_STEPS[idx].label}</h2>
      <p style={{ color: 'var(--amx-muted)', fontSize: 14, marginTop: 6 }}>{TRACK_STEPS[idx].desc}{o.status !== 'delivered' && ' · estimativa 15–25 min'}</p>

      <div style={{ marginTop: 22 }}>
        {TRACK_STEPS.map((s, i) => {
          const done = i < idx, current = i === idx;
          return (
            <div key={s.id} style={{ display: 'flex', gap: 14, paddingBottom: i < TRACK_STEPS.length - 1 ? 4 : 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 30, height: 30, borderRadius: 999, flex: 'none', display: 'grid', placeItems: 'center', background: done || current ? 'var(--amx-green)' : 'var(--amx-bg-2)', color: '#fff', boxShadow: current ? '0 0 0 5px var(--amx-green-50)' : 'none', transition: 'all .2s' }}>
                  {done ? <Icon.check width={17} height={17}/> : current ? <span style={{ width: 9, height: 9, borderRadius: 999, background: '#fff' }}/> : <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--amx-faint)' }}/>}
                </div>
                {i < TRACK_STEPS.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 26, background: done ? 'var(--amx-green)' : 'var(--amx-line)' }}/>}
              </div>
              <div style={{ paddingBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: done || current ? 'var(--amx-ink)' : 'var(--amx-faint)' }}>{s.label}</div>
                <div style={{ fontSize: 12.5, color: 'var(--amx-muted)' }}>{s.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      <a className="amx-btn amx-btn--ghost amx-btn--block" href={waLink(STORE_WA, `Olá! Sobre meu pedido ${o.id}`)} target="_blank" style={{ textDecoration: 'none', marginTop: 8 }}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.3-.2-2.8.8.8-2.8-.2-.3A8 8 0 0 1 12 4zm-2.4 4.3c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.2 2.4 1 2.9.8 3.4.7.5 0 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.2-.7.1l-.7.9c-.1.2-.3.2-.5.1-.3-.1-1.2-.5-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5l-1-2.2c-.2-.5-.4-.4-.6-.4z"/></svg>
        Falar no WhatsApp
      </a>
    </div>
  );
  if (embedded) return inner;
  return <LojaCart.Overlay onClose={onClose}>{inner}</LojaCart.Overlay>;
}

/* ---------- meus pedidos ---------- */
function MeusPedidos({ onClose, onTrack }) {
  const [phone, setPhone] = useState(() => (AMX.getProfile()?.phone) || '');
  const [searched, setSearched] = useState(!!(AMX.getProfile()?.phone));
  const orders = searched ? AMX.ordersByPhone(phone) : [];
  return (
    <LojaCart.Overlay onClose={onClose} align="right">
      <div onClick={e => e.stopPropagation()} style={{ width: 'min(420px, 96vw)', background: 'var(--amx-bg)', height: '100%', display: 'flex', flexDirection: 'column', animation: 'amxSlideIn .26s cubic-bezier(.2,.8,.2,1)' }}>
        <div style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--amx-line)' }}>
          <h2 style={{ fontSize: 21, fontWeight: 800 }}>Meus pedidos</h2>
          <button onClick={onClose} style={{ ...LojaCart.closeBtn, position: 'static', background: 'var(--amx-bg-2)' }}><Icon.x/></button>
        </div>
        <div style={{ padding: 22, display: 'flex', gap: 8 }}>
          <input className="amx-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Seu telefone do pedido" />
          <button className="amx-btn amx-btn--dark" onClick={() => setSearched(true)} style={{ padding: '0 16px' }}>Ver</button>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '0 22px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {searched && orders.length === 0 && <div style={{ textAlign: 'center', padding: 30, color: 'var(--amx-muted)', fontSize: 14 }}>Nenhum pedido encontrado para esse telefone.</div>}
          {orders.map(o => (
            <button key={o.id} onClick={() => onTrack(o)} className="amx-card" style={{ padding: 14, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div className="amx-mono" style={{ fontSize: 11.5, color: 'var(--amx-muted)' }}>{o.id}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>{o.items.length} itens · {AMX.money(o.total)}</div>
              </div>
              <PStatusMini status={o.status} />
              <Icon.chevron width={16} height={16} style={{ color: 'var(--amx-faint)' }} />
            </button>
          ))}
        </div>
      </div>
    </LojaCart.Overlay>
  );
}
function PStatusMini({ status }) {
  const map = { new: ['Recebido', 'var(--amx-orange)'], separating: ['Separando', 'var(--amx-blue)'], ready: ['Pronto', 'var(--amx-green)'], out: ['A caminho', 'var(--amx-orange-600)'], delivered: ['Entregue', 'var(--amx-muted)'] };
  const [t, c] = map[status] || map.new;
  return <span className="amx-pill" style={{ background: 'var(--amx-bg-2)', color: c, fontSize: 12 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: c }}/>{t}</span>;
}

/* ---------- closed banner ---------- */
function ClosedBanner({ settings }) {
  if (settings.open) return null;
  return (
    <div style={{ background: 'linear-gradient(100deg, #16221A, #2e2418)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '11px 16px', fontSize: 13.5, fontWeight: 600 }}>
      <span style={{ width: 26, height: 26, borderRadius: 999, overflow: 'hidden', flex: 'none', background: '#F4ECDD' }}><img src="assets/logo-amazonmix.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/></span>
      🌙 Estamos fechados no momento · horário <b>{settings.hours}</b>. Monte sua sacola e finalize quando reabrirmos.
    </div>
  );
}

window.LojaExtras = { STORE_WA, waLink, mapsLink, lineUnit, lineKey, AddonPicker, CombosRow, Tracking, MeusPedidos, ClosedBanner, TRACK_STEPS, trackIndex, PStatusMini };
