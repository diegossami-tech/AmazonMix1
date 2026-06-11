/* Amazon Mix — Loja: catálogo (header, categorias, grid, 3 estilos, detalhe) */

function Logo({ size = 'md', light = false }) {
  const fs = size === 'lg' ? 26 : size === 'sm' ? 18 : 21;
  const ink = light ? '#fff' : 'var(--amx-ink)';
  const mark = fs * 2.05;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div style={{ width: mark, height: mark, borderRadius: 999, overflow: 'hidden', flex: 'none', boxShadow: '0 2px 8px rgba(36,28,21,.18)', background: '#F4ECDD' }}>
        <img src="assets/logo-amazonmix.jpg" alt="AmazonMix" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
      <div style={{ lineHeight: 1 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <span style={{ fontFamily: 'var(--font-script)', fontSize: fs * 1.18, color: light ? '#fff' : 'var(--amx-orange-600)', lineHeight: 1 }}>Amazon</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: fs, color: light ? '#E9C9A8' : 'var(--amx-copper)', letterSpacing: '-.02em' }}>MIX</span>
        </div>
        {size !== 'sm' && <div style={{ fontSize: 10, color: light ? 'rgba(255,255,255,.6)' : 'var(--amx-muted)', fontWeight: 700, letterSpacing: '.06em', marginTop: 5, textTransform: 'uppercase' }}>Conveniência Gourmet</div>}
      </div>
    </div>
  );
}

