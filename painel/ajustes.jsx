/* Amazon Mix — Painel: Ajustes (loja aberta/fechada, horário, taxas) */

function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} style={{ width: 56, height: 32, borderRadius: 999, background: on ? 'var(--amx-green)' : 'var(--amx-faint)', position: 'relative', transition: 'background .15s', flex: 'none' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 27 : 3, width: 26, height: 26, borderRadius: 999, background: '#fff', boxShadow: 'var(--sh-sm)', transition: 'left .18s' }}/>
    </button>
  );
}

function NumberField({ label, value, onChange, prefix, suffix }) {
  return (
    <div>
      <label className="amx-label">{label}</label>
      <div style={{ position: 'relative' }}>
        {prefix && <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--amx-muted)', fontWeight: 700 }}>{prefix}</span>}
        <input className="amx-input" type="number" step="0.01" value={value} onChange={e => onChange(e.target.value)} style={{ paddingLeft: prefix ? 38 : 15 }}/>
        {suffix && <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--amx-muted)', fontSize: 13 }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Ajustes() {
  const [s, setS] = useState(() => AMX.getSettings());
  const [saved, setSaved] = useState(false);
  useEffect(() => AMX.subscribe(() => setS(AMX.getSettings())), []);
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  function save() { AMX.setSettings({ ...s, minOrder: Number(s.minOrder), freeShip: Number(s.freeShip), fee: Number(s.fee) }); setSaved(true); setTimeout(() => setSaved(false), 1800); }

  return (
    <div style={{ maxWidth: 720 }}>
      <PShell.TopBar title="Ajustes da loja" subtitle="Controle se a loja está aceitando pedidos e as regras de entrega." />

      <PShell.Card style={{ marginBottom: 16 }}>
        <div className="amx-settings-status" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, display: 'grid', placeItems: 'center', background: s.open ? 'var(--amx-green-50)' : 'var(--amx-bg-2)', color: s.open ? 'var(--amx-green)' : 'var(--amx-faint)', fontSize: 24 }}>{s.open ? '🟢' : '🌙'}</div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 18, fontWeight: 800 }}>{s.open ? 'Loja aberta' : 'Loja fechada'}</h3>
            <p style={{ fontSize: 13.5, color: 'var(--amx-muted)', marginTop: 3 }}>{s.open ? 'Recebendo pedidos normalmente.' : 'Clientes podem montar a sacola, mas não finalizar.'}</p>
          </div>
          <Toggle on={s.open} onChange={v => { const ns = { ...s, open: v }; setS(ns); AMX.setSettings({ ...ns, minOrder: Number(ns.minOrder), freeShip: Number(ns.freeShip), fee: Number(ns.fee) }); }}/>
        </div>
      </PShell.Card>

      <PShell.Card>
        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 18 }}>Entrega & horário</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="amx-formgrid">
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="amx-label">Horário de funcionamento</label>
            <input className="amx-input" value={s.hours} onChange={e => set('hours', e.target.value)} placeholder="10h às 23h"/>
          </div>
          <NumberField label="Pedido mínimo" value={s.minOrder} onChange={v => set('minOrder', v)} prefix="R$"/>
          <NumberField label="Frete grátis acima de" value={s.freeShip} onChange={v => set('freeShip', v)} prefix="R$"/>
          <NumberField label="Taxa de entrega" value={s.fee} onChange={v => set('fee', v)} prefix="R$"/>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 20 }}>
          <button className="amx-btn amx-btn--primary" onClick={save}><Icon.check/> Salvar ajustes</button>
          {saved && <span style={{ color: 'var(--amx-green)', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 5 }}><Icon.check width={16} height={16}/> Salvo!</span>}
        </div>
      </PShell.Card>
    </div>
  );
}

window.PAjustes = { Ajustes };
