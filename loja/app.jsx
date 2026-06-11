/* Amazon Mix — Loja: app principal */

function PanelLink() {
  return (
    <a href="index.html" className="amx-panel-link" style={{ position: 'fixed', left: 18, bottom: 18, zIndex: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 15px', borderRadius: 999, background: 'var(--amx-ink)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 13, boxShadow: 'var(--sh-lg)' }}>
      <Icon.spark width={15} height={15} style={{ color: 'var(--amx-orange)' }}/> Painéis
    </a>
  );
}

function App() {
  const [products, setProducts] = useState(() => AMX.getProducts());
  const [settings, setSettings] = useState(() => AMX.getSettings());
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('amx_cart_v4')) || {}; } catch (e) { return {}; } });
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');
  const style = 'cards'; // Vitrine único estilo
  const [detail, setDetail] = useState(null);
  const [view, setView] = useState('shop'); // shop | cart | checkout | success
  const [order, setOrder] = useState(null);
  const [showOrders, setShowOrders] = useState(false);
  const [track, setTrack] = useState(null);

  useEffect(() => AMX.subscribe(() => { setProducts(AMX.getProducts()); setSettings(AMX.getSettings()); }), []);
  useEffect(() => { localStorage.setItem('amx_cart_v4', JSON.stringify(cart)); }, [cart]);

  // ---- cart (line items: key -> { id, qty, addons, note }) ----
  const setQtyLine = (key, q) => setCart(c => { const n = { ...c }; if (q <= 0) delete n[key]; else n[key] = { ...n[key], qty: q }; return n; });
  const addPlain = (p) => setCart(c => { const k = LojaExtras.lineKey(p.id, [], ''); const n = { ...c }; n[k] = { id: p.id, qty: (n[k]?.qty || 0) + 1, addons: [], note: '' }; return n; });
  const addConfigured = (p, addons, note, qty) => setCart(c => { const k = LojaExtras.lineKey(p.id, addons, note); const n = { ...c }; n[k] = { id: p.id, qty: (n[k]?.qty || 0) + qty, addons, note }; return n; });
  const addCombo = (combo, items) => setCart(c => {
    const n = { ...c };
    const discountTarget = items.find(p => p.price >= combo.save) || items[0];
    let discountApplied = false;
    items.forEach(p => {
      const discounted = !discountApplied && p.id === discountTarget?.id;
      const variant = discounted ? `combo:${combo.id}` : '';
      const k = LojaExtras.lineKey(p.id, [], '', variant);
      n[k] = {
        id: p.id,
        qty: (n[k]?.qty || 0) + 1,
        addons: [],
        note: '',
        unitDiscount: discounted ? combo.save : 0,
        comboName: discounted ? combo.name : null,
      };
      if (discounted) discountApplied = true;
    });
    return n;
  });

  const getQty = (p) => AMX.addonsFor(p.category) ? 0 : (cart[LojaExtras.lineKey(p.id, [], '')]?.qty || 0);
  const onAddProduct = (p) => { if (AMX.addonsFor(p.category)) setDetail(p); else addPlain(p); };
  const onChangeProduct = (p, q) => setQtyLine(LojaExtras.lineKey(p.id, [], ''), q);

  const lines = Object.values(cart);
  const cartCount = lines.reduce((a, l) => a + l.qty, 0);
  const cartTotal = lines.reduce((s, l) => { const p = products.find(x => x.id === l.id); return s + (p ? LojaExtras.lineUnit(p, l.addons, l.unitDiscount) * l.qty : 0); }, 0);

  const filtered = useMemo(() => {
    let list = products;
    if (cat !== 'all') list = list.filter(p => p.category === cat);
    if (query.trim()) { const q = query.toLowerCase(); list = list.filter(p => p.name.toLowerCase().includes(q) || AMX.catName(p.category).toLowerCase().includes(q)); }
    return list;
  }, [products, cat, query]);

  const grouped = cat === 'all' && !query.trim();

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 40 }}>
      <LojaExtras.ClosedBanner settings={settings} />
      <Catalog.StoreHeader cartCount={cartCount} cartTotal={cartTotal} onCart={() => setView('cart')} query={query} setQuery={setQuery} onOrders={() => setShowOrders(true)} settings={settings} />
      {grouped && <Hero />}
      {grouped && <LojaExtras.CombosRow products={products} onAddCombo={addCombo} />}
      <Catalog.CategoryBar active={cat} setActive={setCat} />

      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '12px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>
          {query.trim() ? `Resultados para "${query}"` : cat === 'all' ? 'Tudo da conveniência' : AMX.catName(cat)}
          <span style={{ color: 'var(--amx-faint)', fontWeight: 600, fontSize: 16, marginLeft: 8 }}>{filtered.length} itens</span>
        </h2>
      </div>

      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '18px 20px' }}>
        {grouped ? (
          AMX.CATEGORIES.map(c => {
            const items = products.filter(p => p.category === c.id);
            if (!items.length) return null;
            return (
              <div key={c.id} style={{ marginBottom: 38 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 16 }}>
                  <span style={{ width: 38, height: 38, borderRadius: 12, display: 'grid', placeItems: 'center', background: `color-mix(in oklab, var(--c-${c.id}) 13%, #fff)`, color: `var(--c-${c.id})` }}><CatGlyph id={c.id} size={22} color="currentColor"/></span>
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>{c.name}</h3>
                  <button onClick={() => setCat(c.id)} style={{ marginLeft: 'auto', fontSize: 13.5, fontWeight: 700, color: 'var(--amx-orange-600)', display: 'flex', alignItems: 'center', gap: 3 }}>Ver tudo <Icon.chevron width={15} height={15}/></button>
                </div>
                <Catalog.ProductGrid products={items} getQty={getQty} onAddProduct={onAddProduct} onChangeProduct={onChangeProduct} openProduct={setDetail} style={style} />
              </div>
            );
          })
        ) : (
          <Catalog.ProductGrid products={filtered} getQty={getQty} onAddProduct={onAddProduct} onChangeProduct={onChangeProduct} openProduct={setDetail} style={style} />
        )}
      </div>

      {detail && <LojaCart.ProductDetail product={detail} onAdd={(addons, note, qty) => addConfigured(detail, addons, note, qty)} onClose={() => setDetail(null)} />}
      {view === 'cart' && <LojaCart.CartDrawer cart={cart} products={products} setQty={setQtyLine} onClose={() => setView('shop')} onCheckout={() => setView('checkout')} />}
      {view === 'checkout' && <LojaCheckout.Checkout cart={cart} products={products} settings={settings} onClose={() => setView('cart')} onSuccess={(o) => { setOrder(o); setCart({}); setView('success'); }} />}
      {view === 'success' && order && <LojaCheckout.Success order={order} onTrack={() => { setTrack(order); setView('shop'); }} onClose={() => { setOrder(null); setView('shop'); }} />}

      {showOrders && <LojaExtras.MeusPedidos onClose={() => setShowOrders(false)} onTrack={(o) => { setShowOrders(false); setTrack(o); }} />}
      {track && <LojaExtras.Tracking order={track} onClose={() => setTrack(null)} />}

      <PanelLink />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