function StoreHeader({ cartCount, cartTotal, onCart, query, setQuery, onOrders, settings }) {
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 30, background: 'color-mix(in oklab, var(--amx-bg) 86%, transparent)', backdropFilter: 'blur(14px)', borderBottom: '1px solid var(--amx-line)' }}>
      <div className="amx-store-head" style={{ maxWidth: 1180, margin: '0 auto', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 18 }}>
        <Logo />
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 13px', background: 'var(--amx-card)', borderRadius: 999, boxShadow: 'var(--sh-sm)', cursor: 'pointer', flex: 'none' }} className="amx-addr">
          <span style={{ color: settings && settings.open ? 'var(--amx-orange)' : 'var(--amx-faint)' }}><Icon.pin width={17} height={17}/></span>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: 10, color: 'var(--amx-muted)', fontWeight: 600 }}>{settings && settings.open ? 'Entregar em' : 'Loja fechada'}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{settings && settings.open ? 'Centro · 15–25 min' : settings ? settings.hours : '—'}</div>
          </div>
          <span style={{ color: 'var(--amx-faint)', transform: 'rotate(90deg)' }}><Icon.chevron width={15} height={15}/></span>
        </div>
        <div style={{ flex: 1, position: 'relative', minWidth: 0 }} className="amx-search-wrap">
          <span style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: 'var(--amx-faint)' }}><Icon.search/></span>
          <input className="amx-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar cerveja, açaí, sorvete…" style={{ paddingLeft: 44, borderRadius: 999, background: 'var(--amx-card)', borderColor: 'transparent', boxShadow: 'var(--sh-sm)' }} />
        </div>
        <button className="amx-btn amx-btn--ghost amx-orders-btn" onClick={onOrders} style={{ padding: '11px 14px' }} title="Meus pedidos"><Icon.clock width={18} height={18}/><span className="amx-orders-lbl">Meus pedidos</span></button>
        <button className="amx-btn amx-btn--dark" onClick={onCart} style={{ padding: '11px 16px', position: 'relative' }}>
          <Icon.cart/>
          <span style={{ fontWeight: 800 }}>{AMX.money(cartTotal)}</span>
          {cartCount > 0 && <span style={{ position: 'absolute', top: -6, right: -6, minWidth: 22, height: 22, padding: '0 6px', borderRadius: 999, background: 'var(--amx-orange)', color: '#fff', fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center', border: '2px solid var(--amx-bg)' }}>{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}

function BotanicalMotif({ color = '#fff', opacity = 0.09 }) {
  return (
    <svg viewBox="0 0 600 320" preserveAspectRatio="xMaxYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity, pointerEvents: 'none' }} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* vitória-régia (lily pad) — echoes the logo */}
        <g transform="translate(70 250)">
          <path d="M0 0 m-58 0 a58 58 0 1 0 116 0 a58 58 0 1 0 -116 0" />
          <path d="M0 0 L 52 -26" />
          {[...Array(11)].map((_, i) => { const a = (-150 + i * 28) * Math.PI / 180; return <line key={i} x1="0" y1="0" x2={Math.cos(a) * 56} y2={Math.sin(a) * 56} />; })}
        </g>
        {/* tropical leaves, top-right, partly cropped */}
        <g transform="translate(470 40) rotate(24)">
          <path d="M0 0 C 26 -52 26 -150 0 -200 C -26 -150 -26 -52 0 0 Z" />
          <line x1="0" y1="-6" x2="0" y2="-190" />
          {[...Array(7)].map((_, i) => <g key={i}><line x1="0" y1={-26 - i * 22} x2={14 - i * 1.4} y2={-44 - i * 22} /><line x1="0" y1={-26 - i * 22} x2={-(14 - i * 1.4)} y2={-44 - i * 22} /></g>)}
        </g>
        <g transform="translate(540 90) rotate(56)">
          <path d="M0 0 C 22 -44 22 -126 0 -168 C -22 -126 -22 -44 0 0 Z" />
          <line x1="0" y1="-6" x2="0" y2="-160" />
        </g>
        {/* stems */}
        <path d="M120 250 C 200 230 360 180 470 60" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

function Hero() {
  return (
    <div style={{ maxWidth: 1180, margin: '22px auto 0', padding: '0 20px' }}>
      <div className="amx-hero" style={{ borderRadius: 28, overflow: 'hidden', position: 'relative', background: 'linear-gradient(115deg, #16221A 0%, #1f2a20 45%, #2e2418 100%)', padding: '38px 42px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, boxShadow: 'var(--sh-md)' }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 300, height: 300, borderRadius: 999, background: 'radial-gradient(circle, rgba(31,122,75,.5), transparent 65%)' }} />
        <div style={{ position: 'absolute', left: 160, bottom: -80, width: 240, height: 240, borderRadius: 999, background: 'radial-gradient(circle, rgba(165,106,67,.38), transparent 68%)' }} />
        <BotanicalMotif color="#A7E0BE" opacity={0.13} />
        <div style={{ position: 'relative' }}>
          <div className="amx-pill" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', marginBottom: 16, border: '1px solid rgba(255,255,255,.14)' }}><Icon.spark width={15} height={15} style={{ color: '#E9C9A8' }}/> Sabor da Amazônia, entregue geladinho</div>
          <h1 style={{ color: '#fff', fontSize: 40, fontWeight: 800, maxWidth: 480, lineHeight: 1.02, letterSpacing: '-.02em' }}>Sua conveniência <span style={{ fontFamily: 'var(--font-script)', fontWeight: 400, color: '#7FD9A6', fontSize: 46 }}>gourmet</span>, geladinha e na sua porta.</h1>
          <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 15, marginTop: 14, maxWidth: 440 }}>Bebidas, açaí, sorvete, salgadinhos e pizza — selecionados com capricho e entregues em minutos pela AmazonMix.</p>
        </div>
        <div className="amx-hero-media" style={{ position: 'relative', display: 'flex', gap: 12, flex: 'none' }}>
          {['acai','cerveja','sorvete'].map((c, i) => (
            <div key={c} style={{ width: 98, height: 124, borderRadius: 18, overflow: 'hidden', transform: `rotate(${(i-1)*5}deg) translateY(${i===1?-8:0}px)`, boxShadow: 'var(--sh-lg)' }}>
              <ProductMedia product={{ category: c, sizeLabel: '' }} showLabel={false} rounded={0} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryBar({ active, setActive }) {
  const cats = [{ id: 'all', name: 'Tudo' }, ...AMX.CATEGORIES];
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '20px 20px 4px', position: 'sticky', top: 76, zIndex: 20 }}>
      <div className="amx-catscroll" style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8 }}>
        {cats.map(c => {
          const on = active === c.id;
          const color = c.id === 'all' ? 'var(--amx-orange)' : `var(--c-${c.id})`;
          return (
            <button key={c.id} onClick={() => setActive(c.id)} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '9px 15px 9px 11px', borderRadius: 999, flex: 'none',
              background: on ? 'var(--amx-ink)' : 'var(--amx-card)', color: on ? '#fff' : 'var(--amx-ink)',
              boxShadow: on ? 'none' : 'var(--sh-sm)', transition: 'all .15s', fontWeight: 700, fontSize: 14,
            }}>
              <span style={{ width: 30, height: 30, borderRadius: 999, display: 'grid', placeItems: 'center', background: on ? 'rgba(255,255,255,.14)' : `color-mix(in oklab, ${color} 13%, #fff)`, color: on ? '#fff' : color }}>
                {c.id === 'all' ? <Icon.bag width={17} height={17}/> : <CatGlyph id={c.id} size={18} color="currentColor"/>}
              </span>
              {c.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StyleSwitcher({ style, setStyle }) {
  const opts = [{ id: 'cards', label: 'Vitrine' }, { id: 'editorial', label: 'Revista' }, { id: 'mercado', label: 'Mercado' }];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ fontSize: 12.5, color: 'var(--amx-muted)', fontWeight: 700 }} className="amx-mono">ESTILO</span>
      <div style={{ display: 'inline-flex', background: 'var(--amx-bg-2)', borderRadius: 999, padding: 4 }}>
        {opts.map(o => (
          <button key={o.id} onClick={() => setStyle(o.id)} style={{
            padding: '7px 15px', borderRadius: 999, fontWeight: 700, fontSize: 13.5,
            background: style === o.id ? 'var(--amx-card)' : 'transparent',
            color: style === o.id ? 'var(--amx-ink)' : 'var(--amx-muted)',
            boxShadow: style === o.id ? 'var(--sh-sm)' : 'none', transition: 'all .15s',
          }}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------- product cards (3 styles) ---------- */
function QuickAdd({ qty, onAdd, onChange, dark }) {
  if (qty > 0) return <QtyStepper value={qty} onChange={onChange} size="sm" />;
  return (
    <button onClick={onAdd} className="amx-add-btn" style={{
      width: 40, height: 40, borderRadius: 13, display: 'grid', placeItems: 'center',
      background: dark ? '#fff' : 'var(--amx-orange)', color: dark ? 'var(--amx-ink)' : '#fff',
      boxShadow: dark ? 'var(--sh-md)' : 'var(--sh-orange)', transition: 'transform .14s',
    }}><Icon.plus/></button>
  );
}

function ProductCard({ p, qty, onAdd, onChange, onOpen, style }) {
  const out = !p.available || p.stock <= 0;

  if (style === 'mercado') {
    return (
      <div className="amx-card amx-prod" style={{ display: 'flex', gap: 12, padding: 10, alignItems: 'center', opacity: out ? .5 : 1 }}>
        <div onClick={onOpen} style={{ width: 74, height: 74, flex: 'none', cursor: 'pointer' }}><ProductMedia product={p} rounded={12} showLabel={false}/></div>
        <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={onOpen}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 3 }}><Tag kind={p.tag}/></div>
          <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <span className="amx-mono" style={{ fontSize: 11, color: 'var(--amx-faint)' }}>{p.sizeLabel}</span>
            {p.sold > 0 && <span style={{ fontSize: 11, color: 'var(--amx-faint)' }}>· {p.sold}+ vendidos</span>}
          </div>
        </div>
        <div style={{ textAlign: 'right', flex: 'none' }}>
          <Price p={p} />
          <div style={{ marginTop: 8 }}>{out ? <Esgotado/> : <QuickAdd qty={qty} onAdd={onAdd} onChange={onChange}/>}</div>
        </div>
      </div>
    );
  }

  if (style === 'editorial') {
    return (
      <div className="amx-card amx-prod" style={{ overflow: 'hidden', opacity: out ? .5 : 1, display: 'flex', flexDirection: 'column' }}>
        <div onClick={onOpen} style={{ position: 'relative', aspectRatio: '16/11', cursor: 'pointer' }}>
          <ProductMedia product={p} rounded={0} showLabel={false}/>
          <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}><Tag kind={p.tag}/></div>
        </div>
        <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: `var(--c-${p.category})`, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 5 }}>{AMX.catName(p.category)}</div>
          <h3 onClick={onOpen} style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.08, cursor: 'pointer' }}>{p.name}</h3>
          <span className="amx-mono" style={{ fontSize: 11.5, color: 'var(--amx-faint)', marginTop: 6 }}>{p.sizeLabel}</span>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 16 }}>
            <Price p={p} big/>
            {out ? <Esgotado/> : <QuickAdd qty={qty} onAdd={onAdd} onChange={onChange}/>}
          </div>
        </div>
      </div>
    );
  }

  // cards (default)
  return (
    <div className="amx-card amx-prod" style={{ overflow: 'hidden', opacity: out ? .5 : 1, display: 'flex', flexDirection: 'column' }}>
      <div onClick={onOpen} style={{ position: 'relative', aspectRatio: '1/1', cursor: 'pointer', padding: 10 }}>
        <ProductMedia product={p} rounded={14}/>
        <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 6 }}><Tag kind={p.tag}/></div>
      </div>
      <div style={{ padding: '4px 14px 14px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5, minHeight: 16 }}>
          <span className="amx-mono" style={{ fontSize: 11, color: 'var(--amx-faint)' }}>{p.sizeLabel}</span>
          {p.sold > 0 && <span style={{ fontSize: 11.5, color: 'var(--amx-faint)' }}>· {p.sold}+ vendidos</span>}
        </div>
        <div onClick={onOpen} style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.15, cursor: 'pointer', minHeight: 34 }}>{p.name}</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 10 }}>
          <Price p={p}/>
          {out ? <Esgotado/> : <QuickAdd qty={qty} onAdd={onAdd} onChange={onChange}/>}
        </div>
      </div>
    </div>
  );
}

