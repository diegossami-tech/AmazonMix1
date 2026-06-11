/* Amazon Mix — Painel: Produtos (cadastro / estoque) */

const BLANK = { name: '', category: 'cerveja', price: '', oldPrice: '', sizeLabel: '', stock: '', available: true, tag: '', image: null };

function FieldP({ label, children, span, hint }) {
  return <div style={{ gridColumn: span ? '1 / -1' : 'auto' }}><label className="amx-label">{label}{hint && <span style={{ fontWeight: 500, color: 'var(--amx-faint)' }}> · {hint}</span>}</label>{children}</div>;
}

function SubPanel({ title, icon, children }) {
  return (
    <div style={{ background: 'var(--amx-bg)', borderRadius: 16, padding: 18, border: '1px solid var(--amx-line)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: 'var(--amx-ink-2)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 14 }}>{icon}{title}</div>
      {children}
    </div>
  );
}

function PriceInput({ label, value, onChange, hint, accent }) {
  return (
    <div>
      <label className="amx-label">{label}{hint && <span style={{ fontWeight: 500, color: 'var(--amx-faint)' }}> · {hint}</span>}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--amx-muted)', fontWeight: 700, fontSize: 13.5 }}>R$</span>
        <input className="amx-input" type="number" step="0.01" min="0" value={value} onChange={e => onChange(e.target.value)} placeholder="0,00" style={{ paddingLeft: 38, color: accent }}/>
      </div>
    </div>
  );
}

const SELOS = [['', 'Nenhum'], ['promo', 'Promo'], ['gelada', 'Gelada'], ['top', 'Mais pedido']];
const SELO_COLOR = { promo: 'var(--amx-red)', gelada: 'var(--amx-blue)', top: 'var(--amx-ink)' };

/* WYSIWYG: the live store card doubles as the photo uploader */
function ProductPreview({ f, onPickImage, onClearImage }) {
  const ref = useRef();
  function pick(e) { const file = e.target.files && e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => onPickImage(r.result); r.readAsDataURL(file); }
  const price = Number(f.price) || 0;
  const oldP = f.oldPrice ? Number(f.oldPrice) : null;
  return (
    <div className="amx-product-preview" style={{ position: 'sticky', top: 0 }}>
      <label className="amx-label">Como aparece na loja <span style={{ fontWeight: 500, color: 'var(--amx-faint)' }}>· clique na foto para enviar</span></label>
      <div className="amx-card" style={{ overflow: 'hidden', borderRadius: 18, boxShadow: 'var(--sh-md)' }}>
        <div onClick={() => ref.current.click()} style={{ position: 'relative', aspectRatio: '1/1', padding: 10, cursor: 'pointer' }}>
          <ProductMedia product={{ image: f.image, category: f.category, sizeLabel: f.sizeLabel || 'tamanho' }} rounded={14}/>
          {f.tag && <div style={{ position: 'absolute', top: 16, left: 16 }}><Tag kind={f.tag}/></div>}
          <div className="amx-imghint" style={{ position: 'absolute', inset: 10, borderRadius: 14, display: 'grid', placeItems: 'center', background: 'rgba(36,28,21,.34)', opacity: f.image ? 0 : 1, transition: 'opacity .15s', color: '#fff' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 46, height: 46, borderRadius: 999, background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center', margin: '0 auto 8px' }}><Icon.plus/></div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>Enviar foto</div>
              <div style={{ fontSize: 11.5, opacity: .85 }}>JPG ou PNG · clique aqui</div>
            </div>
          </div>
          {f.image && <button onClick={(e) => { e.stopPropagation(); onClearImage(); }} title="Remover foto" style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: 999, background: 'rgba(255,253,248,.94)', display: 'grid', placeItems: 'center', boxShadow: 'var(--sh-sm)' }}><Icon.trash width={15} height={15}/></button>}
        </div>
        <div style={{ padding: '2px 14px 14px' }}>
          <div className="amx-mono" style={{ fontSize: 11, color: 'var(--amx-faint)' }}>{f.sizeLabel || 'tamanho'}</div>
          <div style={{ fontWeight: 700, fontSize: 15, minHeight: 20, marginTop: 4, color: f.name ? 'var(--amx-ink)' : 'var(--amx-faint)' }}>{f.name || 'Nome do produto'}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 }}>
            <div style={{ lineHeight: 1 }}>
              {oldP ? <div style={{ fontSize: 12, textDecoration: 'line-through', color: 'var(--amx-faint)', marginBottom: 2 }}>{AMX.money(oldP)}</div> : null}
              <div style={{ fontSize: 18, fontWeight: 800, color: oldP ? 'var(--amx-red)' : 'var(--amx-ink)' }}>{AMX.money(price)}</div>
            </div>
            <span style={{ width: 40, height: 40, borderRadius: 13, background: 'var(--amx-orange)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: 'var(--sh-orange)' }}><Icon.plus/></span>
          </div>
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" onChange={pick} style={{ display: 'none' }} />
      {!f.available && <div style={{ fontSize: 12, color: 'var(--amx-muted)', marginTop: 10, textAlign: 'center', fontWeight: 600 }}>👁️ Oculto da loja no momento</div>}
    </div>
  );
}

