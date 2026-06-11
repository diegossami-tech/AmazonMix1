/* Amazon Mix — Painel: app (shell + roteamento) */

function PanelApp() {
  const [active, setActive] = useState(() => localStorage.getItem('amx_panel') || 'dash');
  const [orders, setOrders] = useState(() => AMX.getOrders());
  useEffect(() => AMX.subscribe(() => setOrders(AMX.getOrders())), []);
  useEffect(() => { localStorage.setItem('amx_panel', active); }, [active]);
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