function Price({ p, big }) {
  return (
    <div style={{ lineHeight: 1 }}>
      {p.oldPrice && <div style={{ fontSize: 12, color: 'var(--amx-faint)', textDecoration: 'line-through', marginBottom: 2 }}>{AMX.money(p.oldPrice)}</div>}
      <div style={{ fontSize: big ? 22 : 18, fontWeight: 800, color: p.oldPrice ? 'var(--amx-red)' : 'var(--amx-ink)', letterSpacing: '-.02em' }}>{AMX.money(p.price)}</div>
    </div>
  );
}
function Esgotado() {
  return <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--amx-muted)', background: 'var(--amx-bg-2)', padding: '7px 11px', borderRadius: 999 }}>Esgotado</span>;
}

function ProductGrid({ products, getQty, onAddProduct, onChangeProduct, openProduct, style }) {
  if (!products.length) return (
    <div style={{ textAlign: 'center', padding: '70px 20px', color: 'var(--amx-muted)' }}>
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Nada encontrado por aqui</div>
      <div style={{ fontSize: 14 }}>Tente outra busca ou categoria.</div>
    </div>
  );
  const cols = style === 'editorial' ? 'repeat(auto-fill, minmax(280px, 1fr))'
    : style === 'mercado' ? 'repeat(auto-fill, minmax(330px, 1fr))'
    : 'repeat(auto-fill, minmax(196px, 1fr))';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: cols, gap: style === 'mercado' ? 12 : 16 }}>
      {products.map(p => (
        <ProductCard key={p.id} p={p} style={style} qty={getQty(p)}
          onAdd={() => onAddProduct(p)} onChange={(q) => onChangeProduct(p, q)} onOpen={() => openProduct(p)} />
      ))}
    </div>
  );
}

window.Catalog = { Logo, StoreHeader, Hero, CategoryBar, StyleSwitcher, ProductGrid, Price };
