/* Amazon Mix — Painel: shell, sidebar, helpers compartilhados */

const STATUS = {
  new:        { label: 'Novo',      color: 'var(--amx-orange)', bg: 'var(--amx-orange-50)', ink: 'var(--amx-orange-700)' },
  separating: { label: 'Separando', color: 'var(--amx-blue)',   bg: '#E8F1FB',            ink: '#1C5FA8' },
  ready:      { label: 'Pronto',    color: 'var(--amx-green)',  bg: 'var(--amx-green-50)', ink: '#147A42' },
  out:        { label: 'Em rota',   color: 'var(--amx-orange-600)', bg: 'var(--amx-orange-50)', ink: 'var(--amx-orange-700)' },
  delivered:  { label: 'Entregue',  color: 'var(--amx-muted)',  bg: 'var(--amx-bg-2)',     ink: 'var(--amx-ink-2)' },
};
const PAYMENT = { pix: 'Pix', card: 'Cartão', cash: 'Dinheiro' };

function StatusBadge({ status, dot }) {
  const s = STATUS[status] || STATUS.new;
  return <span className="amx-pill" style={{ background: s.bg, color: s.ink, fontSize: 12.5 }}>{dot && <span style={{ width: 7, height: 7, borderRadius: 999, background: s.color }}/>}{s.label}</span>;
}

function NavItem({ icon, label, sub, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, width: '100%', textAlign: 'left',
      background: active ? 'var(--amx-ink)' : 'transparent', color: active ? '#fff' : 'var(--amx-ink-2)', transition: 'all .15s',
    }}>
      <span style={{ width: 38, height: 38, borderRadius: 11, display: 'grid', placeItems: 'center', flex: 'none', background: active ? 'rgba(255,255,255,.12)' : 'var(--amx-bg-2)', color: active ? '#fff' : 'var(--amx-ink)' }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14.5 }}>{label}</div>
        <div style={{ fontSize: 11.5, color: active ? 'rgba(255,255,255,.6)' : 'var(--amx-muted)' }}>{sub}</div>
      </div>
    </button>
  );
}

function Sidebar({ active, setActive, newCount }) {
  const items = [
    { id: 'dash', label: 'Visão geral', sub: 'Vendas & métricas', icon: <Icon.spark width={19} height={19}/> },
    { id: 'pedidos', label: 'Pedidos', sub: 'Separar & entregar', icon: <Icon.bag width={19} height={19}/>, badge: newCount },
    { id: 'produtos', label: 'Produtos', sub: 'Cadastro & estoque', icon: <Icon.cart width={19} height={19}/> },
    { id: 'ajustes', label: 'Ajustes', sub: 'Loja & horário', icon: <Icon.clock width={19} height={19}/> },
  ];
  return (
    <aside style={{ width: 256, flex: 'none', background: 'var(--amx-card)', borderRight: '1px solid var(--amx-line)', height: '100vh', position: 'sticky', top: 0, display: 'flex', flexDirection: 'column', padding: 18 }} className="amx-sidebar">
      <div style={{ padding: '6px 6px 18px' }}><LojaLogo size="sm"/></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {items.map(it => (
          <div key={it.id} style={{ position: 'relative' }}>
            <NavItem icon={it.icon} label={it.label} sub={it.sub} active={active === it.id} onClick={() => setActive(it.id)} />
            {it.badge > 0 && <span style={{ position: 'absolute', right: 14, top: 16, minWidth: 22, height: 22, padding: '0 6px', borderRadius: 999, background: 'var(--amx-orange)', color: '#fff', fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center' }}>{it.badge}</span>}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <a href="entregador.html" className="amx-btn amx-btn--ghost amx-btn--block" style={{ textDecoration: 'none' }}>🛵 App do entregador</a>
        <a href="loja.html" className="amx-btn amx-btn--ghost amx-btn--block" style={{ textDecoration: 'none' }}><Icon.cart width={17} height={17}/> Abrir a loja</a>
        <button onClick={() => { if (confirm('Restaurar os dados de demonstração? Isto recria produtos e pedidos.')) AMX.resetAll(); }} style={{ fontSize: 12, color: 'var(--amx-faint)', fontWeight: 600, padding: 8 }}>↺ Restaurar demo</button>
      </div>
    </aside>
  );
}

function MobileNav({ active, setActive, newCount }) {
  const items = [
    { id: 'dash', label: 'Visão geral', icon: <Icon.spark width={18} height={18}/> },
    { id: 'pedidos', label: 'Pedidos', icon: <Icon.bag width={18} height={18}/>, badge: newCount },
    { id: 'produtos', label: 'Produtos', icon: <Icon.cart width={18} height={18}/> },
    { id: 'ajustes', label: 'Ajustes', icon: <Icon.clock width={18} height={18}/> },
  ];
  return (
    <div className="amx-mobile-nav" style={{ position: 'sticky', top: 0, zIndex: 45, background: 'color-mix(in oklab, var(--amx-card) 92%, transparent)', backdropFilter: 'blur(14px)', borderBottom: '1px solid var(--amx-line)' }}>
      <div style={{ padding: '12px 14px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
          <LojaLogo size="sm"/>
          <a href="loja.html" className="amx-btn amx-btn--ghost" style={{ padding: '9px 12px', textDecoration: 'none', fontSize: 12.5 }}><Icon.cart width={16} height={16}/> Loja</a>
        </div>
        <div className="amx-catscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6 }}>
          {items.map(it => {
            const on = active === it.id;
            return (
              <button key={it.id} onClick={() => setActive(it.id)} style={{
                flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderRadius: 999,
                background: on ? 'var(--amx-ink)' : 'var(--amx-bg-2)', color: on ? '#fff' : 'var(--amx-ink-2)', fontWeight: 800, fontSize: 13,
              }}>
                {it.icon}<span>{it.label}</span>
                {it.badge > 0 && <span style={{ minWidth: 19, height: 19, padding: '0 5px', borderRadius: 999, background: 'var(--amx-orange)', color: '#fff', fontSize: 11, display: 'grid', placeItems: 'center' }}>{it.badge}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LojaLogo({ size = 'md' }) {
  const fs = size === 'sm' ? 18 : 21;
  const mark = fs * 2.05;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div style={{ width: mark, height: mark, borderRadius: 999, overflow: 'hidden', flex: 'none', boxShadow: '0 2px 8px rgba(36,28,21,.18)', background: '#F4ECDD' }}>
        <img src="assets/logo-amazonmix.jpg" alt="AmazonMix" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
      <div style={{ lineHeight: 1.1 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <span style={{ fontFamily: 'var(--font-script)', fontSize: fs * 1.18, color: 'var(--amx-orange-600)', lineHeight: 1 }}>Amazon</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: fs, color: 'var(--amx-copper)', letterSpacing: '-.02em' }}>MIX</span>
        </div>
        <div style={{ fontSize: 9.5, color: 'var(--amx-muted)', fontWeight: 700, letterSpacing: '.08em', marginTop: 5 }}>PAINEL · ADMIN</div>
      </div>
    </div>
  );
}

function TopBar({ title, subtitle, right }) {
  return (
    <div className="amx-topbar" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-.03em' }}>{title}</h1>
        {subtitle && <p style={{ color: 'var(--amx-muted)', fontSize: 14.5, marginTop: 6 }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function Card({ children, style, pad = 22, className = '' }) {
  return <div className={`amx-card ${className}`.trim()} style={{ padding: pad, borderRadius: 20, ...style }}>{children}</div>;
}

window.PShell = { STATUS, PAYMENT, StatusBadge, Sidebar, MobileNav, TopBar, Card, NavItem };
