/* ============================================================
   Amazon Mix — Shared data layer (localStorage)
   Used by loja, admin, separacao, cadastro.
   Exposes window.AMX
   ============================================================ */
(function () {
  const K_PROD = 'amx_products_v4';
  const K_ORDERS = 'amx_orders_v4';
  const K_SEEDED = 'amx_seeded_v4';
  const K_SETTINGS = 'amx_settings_v4';
  const K_PROFILE = 'amx_profile_v4';
  const K_PRODUCT_IMAGES = 'amx_product_images_v1';

  const DEFAULT_PRODUCT_IMAGES = {
    'Coca-Cola Lata': 'assets/products/coca-cola-lata.jpg',
    'Coca-Cola 2L': 'assets/products/coca-cola-2l.jpg',
    'Red Bull': 'assets/products/red-bull.jpg',
    'Doritos Queijo': 'assets/products/doritos-queijo.png',
  };

  const CATEGORIES = [
    { id: 'cerveja',    name: 'Cervejas',    color: 'var(--c-cerveja)' },
    { id: 'refri',      name: 'Refrigerantes', color: 'var(--c-refri)' },
    { id: 'energetico', name: 'Energéticos', color: 'var(--c-energetico)' },
    { id: 'agua',       name: 'Águas & Gelo', color: 'var(--c-agua)' },
    { id: 'sorvete',    name: 'Sorvetes',    color: 'var(--c-sorvete)' },
    { id: 'acai',       name: 'Açaí',        color: 'var(--c-acai)' },
    { id: 'salgadinho', name: 'Salgadinhos', color: 'var(--c-salgadinho)' },
    { id: 'pizza',      name: 'Pizzas',      color: 'var(--c-pizza)' },
    { id: 'doces',      name: 'Doces',       color: 'var(--c-doces)' },
  ];

  // adicionais / complementos por categoria
  const ADDONS = {
    acai: { title: 'Complementos', max: 6, options: [
      { id: 'granola', name: 'Granola', price: 0 },
      { id: 'leitepo', name: 'Leite em pó', price: 0 },
      { id: 'banana', name: 'Banana', price: 0 },
      { id: 'leitecond', name: 'Leite condensado', price: 2 },
      { id: 'morango', name: 'Morango', price: 3 },
      { id: 'pacoca', name: 'Paçoca', price: 2 },
      { id: 'ovomaltine', name: 'Ovomaltine', price: 4 },
      { id: 'nutella', name: 'Nutella', price: 5 },
    ] },
    pizza: { title: 'Borda recheada', max: 1, options: [
      { id: 'semborda', name: 'Sem borda', price: 0 },
      { id: 'catupiry', name: 'Borda Catupiry', price: 6 },
      { id: 'cheddar', name: 'Borda Cheddar', price: 6 },
    ] },
  };

  // combos / promoções (referenciam produtos pelo nome semente)
  const COMBOS = [
    { id: 'c1', name: 'Combo Resenha', desc: '6 cervejas geladas + gelo + amendoim', items: ['Heineken Long Neck','Heineken Long Neck','Brahma Duplo Malte','Brahma Duplo Malte','Gelo em Cubos 3kg','Amendoim Japonês'], category: 'cerveja', save: 8 },
    { id: 'c2', name: 'Combo Cinema', desc: 'Coca 2L + Doritos + Chocolate', items: ['Coca-Cola 2L','Doritos Queijo','Chocolate ao Leite'], category: 'refri', save: 5 },
    { id: 'c3', name: 'Combo Açaí Power', desc: 'Açaí 500ml + Red Bull', items: ['Açaí 500ml','Red Bull'], category: 'acai', save: 4 },
  ];

  // cupons
  const COUPONS = {
    AMX10:   { type: 'percent', value: 10, label: '10% de desconto', min: 0 },
    GELOU15: { type: 'percent', value: 15, label: '15% off acima de R$ 50', min: 50 },
    FRETEGRATIS: { type: 'freeship', value: 0, label: 'Frete grátis', min: 0 },
    PRIMEIRA: { type: 'fixed', value: 10, label: 'R$ 10 off na 1ª compra', min: 30 },
  };

  // sized "photo" label drives the placeholder
  const SEED = [
    // cervejas
    ['Heineken Long Neck','cerveja',7.90,null,4.9,212,'long neck 330ml','gelada'],
    ['Budweiser Lata','cerveja',5.50,6.90,4.7,180,'lata 350ml','promo'],
    ['Brahma Duplo Malte','cerveja',4.90,null,4.6,260,'lata 350ml',''],
    ['Corona Extra','cerveja',8.90,null,4.8,140,'long neck 330ml','gelada'],
    ['Original 600ml','cerveja',11.90,null,4.8,96,'garrafa 600ml',''],
    ['Stella Artois','cerveja',7.50,null,4.7,120,'long neck 330ml','gelada'],
    // refri
    ['Coca-Cola Lata','refri',5.50,null,4.9,420,'lata 350ml',''],
    ['Guaraná Antarctica','refri',5.00,null,4.7,300,'lata 350ml',''],
    ['Coca-Cola 2L','refri',10.90,12.50,4.8,150,'garrafa 2L','promo'],
    ['Sprite Lata','refri',5.00,null,4.5,90,'lata 350ml',''],
    ['Fanta Laranja 2L','refri',9.90,null,4.5,70,'garrafa 2L',''],
    // energetico
    ['Red Bull','energetico',9.90,null,4.8,210,'lata 250ml',''],
    ['Monster Energy','energetico',9.50,null,4.7,190,'lata 473ml',''],
    ['TNT Energy','energetico',7.90,8.90,4.4,130,'lata 269ml','promo'],
    ['Baly Tropical','energetico',6.50,null,4.3,80,'lata 473ml',''],
    // agua / gelo
    ['Água Mineral 500ml','agua',3.00,null,4.6,340,'garrafa 500ml',''],
    ['Água c/ Gás 500ml','agua',3.50,null,4.4,120,'garrafa 500ml',''],
    ['Gelo de Coco 2kg','agua',12.90,null,4.7,60,'pacote 2kg','gelada'],
    ['Gelo em Cubos 3kg','agua',9.90,null,4.6,110,'pacote 3kg','gelada'],
    // sorvete
    ['Magnum Amêndoas','sorvete',9.90,null,4.9,170,'palito 76g',''],
    ['Cornetto Clássico','sorvete',6.90,null,4.6,140,'casquinha 120ml',''],
    ['Pote Sorvete 1L','sorvete',24.90,29.90,4.8,75,'pote 1L','promo'],
    ['Picolé Frutas','sorvete',4.50,null,4.4,200,'palito 60ml',''],
    // acai
    ['Açaí 300ml','acai',14.90,null,4.9,260,'copo 300ml',''],
    ['Açaí 500ml','acai',19.90,null,4.9,210,'copo 500ml','top'],
    ['Açaí 1L Família','acai',34.90,39.90,4.8,90,'pote 1L','promo'],
    // salgadinho
    ['Doritos Queijo','salgadinho',9.90,null,4.7,230,'pacote 140g',''],
    ['Ruffles Original','salgadinho',8.90,null,4.6,200,'pacote 96g',''],
    ['Cheetos Lua','salgadinho',7.50,null,4.5,160,'pacote 122g',''],
    ['Amendoim Japonês','salgadinho',6.90,null,4.4,90,'pacote 150g',''],
    // pizza
    ['Pizza Calabresa Broto','pizza',19.90,null,4.7,120,'broto 4 fatias',''],
    ['Pizza Mussarela Broto','pizza',18.90,null,4.6,110,'broto 4 fatias',''],
    ['Pizza Frango c/ Catupiry','pizza',22.90,25.90,4.8,95,'broto 4 fatias','promo'],
    // doces
    ['Chocolate ao Leite','doces',7.90,null,4.7,180,'barra 90g',''],
    ['Trident Menta','doces',3.50,null,4.3,140,'drágea 8un',''],
    ['Bombom Caixa','doces',16.90,null,4.6,70,'caixa 250g',''],
  ];

  function uid(p) { return p + '_' + Math.random().toString(36).slice(2, 9); }

  function seed() {
    const prods = SEED.map((r, i) => ({
      id: 'p' + (1000 + i),
      name: r[0], category: r[1], price: r[2], oldPrice: r[3],
      rating: r[4], sold: r[5], sizeLabel: r[6], tag: r[7],
      stock: 20 + (i * 7) % 60, available: true,
      image: DEFAULT_PRODUCT_IMAGES[r[0]] || null,
      imageFit: DEFAULT_PRODUCT_IMAGES[r[0]] ? 'contain' : null,
    }));
    localStorage.setItem(K_PROD, JSON.stringify(prods));

    // a few historical orders for the admin dashboard
    const now = Date.now();
    const names = ['Marina Souza','Carlos Lima','Ana Beatriz','Rafael Gomes','Júlia Castro','Pedro Henrique','Bruna Dias','Lucas Martins'];
    const fones = ['(11) 98456-1122','(11) 99731-4520','(11) 98123-7788','(11) 99654-2031','(11) 98890-5566','(11) 99012-3344','(11) 98567-9900','(11) 99445-1276'];
    const ruas = ['Rua das Palmeiras','Av. Brasil','Rua São João','Rua Quinze','Av. Getúlio Vargas','Rua das Flores'];
    const bairros = ['Centro','Jardim América','Vila Nova','São Pedro'];
    const orders = [];
    for (let d = 0; d < 7; d++) {
      const perDay = 4 + ((d * 3) % 5);
      for (let j = 0; j < perDay; j++) {
        const picks = prods.filter((_, k) => (k + d + j) % 6 === 0).slice(0, 2 + (j % 3));
        const items = picks.map(p => ({ id: p.id, name: p.name, price: p.price, sizeLabel: p.sizeLabel, category: p.category, qty: 1 + ((j + p.sold) % 3), addons: [], note: '' }));
        const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
        const fee = 6.9;
        const ts = now - d * 86400000 - j * 5400000;
        const isToday = d === 0;
        const k = (d + j);
        orders.push({
          id: 'AMX-' + (3200 - orders.length),
          customer: names[k % names.length],
          phone: fones[k % fones.length],
          items, subtotal, fee, discount: 0, total: subtotal + fee,
          payment: ['pix','card','cash'][(j) % 3],
          troco: j % 3 === 2 ? 'R$ 100,00' : null,
          address: `${ruas[k % ruas.length]}, ${100 + j * 7} — ${bairros[k % bairros.length]}`,
          createdAt: ts,
          status: isToday ? ['new','separating','ready','out','delivered'][j % 5] : 'delivered',
        });
      }
    }
    localStorage.setItem(K_ORDERS, JSON.stringify(orders));
    localStorage.setItem(K_SETTINGS, JSON.stringify({ open: true, hours: '10h às 23h', minOrder: 15, freeShip: 60, fee: 6.9 }));
    localStorage.setItem(K_SEEDED, '1');
  }

  if (!localStorage.getItem(K_SEEDED)) seed();

  if (!localStorage.getItem(K_PRODUCT_IMAGES)) {
    const products = (() => {
      try { return JSON.parse(localStorage.getItem(K_PROD)) || []; }
      catch (e) { return []; }
    })();
    products.forEach(p => {
      if (!p.image && DEFAULT_PRODUCT_IMAGES[p.name]) {
        p.image = DEFAULT_PRODUCT_IMAGES[p.name];
        p.imageFit = 'contain';
      }
    });
    localStorage.setItem(K_PROD, JSON.stringify(products));
    localStorage.setItem(K_PRODUCT_IMAGES, '1');
  }

  function read(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
  function write(k, v) { localStorage.setItem(k, JSON.stringify(v)); emit(); }

  let listeners = [];
  function emit() { listeners.forEach(fn => { try { fn(); } catch (e) {} }); }
  window.addEventListener('storage', (e) => { if ([K_PROD, K_ORDERS, K_SETTINGS].includes(e.key)) emit(); });

  const AMX = {
    CATEGORIES, ADDONS, COMBOS, COUPONS,
    catColor(id) { const c = CATEGORIES.find(c => c.id === id); return c ? c.color : 'var(--amx-muted)'; },
    catName(id) { const c = CATEGORIES.find(c => c.id === id); return c ? c.name : id; },
    addonsFor(cat) { return ADDONS[cat] || null; },

    getProducts() { return read(K_PROD, []); },
    setProducts(list) { write(K_PROD, list); },
    saveProduct(p) {
      const list = read(K_PROD, []);
      if (p.id) {
        const i = list.findIndex(x => x.id === p.id);
        if (i >= 0) list[i] = p; else list.push(p);
      } else { p.id = uid('p'); p.sold = 0; p.rating = 0; list.unshift(p); }
      write(K_PROD, list);
      return p;
    },
    deleteProduct(id) { write(K_PROD, read(K_PROD, []).filter(p => p.id !== id)); },

    getOrders() { return read(K_ORDERS, []); },
    ordersByPhone(phone) { const p = (phone||'').replace(/\D/g,''); return read(K_ORDERS, []).filter(o => (o.phone||'').replace(/\D/g,'') === p && p); },
    placeOrder(o) {
      const list = read(K_ORDERS, []);
      o.id = 'AMX-' + (3201 + list.length);
      o.createdAt = Date.now();
      o.status = 'new';
      // baixa de estoque
      const prods = read(K_PROD, []);
      o.items.forEach(it => { const p = prods.find(x => x.id === it.id); if (p) { p.stock = Math.max(0, (p.stock||0) - it.qty); p.sold = (p.sold||0) + it.qty; } });
      localStorage.setItem(K_PROD, JSON.stringify(prods));
      list.unshift(o);
      write(K_ORDERS, list);
      return o;
    },
    setOrderStatus(id, status) {
      const list = read(K_ORDERS, []);
      const o = list.find(x => x.id === id);
      if (o) { o.status = status; o.statusAt = Date.now(); write(K_ORDERS, list); }
    },

    getSettings() { return read(K_SETTINGS, { open: true, hours: '10h às 23h', minOrder: 15, freeShip: 60, fee: 6.9 }); },
    setSettings(s) { write(K_SETTINGS, s); },
    getProfile() { return read(K_PROFILE, null); },
    saveProfile(p) { localStorage.setItem(K_PROFILE, JSON.stringify(p)); },
    validateCoupon(code) { const c = COUPONS[(code||'').trim().toUpperCase()]; return c ? { code: code.trim().toUpperCase(), ...c } : null; },

    resetAll() { [K_SEEDED, K_PROD, K_ORDERS, K_SETTINGS, K_PRODUCT_IMAGES].forEach(k => localStorage.removeItem(k)); seed(); localStorage.setItem(K_PRODUCT_IMAGES, '1'); emit(); },
    subscribe(fn) { listeners.push(fn); return () => { listeners = listeners.filter(l => l !== fn); }; },
    money(n) { return 'R$ ' + Number(n).toFixed(2).replace('.', ','); },
  };

  window.AMX = AMX;
})();
