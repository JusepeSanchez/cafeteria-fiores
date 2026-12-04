import { useEffect, useState } from 'react'
import { ChevronRight, Clock3, LoaderCircle, PackageCheck } from './Icons.jsx'
import { api, apiAll } from './api'
import { money, statusName, statusSteps, StatusBadge } from './common.jsx'
function StaffOrders({ flash }) {
  const today = new Date().toLocaleDateString('en-CA')
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [advancing, setAdvancing] = useState(null)
  const load = () => apiAll(`/orders/?date=${today}${state ? `&status=${state}` : ''}`).then(setOrders).catch(err => setError(err.message)).finally(() => setLoading(false))
  useEffect(() => { setLoading(true); load() }, [state])
  const advance = async order => {
    const current = statusSteps.indexOf(order.status)
    const next = statusName[statusSteps[current + 1]]
    if (!window.confirm(`¿Avanzar el pedido #${order.id} a ${next}?`)) return
    setAdvancing(order.id)
    try { await api(`/orders/${order.id}/advance/`, { method: 'POST' }); flash(`Pedido #${order.id}: ${next}`); await load() } catch (err) { setError(err.message) } finally { setAdvancing(null) }
  }
  return <><div className="section-heading page-title"><div><span className="eyebrow">VISTA DE HOY · {new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}</span><h2>Un pedido a la vez.</h2><p className="muted">Avanza cada pedido en orden, sin saltar etapas.</p></div><span className="count-pill">{orders.length} pedidos</span></div><div className="filter-tabs"><button className={!state ? 'selected' : ''} onClick={() => setState('')}>Todos</button>{statusSteps.map(value => <button className={state === value ? 'selected' : ''} key={value} onClick={() => setState(value)}>{statusName[value]}</button>)}</div>{error && <div className="inline-error">{error}</div>}{loading ? <div className="loading"><LoaderCircle className="spin"/> Cargando pedidos...</div> : orders.length ? <div className="staff-order-grid">{orders.map(order => { const current = statusSteps.indexOf(order.status); return <article className="staff-order" key={order.id}><div className="staff-order-top"><span className="order-ref">PEDIDO #{order.id}</span><StatusBadge status={order.status}/></div><h3>{order.customer_name}</h3><p className="pickup-time"><Clock3 size={15}/> Retiro {new Date(order.pickup_at).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}</p><div className="staff-items">{order.items.map(item => <div key={item.product}><span><b>{item.quantity}×</b> {item.product_name}</span><span>{money(item.subtotal)}</span></div>)}</div>{order.note && <div className="order-note"><span>NOTA</span>{order.note}</div>}<div className="staff-total"><span>Total</span><strong>{money(order.total)}</strong></div><div className="step-track">{statusSteps.map((s, i) => <span className={i <= current ? 'done' : ''} key={s}/>)}</div>{current >= 0 && current < 3 && <button className="primary full" disabled={advancing !== null} onClick={() => advance(order)}>{advancing === order.id ? 'Actualizando...' : `Avanzar a ${statusName[statusSteps[current + 1]]}`} <ChevronRight size={16}/></button>}</article>})}</div> : <div className="empty-state large-empty"><PackageCheck size={28}/><strong>Todo tranquilo por aquí.</strong><span>No hay pedidos para este filtro.</span></div>}</>
}
export default StaffOrders
