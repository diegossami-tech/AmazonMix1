/* Amazon Mix — shared UI primitives + icons (loja & panels) */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---------- icons (simple, single-purpose) ---------- */
const Icon = {
  search: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>,
  cart: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 4h2l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>,
  plus: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" {...p}><path d="M12 5v14M5 12h14"/></svg>,
  minus: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" {...p}><path d="M5 12h14"/></svg>,
  star: (p) => <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...p}><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.4l-5.8 3.05 1.1-6.47L2.6 9.35l6.5-.95z"/></svg>,
  chevron: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m9 6 6 6-6 6"/></svg>,
  pin: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>,
  check: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m5 12.5 4.5 4.5L19 7"/></svg>,
  x: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>,
  user: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>,
  trash: (p) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0-.7 12a1 1 0 0 1-1 1H7.7a1 1 0 0 1-1-1L6 7"/></svg>,
  edit: (p) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17v3z"/><path d="M13.5 6.5l4 4"/></svg>,
  pix: (p) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...p}><path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/><path d="M8 8l4 4 4-4M8 16l4-4 4 4"/></svg>,
  card: (p) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...p}><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/></svg>,
  cash: (p) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...p}><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>,
  clock: (p) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>,
  bag: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...p}><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>,
  spark: (p) => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" {...p}><path d="M12 2l1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6z"/></svg>,
  back: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m15 6-6 6 6 6"/></svg>,
};

