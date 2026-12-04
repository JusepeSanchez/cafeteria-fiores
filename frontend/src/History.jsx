import { useEffect, useState } from 'react'
import { Clock3, LoaderCircle, ShoppingBag } from './Icons.jsx'
import { api, apiAll } from './api'
import { money } from './common.jsx'
function History({ flash }) {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const load = () => apiAll('/orders/').then(setOrders).catch(err => setError(err.message)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])
  const cancel = async order => {
    if (!window.confirm(`Cancelar pedido #${order.id}? Se repondrá el stock.`)) return
    setCancelling(order.id); setError('')
    try { await api(`/orders/${order.id}/cancel/`, { method: 'POST' }); flash('Pedido cancelado y stock repuesto'); await load() }
    catch (err) { setError(err.message) }
    finally { setCancelling(null) }
  }
  return <><div className="section-heading page-title"><div><span className="eyebrow">TU HISTORIAL</span><h2>Pedidos anteriores.</h2><p className="muted">Revisa el estado de tus pedidos y cancela los pendientes.</p></div></div>{error && <div className="inline-error">{error}</div>}{loading ? <div className="loading"><LoaderCircle className="spin"/> Cargando pedidos...</div> : orders.length ? <div className="history-list">{orders.map(order => <article className="history-card" key={order.id}><div className="history-top"><div><span className="order-ref">PEDIDO #{order.id}</span><h3>{new Date(order.created_at).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}</h3></div><StatusBadge status={order.status}/></div><div className="history-items">{order.items.map(item => <span key={item.product}>{item.quantity} × {item.product_name}</span>)}</div><div className="history-bottom"><span><Clock3 size={15}/> Retiro {new Date(order.pickup_at).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}</span><strong>{money(order.total)}</strong>{order.status === 'pendiente' && <button className="text-button danger" disabled={cancelling === order.id} onClick={() => cancel(order)}>{cancelling === order.id ? "Cancelando..." : "Cancelar pedido"}</button>}</div></article>)}</div> : <div className="empty-state large-empty"><ShoppingBag size={28}/><strong>Todavía no tienes pedidos.</strong><span>Cuando hagas tu primer pedido, aparecerá aquí.</span></div>}</>
}
function StatusBadge({ status }) { return <span className={`status-badge status-${status}`}><span/>{statusName[status] || status}</span> }
export default History
