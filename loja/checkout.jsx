/* Amazon Mix — Loja: checkout (identificação, entrega, pagamento, cupom) + sucesso */

function Segmented({ options, value, onChange }) {
  return (
    <div className="amx-segmented" style={{ display: 'inline-flex', background: 'var(--amx-bg-2)', borderRadius: 999, padding: 4, gap: 2 }}>
      {options.map(o => (
        <button key={o.id} onClick={() => onChange(o.id)} style={{
          padding: '9px 16px', borderRadius: 999, fontWeight: 700, fontSize: 13.5,
          background: value === o.id ? 'var(--amx-card)' : 'transparent', color: value === o.id ? 'var(--amx-ink)' : 'var(--amx-muted)',
          boxShadow: value === o.id ? 'var(--sh-sm)' : 'none', transition: 'all .15s',
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function Field({ label, children, span }) {
  return <div style={{ gridColumn: span ? '1 / -1' : 'auto' }}><label className="amx-label">{label}</label>{children}</div>;
}

function PayOption({ active, onClick, icon, title, sub }) {
  return (
    <button className="amx-pay-option" onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 13, padding: '14px 16px', borderRadius: 16, width: '100%', textAlign: 'left',
      background: 'var(--amx-card)', boxShadow: active ? 'inset 0 0 0 2px var(--amx-orange), var(--sh-sm)' : 'inset 0 0 0 1.5px var(--amx-line-2)', transition: 'all .15s',
    }}>
      <span style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', flex: 'none', background: active ? 'var(--amx-orange-50)' : 'var(--amx-bg-2)', color: active ? 'var(--amx-orange-600)' : 'var(--amx-ink-2)' }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: 'var(--amx-muted)' }}>{sub}</div>
      </div>
      <span style={{ width: 22, height: 22, borderRadius: 999, border: '2px solid ' + (active ? 'var(--amx-orange)' : 'var(--amx-line-2)'), display: 'grid', placeItems: 'center' }}>{active && <span style={{ width: 11, height: 11, borderRadius: 999, background: 'var(--amx-orange)' }}/>}</span>
    </button>
  );
}

function Checkout({ cart, products, settings, onClose, onSuccess }) {
  const prof = AMX.getProfile();
  const lines = Object.entries(cart).map(([key, l]) => ({ key, p: products.find(x => x.id === l.id), l })).filter(x => x.p && x.l.qty > 0);
  const subtotal = lines.reduce((s, { p, l }) => s + LojaExtras.lineUnit(p, l.addons, l.unitDiscount) * l.qty, 0);

  const [mode, setMode] = useState('guest');
  const [name, setName] = useState(prof?.name || '');
  const [phone, setPhone] = useState(prof?.phone || '');
  const [email, setEmail] = useState(prof?.email || '');
  const [pass, setPass] = useState('');
  const [cep, setCep] = useState(prof?.cep || '');
  const [street, setStreet] = useState(prof?.street || '');
  const [num, setNum] = useState(prof?.num || '');
  const [comp, setComp] = useState(prof?.comp || '');
  const [bairro, setBairro] = useState(prof?.bairro || '');
  const [pay, setPay] = useState('pix');
  const [troco, setTroco] = useState('');
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [placing, setPlacing] = useState(false);
  const [saveAddr, setSaveAddr] = useState(true);

  // coupon math
  let discount = 0, freeship = false;
  if (applied) {
    if (subtotal >= applied.min) {
      if (applied.type === 'percent') discount = subtotal * applied.value / 100;
      else if (applied.type === 'fixed') discount = applied.value;
      else if (applied.type === 'freeship') freeship = true;
    }
  }
  const baseFee = subtotal >= settings.freeShip ? 0 : settings.fee;
  const fee = freeship ? 0 : baseFee;
  const total = Math.max(0, subtotal - discount) + fee;
  const belowMin = subtotal < settings.minOrder;
  const valid = settings.open && !belowMin && name.trim() && phone.trim() && street.trim() && num.trim() && (mode === 'guest' || (email.trim() && pass.trim()));

  function applyCoupon() {
    const c = AMX.validateCoupon(coupon);
    if (!c) { setApplied(null); setCouponMsg('Cupom inválido'); return; }
    if (subtotal < c.min) { setApplied(c); setCouponMsg(`Válido a partir de ${AMX.money(c.min)}`); return; }
    setApplied(c); setCouponMsg('Cupom aplicado! ' + c.label);
  }

  function finish() {
    if (!valid || placing) return;
    setPlacing(true);
    const address = `${street}, ${num}${comp ? ' — ' + comp : ''} · ${bairro}`;
    if (saveAddr) AMX.saveProfile({ name, phone, email, cep, street, num, comp, bairro });
    setTimeout(() => {
      const order = AMX.placeOrder({
        customer: name, phone, account: mode === 'account',
        items: lines.map(({ p, l }) => ({ id: p.id, name: p.name, price: LojaExtras.lineUnit(p, l.addons, l.unitDiscount), basePrice: p.price, sizeLabel: p.sizeLabel, category: p.category, qty: l.qty, addons: l.addons, note: l.note, comboName: l.comboName || null, unitDiscount: l.unitDiscount || 0 })),
        subtotal, fee, discount, coupon: applied ? applied.code : null, total,
        payment: pay, troco: pay === 'cash' ? troco : null, address, cep,
      });
      onSuccess(order);
    }, 1100);
  }

  return (
    <LojaCart.Overlay onClose={onClose} align="stretch">
      <div onClick={e => e.stopPropagation()} style={{ width: '100%', background: 'var(--amx-bg)', overflow: 'auto', animation: 'amxFadeUp .25s ease' }}>
        <div style={{ position: 'sticky', top: 0, zIndex: 5, background: 'color-mix(in oklab, var(--amx-bg) 88%, transparent)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--amx-line)' }}>
          <div className="amx-checkout-head" style={{ maxWidth: 1080, margin: '0 auto', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <button onClick={onClose} className="amx-btn amx-btn--ghost" style={{ padding: '10px 14px' }}><Icon.back/> Voltar</button>
            <Catalog.Logo size="sm"/>
            <div style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 700, color: 'var(--amx-muted)' }} className="amx-mono amx-checkout-secure">CHECKOUT SEGURO 🔒</div>
          </div>
        </div>

        {!settings.open && <div style={{ maxWidth: 1080, margin: '16px auto 0', padding: '0 20px' }}><div style={{ background: 'var(--amx-ink)', color: '#fff', borderRadius: 14, padding: '12px 16px', fontSize: 13.5, fontWeight: 600 }}>🌙 A loja está fechada agora ({settings.hours}). Você pode revisar o pedido, mas só dá pra finalizar quando reabrirmos.</div></div>}

        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '26px 20px 60px', display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 26, alignItems: 'start' }} className="amx-checkout-grid amx-checkout-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Section n="1" title="Seus dados">
              <div style={{ marginBottom: 16 }}>
                <Segmented value={mode} onChange={setMode} options={[{ id: 'guest', label: 'Continuar sem cadastro' }, { id: 'account', label: 'Criar conta' }]}/>
              </div>
              <div className="amx-checkout-fields" style={grid2}>
                <Field label="Nome completo"><input className="amx-input" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Maria Silva"/></Field>
                <Field label="WhatsApp / Telefone"><input className="amx-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="(00) 00000-0000"/></Field>
                {mode === 'account' && <>
                  <Field label="E-mail"><input className="amx-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com"/></Field>
                  <Field label="Criar senha"><input className="amx-input" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••"/></Field>
                </>}
              </div>
              {mode === 'guest' && <div style={{ fontSize: 12.5, color: 'var(--amx-muted)', marginTop: 12 }}>Você compra como convidado — sem senha. Usamos seu telefone para você acompanhar o pedido. 👍</div>}
            </Section>

            <Section n="2" title="Endereço de entrega">
              <div className="amx-checkout-fields" style={grid2}>
                <Field label="CEP"><input className="amx-input" value={cep} onChange={e => setCep(e.target.value)} placeholder="00000-000"/></Field>
                <Field label="Bairro"><input className="amx-input" value={bairro} onChange={e => setBairro(e.target.value)} placeholder="Centro"/></Field>
                <Field label="Rua / Avenida" span><input className="amx-input" value={street} onChange={e => setStreet(e.target.value)} placeholder="Rua das Palmeiras"/></Field>
                <Field label="Número"><input className="amx-input" value={num} onChange={e => setNum(e.target.value)} placeholder="123"/></Field>
                <Field label="Complemento"><input className="amx-input" value={comp} onChange={e => setComp(e.target.value)} placeholder="Apto / casa / ponto de ref."/></Field>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 14, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, color: 'var(--amx-ink-2)' }}>
                <input type="checkbox" checked={saveAddr} onChange={e => setSaveAddr(e.target.checked)} style={{ width: 17, height: 17, accentColor: 'var(--amx-orange)' }}/> Salvar meus dados para a próxima compra
              </label>
            </Section>

            <Section n="3" title="Forma de pagamento">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <PayOption active={pay === 'pix'} onClick={() => setPay('pix')} icon={<Icon.pix/>} title="Pix" sub="Aprovação na hora · 5% de bônus na carteira"/>
                <PayOption active={pay === 'card'} onClick={() => setPay('card')} icon={<Icon.card/>} title="Cartão de crédito / débito" sub="Visa, Master, Elo · em até 1x sem juros"/>
                <PayOption active={pay === 'cash'} onClick={() => setPay('cash')} icon={<Icon.cash/>} title="Dinheiro na entrega" sub="Pague ao receber"/>
              </div>
              <div style={{ marginTop: 14 }}>
                {pay === 'pix' && (
                <div className="amx-pix-box" style={{ display: 'flex', gap: 16, alignItems: 'center', background: 'var(--amx-card)', borderRadius: 16, padding: 16, boxShadow: 'var(--sh-sm)' }}>
                    <div className="amx-pix-code" style={{ width: 92, height: 92, borderRadius: 12, flex: 'none', background: 'repeating-conic-gradient(var(--amx-ink) 0 25%, #fff 0 50%) 0 0/14px 14px', boxShadow: 'inset 0 0 0 4px #fff' }}/>
                    <div><div style={{ fontWeight: 700, fontSize: 14.5 }}>QR Code gerado ao confirmar</div><div style={{ fontSize: 13, color: 'var(--amx-muted)', marginTop: 4 }}>Escaneie no app do banco — confirmação automática em segundos.</div></div>
                  </div>
                )}
                {pay === 'card' && (
                  <div className="amx-checkout-fields" style={grid2}>
                    <Field label="Número do cartão" span><input className="amx-input" placeholder="0000 0000 0000 0000"/></Field>
                    <Field label="Validade"><input className="amx-input" placeholder="MM/AA"/></Field>
                    <Field label="CVV"><input className="amx-input" placeholder="123"/></Field>
                    <Field label="Nome impresso no cartão" span><input className="amx-input" placeholder="Como está no cartão"/></Field>
                  </div>
                )}
                {pay === 'cash' && (
                  <Field label="Precisa de troco para quanto?"><input className="amx-input" value={troco} onChange={e => setTroco(e.target.value)} placeholder="Ex: R$ 100,00 (deixe vazio se não precisa)"/></Field>
                )}
              </div>
            </Section>
          </div>

          <div className="amx-checkout-summary" style={{ position: 'sticky', top: 88 }}>
            <div className="amx-card" style={{ padding: 20, borderRadius: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>Resumo do pedido</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflow: 'auto', marginBottom: 14 }}>
                {lines.map(({ key, p, l }) => (
                  <div key={key} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 44, height: 44, flex: 'none', position: 'relative' }}>
                      <ProductMedia product={p} rounded={9} showLabel={false}/>
                      <span style={{ position: 'absolute', top: -6, right: -6, minWidth: 20, height: 20, borderRadius: 999, background: 'var(--amx-ink)', color: '#fff', fontSize: 11, fontWeight: 800, display: 'grid', placeItems: 'center', border: '2px solid #fff' }}>{l.qty}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.15 }}>{p.name}</div>
                      {l.addons && l.addons.length > 0 && <div style={{ fontSize: 11, color: 'var(--amx-muted)' }}>+ {l.addons.map(a => a.name).join(', ')}</div>}
                      {l.comboName && <div style={{ fontSize: 11, color: 'var(--amx-green)', fontWeight: 700 }}>{l.comboName}</div>}
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{AMX.money(LojaExtras.lineUnit(p, l.addons, l.unitDiscount) * l.qty)}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input className="amx-input" value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Cupom (ex: AMX10)" style={{ padding: '10px 12px', textTransform: 'uppercase' }}/>
                <button className="amx-btn amx-btn--ghost" onClick={applyCoupon} style={{ padding: '0 16px' }}>Aplicar</button>
              </div>
              {couponMsg && <div style={{ fontSize: 12.5, fontWeight: 600, color: discount > 0 || freeship ? 'var(--amx-green)' : 'var(--amx-red)', marginBottom: 10 }}>{couponMsg}</div>}

              <div style={{ borderTop: '1px solid var(--amx-line)', paddingTop: 12 }}>
                <LojaCart.Row label="Subtotal" value={AMX.money(subtotal)}/>
                {(discount > 0) && <LojaCart.Row label={`Desconto ${applied.code}`} value={'– ' + AMX.money(discount)} green/>}
                <LojaCart.Row label="Taxa de entrega" value={fee === 0 ? 'Grátis' : AMX.money(fee)} green={fee === 0}/>
                <LojaCart.Row label="Total" value={AMX.money(total)} big/>
              </div>

              {belowMin && <div style={{ fontSize: 12.5, color: 'var(--amx-red)', fontWeight: 600, textAlign: 'center', marginTop: 10 }}>Pedido mínimo de {AMX.money(settings.minOrder)}</div>}
              <button className="amx-btn amx-btn--primary amx-btn--block" style={{ marginTop: 16, padding: 16 }} disabled={!valid || placing} onClick={finish}>
                {placing ? <><span style={spinner}/> Processando…</> : !settings.open ? 'Loja fechada' : <>Finalizar pedido · {AMX.money(total)}</>}
              </button>
              {settings.open && !belowMin && !valid && <div style={{ fontSize: 12, color: 'var(--amx-faint)', textAlign: 'center', marginTop: 10 }}>Preencha nome, telefone e endereço para continuar</div>}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 14, color: 'var(--amx-green)', fontSize: 12.5, fontWeight: 600 }}><Icon.clock width={15} height={15}/> Entrega estimada em 15–25 min</div>
            </div>
          </div>
        </div>
      </div>
    </LojaCart.Overlay>
  );
}

