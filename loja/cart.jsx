/* Amazon Mix — Loja: detalhe do produto, carrinho, checkout, sucesso */

function Overlay({ onClose, children, align = 'center' }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(20,16,12,.42)', backdropFilter: 'blur(3px)', display: 'flex', justifyContent: align === 'right' ? 'flex-end' : 'center', alignItems: align === 'center' ? 'center' : 'stretch', animation: 'amxOverlay .2s ease' }}>
      {children}
    </div>
  );
}

/* ---------- product detail (com adicionais + observação) ---------- */
function ProductDetail({ product: p, onAdd, onClose }) {
  const out = !p.available || p.stock <= 0;
  const group = AMX.addonsFor(p.category);
  const [addons, setAddons] = useState(group && group.max === 1 ? [group.options[0]] : []);
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);
  const unit = LojaExtras.lineUnit(p, addons);
  return (
    <Overlay onClose={onClose}>
      <div onClick={e => e.stopPropagation()} className="amx-card amx-product-modal" style={{ width: 'min(560px, 94vw)', maxHeight: '92vh', overflow: 'auto', animation: 'amxPop .22s ease', borderRadius: 26 }}>
        <div style={{ position: 'relative', padding: 18 }}>
          <button onClick={onClose} style={closeBtn}><Icon.x/></button>
          <div style={{ aspectRatio: '16/10' }}><ProductMedia product={p} rounded={18} showLabel={false}/></div>
        </div>
        <div style={{ padding: '6px 26px 26px' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <span className="amx-pill" style={{ background: `color-mix(in oklab, var(--c-${p.category}) 14%, #fff)`, color: `var(--c-${p.category})` }}><CatGlyph id={p.category} size={15} color="currentColor"/> {AMX.catName(p.category)}</span>
            <Tag kind={p.tag}/>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 800 }}>{p.name}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, color: 'var(--amx-muted)', fontSize: 13.5 }}>
            <span className="amx-mono">{p.sizeLabel}</span>{p.sold > 0 && <span>· {p.sold}+ vendidos</span>}
          </div>
          <p style={{ color: 'var(--amx-ink-2)', fontSize: 14.5, lineHeight: 1.55, marginTop: 14 }}>
            Servido bem gelado, do nosso freezer direto pra sua casa. Disponível para entrega imediata na região.
          </p>

          {!out && <LojaExtras.AddonPicker category={p.category} addons={addons} setAddons={setAddons} note={note} setNote={setNote} />}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, paddingTop: 20, borderTop: '1px solid var(--amx-line)', gap: 14 }}>
            {out ? <span style={{ fontWeight: 700, color: 'var(--amx-muted)' }}>Esgotado no momento</span> : <>
              <QtyStepper value={qty} onChange={(q) => setQty(Math.max(1, q))}/>
              <button className="amx-btn amx-btn--primary" onClick={() => { onAdd(addons, note, qty); onClose(); }} style={{ flex: 1, padding: '14px 22px' }}>
                <Icon.plus/> Adicionar · {AMX.money(unit * qty)}
              </button>
            </>}
          </div>
        </div>
      </div>
    </Overlay>
  );
}

