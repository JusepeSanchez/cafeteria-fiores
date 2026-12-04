import { useEffect, useState } from 'react'
import { ChevronRight, CircleCheck, Clock3, Coffee, LoaderCircle, Minus, Plus, Search, ShoppingBag, X } from './Icons.jsx'
import { api, apiAll } from './api'
import { money } from './common.jsx'
function Catalog({ flash }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [cart, setCart] = useState({})
  const [pickup, setPickup] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [confirmed, setConfirmed] = useState(null)
  const [showCart, setShowCart] = useState(false)
  const load = () => Promise.all([apiAll('/products/'), apiAll('/categories/')]).then(([p, c]) => { setProducts(p); setCategories(c) }).catch(err => setError(err.message)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])
  const totalUnits = Object.values(cart).reduce((sum, qty) => sum + qty, 0)
  const selected = products.filter(p => cart[p.id] > 0)
  const total = selected.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const filtered = products.filter(product => (!category || String(product.category) === category) && (!query || `${product.name} ${product.code}`.toLowerCase().includes(query.toLowerCase())))
  const changeQty = (product, next) => {
    if (next < 0 || next > product.stock || next > 10 || (!product.available && next > 0)) return
    const sumOther = totalUnits - (cart[product.id] || 0)
    if (sumOther + next > 10) { setError('El pedido admite máximo 10 unidades.'); return }
    setError(''); setCart({ ...cart, [product.id]: next })
  }
  const submitOrder = async event => {
    event.preventDefault(); setSending(true); setError('')
    try {
      const order = await api('/orders/', { method: 'POST', body: JSON.stringify({ pickup_at: new Date(pickup).toISOString(), note, products: selected.map(p => ({ product_id: p.id, quantity: cart[p.id] })) }) })
      setConfirmed(order); setCart({}); setShowCart(false); await load(); flash(`Pedido #${order.id} confirmado`)
    } catch (err) { setError(err.message) } finally { setSending(false) }
  }
  return <>
    <section className="welcome-banner"><div><span className="eyebrow light">HECHO PARA TI</span><h1>Una pausa que<br/>vale la pena.</h1><p>Elige tus favoritos. Nosotros nos encargamos del resto.</p></div><div className="banner-cup"><div className="cup-steam">∿</div><Coffee size={68} strokeWidth={1.1}/><span>FIORES</span></div><span className="banner-leaf leaf-a">✳</span><span className="banner-leaf leaf-b">✳</span></section>
    {confirmed && <div className="success-card"><div className="success-icon"><CircleCheck size={23}/></div><div><strong>Pedido #{confirmed.id} listo para prepararse</strong><p>Retiro {new Date(confirmed.pickup_at).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })} · Total {money(confirmed.total)}</p></div><button className="icon-button" onClick={() => setConfirmed(null)}><X size={17}/></button></div>}
    <div className="section-heading"><div><span className="eyebrow">NUESTRA CARTA</span><h2>Algo rico te espera.</h2></div><button className="cart-trigger" onClick={() => setShowCart(!showCart)}><ShoppingBag size={17}/> Tu pedido <span className="cart-count">{totalUnits}</span></button></div>
    <div className="catalog-tools"><div className="search-wrap"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Busca un café, algo dulce..."/><kbd>⌘ K</kbd></div><select value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas las categorías</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
    {error && <div className="inline-error">{error}</div>}
    {loading ? <div className="loading"><LoaderCircle className="spin"/> Cargando la carta...</div> : <div className="product-grid">{filtered.map((product, index) => <article className={`product-card ${(!product.stock || !product.available) ? 'sold-out' : ''}`} key={product.id} style={{'--delay': `${index * 45}ms`}}><div className={`product-visual visual-${product.category % 4}`}><span className="product-category">{product.category_name}</span><span className="product-art">{product.category_name === 'Cafetería' ? '☕' : product.category_name === 'Pastelería' ? '🥐' : product.category_name === 'Sandwiches' ? '🥪' : '🍋'}</span>{(!product.stock || !product.available) && <span className="sold-label">Agotado</span>}</div><div className="product-info"><div className="product-title"><h3>{product.name}</h3><span className="price">{money(product.price)}</span></div><p>{product.description || product.code}</p><div className="product-controls"><span className="stock-text">{product.available && product.stock ? `${product.stock} disponibles` : 'Vuelve pronto'}</span><div className="quantity-control"><button aria-label={`Quitar ${product.name}`} disabled={!cart[product.id]} onClick={() => changeQty(product, (cart[product.id] || 0) - 1)}><Minus size={14}/></button><span>{cart[product.id] || 0}</span><button aria-label={`Elegir ${product.name}`} disabled={!product.available || !product.stock || totalUnits >= 10 || cart[product.id] >= product.stock} onClick={() => changeQty(product, (cart[product.id] || 0) + 1)}><Plus size={14}/></button></div></div></div></article>)}</div>}
    {!loading && !filtered.length && <div className="empty-state">No encontramos productos con esos filtros.</div>}
    {showCart && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setShowCart(false) }}><aside className="cart-drawer"><div className="drawer-head"><div><span className="eyebrow">TU PEDIDO</span><h2>Para disfrutar.</h2></div><button className="icon-button" onClick={() => setShowCart(false)}><X/></button></div>{!selected.length ? <div className="empty-state">Tu pedido está vacío. Elige algo rico de la carta.</div> : <><div className="cart-lines">{selected.map(p => <div className="cart-line" key={p.id}><div><strong>{p.name}</strong><small>{money(p.price)} c/u</small></div><div className="quantity-control"><button onClick={() => changeQty(p, cart[p.id] - 1)}><Minus size={14}/></button><span>{cart[p.id]}</span><button onClick={() => changeQty(p, cart[p.id] + 1)}><Plus size={14}/></button></div><strong>{money(p.price * cart[p.id])}</strong></div>)}</div><form className="order-form" onSubmit={submitOrder}><label>Hora de retiro<input type="datetime-local" value={pickup} onChange={e => setPickup(e.target.value)} required/></label><label>Observación <span className="muted">(opcional)</span><textarea rows="2" maxLength="300" value={note} onChange={e => setNote(e.target.value)} placeholder="¿Algo que debamos saber?"/></label><div className="total-line"><span>Total</span><strong>{money(total)}</strong></div>{error && <div className="form-error">{error}</div>}<button className="primary full" disabled={sending}>{sending ? 'Confirmando...' : <>Confirmar pedido <ChevronRight size={17}/></>}</button><p className="form-hint">Retiro hoy entre 08:00 y 18:00 · mínimo 20 min de anticipación</p></form></>}</aside></div>}
  </>
}
export default Catalog
