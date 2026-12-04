import { useEffect, useState } from 'react'
import { ChevronRight, LoaderCircle, PackageCheck, Pencil, Trash2 } from './Icons.jsx'
import { api, apiAll } from './api'
import { money } from './common.jsx'
function Manage({ flash }) {
  const empty = { code: '', name: '', description: '', category: '', price: '', stock: '', available: true }
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const load = () => Promise.all([apiAll('/products/'), apiAll('/categories/')]).then(([p,c]) => { setProducts(p); setCategories(c) }).catch(err => setError(err.message)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])
  const reset = () => { setForm({ ...empty, category: categories[0]?.id || '' }); setEditing(null) }
  const beginEdit = p => { setEditing(p.id); setForm({ code: p.code, name: p.name, description: p.description, category: p.category, price: p.price, stock: p.stock, available: p.available }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const save = async e => {
    e.preventDefault(); setError('')
    setSaving(true)
    try { await api(editing ? `/products/${editing}/` : '/products/', { method: editing ? 'PATCH' : 'POST', body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock), category: Number(form.category) }) }); flash(editing ? 'Producto actualizado' : 'Producto creado'); reset(); await load() } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  const remove = async p => {
    if (!window.confirm(`Eliminar ${p.name}?`)) return
    setDeleting(p.id); setError('')
    try { await api(`/products/${p.id}/`, { method: 'DELETE' }); flash('Producto eliminado'); await load() }
    catch (err) { setError(err.message) }
    finally { setDeleting(null) }
  }
  return <><div className="section-heading page-title"><div><span className="eyebrow">ADMINISTRACIÓN</span><h2>Productos de la carta.</h2><p className="muted">Gestiona precios, disponibilidad y existencias.</p></div><span className="count-pill">{products.length} productos</span></div><div className="manage-layout"><form className="manage-form" onSubmit={save}><div className="form-heading"><div className="form-icon"><PackageCheck size={19}/></div><div><h3>{editing ? 'Editar producto' : 'Nuevo producto'}</h3><p>Los errores de cada campo aparecen aquí.</p></div></div>{error && <div className="form-error">{error}</div>}<label>Código CAF<input pattern="CAF-[0-9]{3}" maxLength="7" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CAF-023" required/><small>Formato CAF-000</small></label><label>Nombre<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required maxLength="120"/></label><label>Descripción<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} maxLength="300" rows="2"/></label><label>Categoría<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required><option value="">Selecciona una categoría</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><div className="form-two"><label>Precio (CLP)<input type="number" min="100" max="20000" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required/></label><label>Stock<input type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required/></label></div><label className="check-label"><input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })}/> Disponible para venta</label><div className="form-actions"><button type="submit" className="primary" disabled={saving}>{saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'} <ChevronRight size={16}/></button>{editing && <button type="button" className="secondary" onClick={reset}>Cancelar</button>}</div></form><div className="manage-table-wrap"><div className="table-heading"><div><h3>Catálogo actual</h3><p>{products.filter(p => p.stock > 0 && p.available).length} disponibles</p></div><button className="secondary compact" onClick={load}>Actualizar</button></div>{loading ? <div className="loading"><LoaderCircle className="spin"/></div> : <div className="product-table"><div className="table-row table-header"><span>PRODUCTO</span><span>PRECIO</span><span>STOCK</span><span>ESTADO</span><span/></div>{products.map(p => <div className="table-row" key={p.id}><span className="table-product"><strong>{p.name}</strong><small>{p.code} · {p.category_name}</small></span><span>{money(p.price)}</span><span>{p.stock}</span><span><i className={`availability-dot ${p.available && p.stock ? 'is-on' : ''}`}/>{p.available && p.stock ? 'Disponible' : 'Agotado'}</span><span className="row-actions"><button title="Editar" onClick={() => beginEdit(p)}><Pencil size={15}/></button><button title="Eliminar" disabled={deleting === p.id} onClick={() => remove(p)}>{deleting === p.id ? <LoaderCircle size={15} className="spin"/> : <Trash2 size={15}/>}</button></span></div>)}</div>}</div></div></>
}
export default Manage