function Section({ n, title, children }) {
  return (
    <div className="amx-card amx-checkout-section" style={{ padding: 22, borderRadius: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 18 }}>
        <span style={{ width: 30, height: 30, borderRadius: 999, background: 'var(--amx-ink)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14, fontFamily: 'var(--font-display)' }}>{n}</span>
        <h3 style={{ fontSize: 19, fontWeight: 800 }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

/* ---------- success ---------- */
function Success({ order, onClose, onTrack }) {
  return (
    <LojaCart.Overlay onClose={() => {}} align="center">
      <div onClick={e => e.stopPropagation()} className="amx-card amx-success" style={{ width: 'min(480px, 94vw)', borderRadius: 26, padding: 34, textAlign: 'center', animation: 'amxPop .3s ease' }}>
        <div style={{ width: 88, height: 88, borderRadius: 999, background: 'var(--amx-green-50)', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
          <svg viewBox="0 0 52 52" width="50" height="50"><circle cx="26" cy="26" r="24" fill="var(--amx-green)"/><path d="M16 27l7 7 14-15" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" style={{ animation: 'amxCheck .5s .15s ease both' }}/></svg>
        </div>
        <h2 style={{ fontSize: 26, fontWeight: 800 }}>Pedido confirmado! 🎉</h2>
        <p style={{ color: 'var(--amx-muted)', fontSize: 14.5, marginTop: 8 }}>Pedido <b className="amx-mono" style={{ color: 'var(--amx-ink)' }}>{order.id}</b> recebido. Já estamos separando tudo geladinho.</p>

        <div style={{ background: 'var(--amx-bg)', borderRadius: 16, padding: 16, margin: '20px 0', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, gap: 16 }}><span style={{ color: 'var(--amx-muted)' }}>Entrega em</span><b style={{ textAlign: 'right' }}>{order.address}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginTop: 8 }}><span style={{ color: 'var(--amx-muted)' }}>Pagamento</span><b>{({ pix: 'Pix', card: 'Cartão', cash: 'Dinheiro' })[order.payment]}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--amx-line)' }}><b>Total</b><b style={{ color: 'var(--amx-orange-600)' }}>{AMX.money(order.total)}</b></div>
        </div>

        <div className="amx-success-actions" style={{ display: 'flex', gap: 10 }}>
          <button className="amx-btn amx-btn--primary" style={{ flex: 1, padding: 15 }} onClick={onTrack}><Icon.pin width={18} height={18}/> Acompanhar pedido</button>
          <button className="amx-btn amx-btn--ghost" style={{ padding: 15 }} onClick={onClose}>Continuar</button>
        </div>
      </div>
    </LojaCart.Overlay>
  );
}

const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13 };
const spinner = { width: 16, height: 16, borderRadius: 999, border: '2.5px solid rgba(255,255,255,.4)', borderTopColor: '#fff', display: 'inline-block', animation: 'amxSpin .7s linear infinite' };

window.LojaCheckout = { Checkout, Success, Segmented };