/* category glyphs — simple geometric marks */
function CatGlyph({ id, size = 22, color = 'currentColor' }) {
  const s = { width: size, height: size, fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const g = {
    cerveja:   <svg viewBox="0 0 24 24" {...s}><path d="M7 8h7v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M14 10h2.5a2 2 0 0 1 0 5H14"/><path d="M8 5.5c1-1 2-1 3 0M11 5.5c1-1 2-1 3 0"/></svg>,
    refri:     <svg viewBox="0 0 24 24" {...s}><path d="M9 3h6M9.5 3c0 2-1 3-1 6v10a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2V9c0-3-1-4-1-6"/><path d="M8.5 11h7"/></svg>,
    energetico:<svg viewBox="0 0 24 24" {...s}><rect x="7.5" y="6" width="9" height="15" rx="2"/><path d="M12 9l-1.5 3h3L12 15" stroke={color}/></svg>,
    agua:      <svg viewBox="0 0 24 24" {...s}><path d="M12 3c3 4 5 6.5 5 9.5A5 5 0 0 1 7 12.5C7 9.5 9 7 12 3z"/></svg>,
    sorvete:   <svg viewBox="0 0 24 24" {...s}><path d="M8 10a4 4 0 0 1 8 0z"/><path d="M9 10l3 10 3-10"/></svg>,
    acai:      <svg viewBox="0 0 24 24" {...s}><path d="M7 9h10l-1 9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/><path d="M9 9c0-2 1.5-3 3-3s3 1 3 3"/></svg>,
    salgadinho:<svg viewBox="0 0 24 24" {...s}><path d="M8 4h8l-1 3 1 13H8l1-13z"/></svg>,
    pizza:     <svg viewBox="0 0 24 24" {...s}><path d="M12 4 20 18a30 30 0 0 1-16 0z"/><circle cx="10" cy="12" r=".6" fill={color}/><circle cx="14" cy="13" r=".6" fill={color}/><circle cx="12" cy="16" r=".6" fill={color}/></svg>,
    doces:     <svg viewBox="0 0 24 24" {...s}><rect x="6" y="9" width="12" height="6" rx="3"/><path d="M6 12 3 9.5v5L6 12M18 12l3-2.5v5L18 12"/></svg>,
  };
  return g[id] || <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="7"/></svg>;
}

/* ---------- product media placeholder ---------- */
function ProductMedia({ product, className, rounded = 14, showLabel = true }) {
  const color = `var(--c-${product.category})`;
  if (product.image) {
    return <div className={'amx-media ' + (className || '')} style={{ width: '100%', height: '100%', borderRadius: rounded, overflow: 'hidden', background: '#fff' }}>
      <img src={product.image} alt={product.name || ''} style={{ width: '100%', height: '100%', objectFit: product.imageFit || 'cover', display: 'block', padding: product.imageFit === 'contain' ? '7%' : 0 }} />
    </div>;
  }
  return (
    <div className={'amx-media ' + (className || '')} style={{
      position: 'relative', width: '100%', height: '100%', borderRadius: rounded, overflow: 'hidden',
      background: `radial-gradient(120% 120% at 50% 18%, color-mix(in oklab, ${color} 15%, #fff) 0%, color-mix(in oklab, ${color} 6%, #FFFDF8) 55%, color-mix(in oklab, ${color} 10%, #F4ECDD) 100%)`,
    }}>
      {/* botanical corner accent */}
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', right: -8, top: -8, width: '46%', height: '46%', opacity: .16, pointerEvents: 'none' }} aria-hidden="true">
        <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 8 C 62 12 40 30 30 60" />
          <path d="M30 60 C 34 40 50 26 78 22 C 74 44 60 58 30 60 Z" />
          <line x1="48" y1="34" x2="56" y2="46" /><line x1="62" y1="28" x2="68" y2="40" />
        </g>
      </svg>
      {/* the "plate" with the category mark */}
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
        <div style={{ width: '52%', aspectRatio: '1/1', borderRadius: 999, background: 'rgba(255,253,248,.55)', boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${color} 22%, transparent)`, display: 'grid', placeItems: 'center' }}>
          <div style={{ transform: 'scale(1.7)', color: `color-mix(in oklab, ${color} 55%, #8C8173)` }}><CatGlyph id={product.category} size={26} color="currentColor"/></div>
        </div>
      </div>
      {showLabel && (
        <div className="amx-mono" style={{
          position: 'absolute', left: 8, bottom: 8, fontSize: 10.5, letterSpacing: '-.02em',
          background: 'rgba(255,253,248,.85)', backdropFilter: 'blur(3px)', color: 'var(--amx-ink-2)',
          padding: '3px 7px', borderRadius: 6, boxShadow: 'var(--sh-sm)',
        }}>{product.sizeLabel}</div>
      )}
    </div>
  );
}

function Stars({ value, size = 14, showNum = true }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <Icon.star width={size} height={size} style={{ color: 'var(--amx-amber)' }} />
      {showNum && <b style={{ fontSize: size - 1, fontWeight: 700 }}>{Number(value).toFixed(1)}</b>}
    </span>
  );
}

function QtyStepper({ value, onChange, size = 'md' }) {
  const dim = size === 'sm' ? 30 : 38;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, background: 'var(--amx-bg-2)', borderRadius: 999, padding: 3 }}>
      <button onClick={() => onChange(Math.max(0, value - 1))} style={stepBtn(dim)} aria-label="menos"><Icon.minus width={16} height={16}/></button>
      <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 800, fontSize: 15 }}>{value}</span>
      <button onClick={() => onChange(value + 1)} style={{ ...stepBtn(dim), background: 'var(--amx-orange)', color: '#fff' }} aria-label="mais"><Icon.plus width={16} height={16}/></button>
    </div>
  );
}
function stepBtn(d) { return { width: d, height: d, borderRadius: 999, display: 'grid', placeItems: 'center', background: '#fff', color: 'var(--amx-ink)', boxShadow: 'var(--sh-sm)' }; }

function Tag({ kind }) {
  const map = {
    promo: { t: 'PROMO', bg: 'var(--amx-red)', c: '#fff' },
    gelada: { t: 'GELADA', bg: 'var(--amx-blue)', c: '#fff' },
    top: { t: 'MAIS PEDIDO', bg: 'var(--amx-ink)', c: '#fff' },
  };
  const m = map[kind]; if (!m) return null;
  return <span className="amx-mono" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '.04em', background: m.bg, color: m.c, padding: '3px 7px', borderRadius: 6 }}>{m.t}</span>;
}

/* subscribe hook */
function useAMX(selector) {
  const [v, setV] = useState(selector);
  useEffect(() => AMX.subscribe(() => setV(selector())), []);
  return [v, setV];
}

Object.assign(window, { Icon, CatGlyph, ProductMedia, Stars, QtyStepper, Tag, useAMX });