function ProductForm({ initial, onClose, onSaved }) {
  const [f, setF] = useState(() => ({ ...BLANK, ...initial, price: initial?.price ?? '', oldPrice: initial?.oldPrice ?? '', stock: initial?.stock ?? '' }));
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const valid = f.name.trim() && f.price !== '' && Number(f.price) > 0;

  function save() {
    if (!valid) return;
    const p = { ...f, price: Number(f.price), oldPrice: f.oldPrice ? Number(f.oldPrice) : null, stock: Number(f.stock) || 0 };
    AMX.saveProduct(p);
    onSaved();
  }

  const lowStock = f.stock !== '' && Number(f.stock) <= 5;

  return (
    <LojaCart.Overlay onClose={onClose}>
      <div onClick={e => e.stopPropagation()} className="amx-card amx-product-modal" style={{ width: 'min(900px, 96vw)', maxHeight: '92vh', overflow: 'auto', borderRadius: 24, animation: 'amxPop .2s ease', boxShadow: 'var(--sh-lg)' }}>
        <div className="amx-product-form-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 26px', borderBottom: '1px solid var(--amx-line)', position: 'sticky', top: 0, background: 'var(--amx-card)', zIndex: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--amx-orange-50)', color: 'var(--amx-orange-600)', display: 'grid', placeItems: 'center' }}>{initial?.id ? <Icon.edit/> : <Icon.plus/>}</span>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.1 }}>{initial?.id ? 'Editar produto' : 'Novo produto'}</h2>
              <div className="amx-form-subtitle" style={{ fontSize: 12.5, color: 'var(--amx-muted)' }}>Preencha os dados — a pré-visualização atualiza em tempo real</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 38, height: 38, borderRadius: 999, background: 'var(--amx-bg-2)', display: 'grid', placeItems: 'center' }}><Icon.x/></button>
        </div>

        <div style={{ padding: 26, display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }} className="amx-formgrid amx-product-form-body">
          <ProductPreview f={f} onPickImage={v => set('image', v)} onClearImage={() => set('image', null)} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <SubPanel title="Informações">
              <div className="amx-product-form-fields" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <FieldP label="Nome do produto" span><input className="amx-input" value={f.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Coca-Cola Lata"/></FieldP>
                <FieldP label="Categoria">
                  <select className="amx-input" value={f.category} onChange={e => set('category', e.target.value)}>
                    {AMX.CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </FieldP>
                <FieldP label="Tamanho / medida"><input className="amx-input" value={f.sizeLabel} onChange={e => set('sizeLabel', e.target.value)} placeholder="lata 350ml"/></FieldP>
              </div>
            </SubPanel>

            <SubPanel title="Preço & estoque">
              <div className="amx-product-form-fields" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                <PriceInput label="Preço de venda" value={f.price} onChange={v => set('price', v)} accent="var(--amx-orange-700)"/>
                <PriceInput label="Preço antigo" hint="opcional" value={f.oldPrice} onChange={v => set('oldPrice', v)}/>
                <div>
                  <label className="amx-label">Estoque</label>
                  <input className="amx-input" type="number" min="0" value={f.stock} onChange={e => set('stock', e.target.value)} placeholder="0" style={{ borderColor: lowStock ? 'var(--amx-red)' : undefined }}/>
                </div>
              </div>
              {lowStock && <div style={{ fontSize: 12, color: 'var(--amx-red)', fontWeight: 600, marginTop: 10 }}>⚠ Estoque baixo — reabasteça em breve</div>}
              {f.oldPrice && Number(f.oldPrice) > Number(f.price) && Number(f.price) > 0 && <div style={{ fontSize: 12.5, color: 'var(--amx-green)', fontWeight: 700, marginTop: 10 }}>Desconto de {Math.round((1 - f.price / f.oldPrice) * 100)}% para o cliente</div>}
            </SubPanel>

            <SubPanel title="Exibição na loja">
              <label className="amx-label">Selo de destaque</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                {SELOS.map(([id, lb]) => {
                  const active = f.tag === id;
                  const col = id === '' ? 'var(--amx-ink)' : SELO_COLOR[id];
                  return <button key={id} onClick={() => set('tag', id)} style={{ flex: 1, padding: '10px 6px', borderRadius: 11, fontSize: 12.5, fontWeight: 700, background: active ? col : 'var(--amx-card)', color: active ? '#fff' : 'var(--amx-ink-2)', boxShadow: active ? 'none' : 'inset 0 0 0 1.5px var(--amx-line-2)', transition: 'all .12s' }}>{lb}</button>;
                })}
              </div>
              <button onClick={() => set('available', !f.available)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 15px', borderRadius: 12, background: f.available ? 'var(--amx-green-50)' : 'var(--amx-card)', width: '100%', boxShadow: f.available ? 'none' : 'inset 0 0 0 1.5px var(--amx-line-2)', transition: 'all .12s' }}>
                <span style={{ width: 44, height: 26, borderRadius: 999, background: f.available ? 'var(--amx-green)' : 'var(--amx-faint)', position: 'relative', transition: 'background .15s', flex: 'none' }}>
                  <span style={{ position: 'absolute', top: 3, left: f.available ? 21 : 3, width: 20, height: 20, borderRadius: 999, background: '#fff', transition: 'left .15s', boxShadow: 'var(--sh-sm)' }}/>
                </span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{f.available ? 'Visível na loja' : 'Oculto da loja'}</div>
                  <div style={{ fontSize: 12, color: 'var(--amx-muted)' }}>{f.available ? 'Clientes podem comprar este item' : 'Não aparece no catálogo'}</div>
                </div>
              </button>
            </SubPanel>
          </div>
        </div>

        <div className="amx-product-form-foot" style={{ display: 'flex', gap: 10, padding: '18px 26px', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--amx-line)', position: 'sticky', bottom: 0, background: 'var(--amx-card)' }}>
          <span style={{ fontSize: 12.5, color: valid ? 'var(--amx-muted)' : 'var(--amx-faint)' }}>{valid ? 'Tudo certo para salvar' : 'Informe ao menos nome e preço'}</span>
          <div className="amx-product-form-actions" style={{ display: 'flex', gap: 10 }}>
            <button className="amx-btn amx-btn--ghost" onClick={onClose}>Cancelar</button>
            <button className="amx-btn amx-btn--primary" disabled={!valid} onClick={save}><Icon.check/> Salvar produto</button>
          </div>
        </div>
      </div>
    </LojaCart.Overlay>
  );
}

function Produtos() {
  const [products, setProducts] = useState(() => AMX.getProducts());
  const [editing, setEditing] = useState(null);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  useEffect(() => AMX.subscribe(() => setProducts(AMX.getProducts())), []);

  let list = products;
  if (cat !== 'all') list = list.filter(p => p.category === cat);
  if (q.trim()) list = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));

  function toggleAvail(p) { AMX.saveProduct({ ...p, available: !p.available }); }
  function del(p) { if (confirm(`Remover "${p.name}" do catálogo?`)) AMX.deleteProduct(p.id); }

  return (
    <div>
      <PShell.TopBar title="Produtos" subtitle={`${products.length} itens no catálogo · ${products.filter(p => p.available).length} disponíveis`}
        right={<button className="amx-btn amx-btn--primary" onClick={() => setEditing(BLANK)}><Icon.plus/> Novo produto</button>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--amx-faint)' }}><Icon.search width={18} height={18}/></span>
          <input className="amx-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar produto…" style={{ paddingLeft: 42 }}/>
        </div>
        <select className="amx-input" value={cat} onChange={e => setCat(e.target.value)} style={{ width: 'auto', minWidth: 160 }}>
          <option value="all">Todas categorias</option>
          {AMX.CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <PShell.Card pad={0} style={{ overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr .8fr .7fr .6fr .7fr', padding: '14px 20px', fontSize: 12, fontWeight: 700, color: 'var(--amx-muted)', textTransform: 'uppercase', letterSpacing: '.03em', borderBottom: '1px solid var(--amx-line)' }} className="amx-thead">
          <span>Produto</span><span>Categoria</span><span>Preço</span><span>Estoque</span><span style={{ textAlign: 'right' }}>Ações</span>
        </div>
        {list.map((p, i) => (
          <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '1.6fr .8fr .7fr .6fr .7fr', padding: '12px 20px', alignItems: 'center', borderTop: i ? '1px solid var(--amx-line)' : 'none', opacity: p.available ? 1 : .55 }} className="amx-prow">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <div style={{ width: 46, height: 46, flex: 'none' }}><ProductMedia product={p} rounded={10} showLabel={false}/></div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div className="amx-mono" style={{ fontSize: 11.5, color: 'var(--amx-faint)' }}>{p.sizeLabel}</div>
              </div>
            </div>
            <span className="amx-pcat" style={{ fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}><CatGlyph id={p.category} size={15} color={`var(--c-${p.category})`}/> {AMX.catName(p.category)}</span>
            <span className="amx-pprice" style={{ fontWeight: 800, fontSize: 14.5 }}>{AMX.money(p.price)}</span>
            <span className="amx-pstock" style={{ fontSize: 14, fontWeight: 700, color: p.stock <= 5 ? 'var(--amx-red)' : 'var(--amx-ink-2)' }}>{p.stock} un</span>
            <div className="amx-pactions" style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              <button onClick={() => toggleAvail(p)} title={p.available ? 'Ocultar' : 'Mostrar'} style={iconBtn(p.available ? 'var(--amx-green-50)' : 'var(--amx-bg-2)', p.available ? 'var(--amx-green)' : 'var(--amx-faint)')}>{p.available ? <Icon.check width={16} height={16}/> : <Icon.x width={16} height={16}/>}</button>
              <button onClick={() => setEditing(p)} style={iconBtn('var(--amx-bg-2)', 'var(--amx-ink-2)')}><Icon.edit/></button>
              <button onClick={() => del(p)} style={iconBtn('#FCEBE7', 'var(--amx-red)')}><Icon.trash/></button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--amx-muted)' }}>Nenhum produto encontrado.</div>}
      </PShell.Card>

      {editing && <ProductForm initial={editing} onClose={() => setEditing(null)} onSaved={() => setEditing(null)} />}
    </div>
  );
}

function iconBtn(bg, color) { return { width: 34, height: 34, borderRadius: 10, background: bg, color, display: 'grid', placeItems: 'center' }; }

window.PProdutos = { Produtos };
