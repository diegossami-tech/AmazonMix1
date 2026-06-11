/* Amazon Mix — Painel: app (shell + roteamento) */

function PanelApp() {
  const tabs = ['dash', 'pedidos', 'produtos', 'ajustes'];
  const [active, setActive] = useState(() => {
    const hash = location.hash.slice(1);
    const saved = localStorage.getItem('amx_panel');
    return tabs.includes(hash) ? hash : (tabs.includes(saved) ? saved : 'dash');
  });
  const [orders, setOrders] = useState(() => AMX.getOrders());
  useEffect(() => AMX.subscribe(() => setOrders(AMX.getOrders())), []);
  useEffect(() => {
    const syncHash = () => {
      const hash = location.hash.slice(1);
      if (tabs.includes(hash)) setActive(hash);
    };
    addEventListener('hashchange', syncHash);
    return () => removeEventListener('hashchange', syncHash);
  }, []);
  useEffect(() => {
    localStorage.setItem('amx_panel', active);
    history.replaceState(null, '', `#${active}`);
  }, [active]);
  const newCount = orders.filter(o => o.status === 'new').length;

  return (
    <div className="amx-panel-root" style={{ display: 'flex', minHeight: '100vh' }}>
      <PShell.Sidebar active={active} setActive={setActive} newCount={newCount} />
      <PShell.MobileNav active={active} setActive={setActive} newCount={newCount} />
      <main style={{ flex: 1, minWidth: 0, padding: '30px 34px 60px', maxWidth: 1320 }} className="amx-main">
        {active === 'dash' && <PDashboard.Dashboard setActive={setActive} />}
        {active === 'pedidos' && <PPedidos.Pedidos />}
        {active === 'produtos' && <PProdutos.Produtos />}
        {active === 'ajustes' && <PAjustes.Ajustes />}
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<PanelApp />);