/* ---------- cart drawer (linhas com adicionais) ---------- */
function CartDrawer({ cart, products, setQty, onClose, onCheckout }) {
  const settings = AMX.getSettings();
  const lines = Object.entries(cart).map(([key, l]) => ({ key, p: products.find(x => x.id === l.id), l })).filter(x => x.p && x.l.qty > 0);
  const subtotal = lines.reduce((s, { p, l }) => s + LojaExtras.lineUnit(p, l.addons, l.unitDiscount) * l.qty, 0);
  const FREE = settings.freeShip, fee = subtotal >= FREE || subtotal === 0 ? 0 : settings.fee;
  const pct = Math.min(100, (subtotal / FREE) * 100);
  const belowMin = subtotal > 0 && subtotal < settings.minOrder;
  return (
    <Overlay onClose={onClose} align="right">
      <div onClick={e => e.stopPropagation()} style={{ width: 'min(440px, 96vw)', background: 'var(--amx-bg)', height: '100%', display: 'flex', flexDirection: 'column', animation: 'amxSlideIn .26s cubic-bezier(.2,.8,.2,1)' }}>
        <div style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--amx-line)' }}>
          <h2 style={{ fontSize: 21, fontWeight: 800 }}>Sua sacola</h2>
          <button onClick={onClose} style={{ ...closeBtn, position: 'static' }}><Icon.x/></button>
        </div>

        {lines.length === 0 ? (
          <div style={{ flex: 1, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 30, color: 'var(--amx-muted)' }}>
            <div>
              <div style={{ width: 84, height: 84, borderRadius: 999, overflow: 'hidden', margin: '0 auto 16px', boxShadow: 'var(--sh-md)', background: '#F4ECDD', opacity: .9 }}><img src="assets/logo-amazonmix.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/></div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--amx-ink)' }}>Sua sacola está vazia</div>
              <div style={{ fontSize: 14, marginTop: 4 }}>Que tal um açaí ou uma cerveja geladinha? 🌿</div>
            </div>
          </div>
        ) : (
          <>
            <div style={{ padding: '14px 22px 4px' }}>
              <div style={{ background: 'var(--amx-card)', borderRadius: 14, padding: '12px 14px', boxShadow: 'var(--sh-sm)' }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: fee === 0 ? 'var(--amx-green)' : 'var(--amx-ink-2)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {fee === 0 ? <><Icon.check width={16} height={16}/> Você ganhou frete grátis!</> : <>Faltam <b>{AMX.money(FREE - subtotal)}</b> para o frete grátis</>}
                </div>
                <div style={{ height: 7, borderRadius: 999, background: 'var(--amx-bg-2)', overflow: 'hidden' }}><div style={{ width: pct + '%', height: '100%', borderRadius: 999, background: fee === 0 ? 'var(--amx-green)' : 'var(--amx-orange)', transition: 'width .3s' }}/></div>
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: '10px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lines.map(({ key, p, l }) => (
                <div key={key} className="amx-card" style={{ display: 'flex', gap: 12, padding: 10 }}>
                  <div style={{ width: 60, height: 60, flex: 'none' }}><ProductMedia product={p} rounded={11} showLabel={false}/></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.15 }}>{p.name}</div>
                    {l.addons && l.addons.length > 0 && <div style={{ fontSize: 11.5, color: 'var(--amx-muted)', marginTop: 2 }}>+ {l.addons.map(a => a.name).join(', ')}</div>}
                    {l.comboName && <div style={{ fontSize: 11.5, color: 'var(--amx-green)', fontWeight: 700, marginTop: 2 }}>{l.comboName} · desconto {AMX.money(l.unitDiscount)}</div>}
                    {l.note && <div style={{ fontSize: 11.5, color: 'var(--amx-faint)', fontStyle: 'italic', marginTop: 1 }}>“{l.note}”</div>}
                    <div style={{ fontWeight: 800, fontSize: 14.5, marginTop: 4, color: 'var(--amx-orange-600)' }}>{AMX.money(LojaExtras.lineUnit(p, l.addons, l.unitDiscount))}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}><QtyStepper value={l.qty} onChange={(q) => setQty(key, q)} size="sm"/></div>
                </div>
              ))}
            </div>
            <div style={{ padding: '16px 22px 22px', borderTop: '1px solid var(--amx-line)', background: 'var(--amx-card)' }}>
              <Row label="Subtotal" value={AMX.money(subtotal)}/>
              <Row label="Taxa de entrega" value={fee === 0 ? 'Grátis' : AMX.money(fee)} green={fee === 0}/>
              <Row label="Total" value={AMX.money(subtotal + fee)} big/>
              {belowMin && <div style={{ fontSize: 12.5, color: 'var(--amx-red)', fontWeight: 600, textAlign: 'center', marginTop: 10 }}>Pedido mínimo de {AMX.money(settings.minOrder)} — faltam {AMX.money(settings.minOrder - subtotal)}</div>}
              <button className="amx-btn amx-btn--primary amx-btn--block" style={{ marginTop: 14, padding: 16 }} disabled={belowMin} onClick={onCheckout}>Ir para o pagamento <Icon.chevron/></button>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

function Row({ label, value, big, green }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: big ? '10px 0 0' : '4px 0' }}>
      <span style={{ fontSize: big ? 16 : 13.5, fontWeight: big ? 800 : 600, color: big ? 'var(--amx-ink)' : 'var(--amx-muted)' }}>{label}</span>
      <span style={{ fontSize: big ? 22 : 14, fontWeight: big ? 800 : 700, color: green ? 'var(--amx-green)' : 'var(--amx-ink)' }}>{value}</span>
    </div>
  );
}

const closeBtn = { position: 'absolute', top: 18, right: 18, width: 38, height: 38, borderRadius: 999, background: 'rgba(255,255,255,.9)', boxShadow: 'var(--sh-sm)', display: 'grid', placeItems: 'center', color: 'var(--amx-ink)', zIndex: 5 };

window.LojaCart = { Overlay, ProductDetail, CartDrawer, Row, closeBtn };
