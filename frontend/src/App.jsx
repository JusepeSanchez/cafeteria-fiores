import { useEffect, useState } from 'react'
import { Icon } from './Icons.jsx'
import Login from './Login.jsx'
import Catalog from './Catalog.jsx'
import History from './History.jsx'
import Manage from './Manage.jsx'
import StaffOrders from './StaffOrders.jsx'
import { api, clearTokens, hasSession, login } from './api'


export default function App() {
  const [user, setUser] = useState(null)
  const readRoute = () => window.location.hash.replace(/^#\//, '')
  const [page, setPage] = useState(readRoute() || 'catalog')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const navigate = next => {
    setPage(next)
    if (readRoute() !== next) window.location.hash = `/${next}`
  }
  const homeFor = currentUser => currentUser.role === 'encargado' ? 'manage' : 'catalog'
  useEffect(() => {
    const expire = () => setUser(null)
    const onRoute = () => setPage(readRoute() || 'catalog')
    window.addEventListener('session-expired', expire)
    window.addEventListener('hashchange', onRoute)
    if (hasSession()) api('/me/').then(currentUser => { setUser(currentUser); if (!readRoute()) navigate(homeFor(currentUser)) }).catch(() => { clearTokens(); setUser(null) })
    return () => { window.removeEventListener('session-expired', expire); window.removeEventListener('hashchange', onRoute) }
  }, [])
  const flash = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3200) }
  const signIn = async (username, password) => {
    setError(''); setBusy(true)
    try { const currentUser = await login(username, password); setUser(currentUser); if (!readRoute()) navigate(homeFor(currentUser)) } catch (err) { setError(err.message || 'Credenciales incorrectas.') }
    finally { setBusy(false) }
  }
  const signOut = () => { clearTokens(); setUser(null); setPage('catalog'); window.location.hash = '' }

  if (!user) return <Login onLogin={signIn} error={error} busy={busy} />
  const staff = user.role === 'encargado'
  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#/catalog" onClick={event => { event.preventDefault(); navigate(homeFor(user)) }}><span className="brand-icon"><Icon name="Coffee" size={20}/></span><span>Fiores<span className="brand-sub">CAFETERÍA DE BARRIO</span></span></a>
      <nav className="nav-links">
        {!staff && <><a href="#/catalog" className={page === 'catalog' ? 'nav active' : 'nav'} onClick={event => { event.preventDefault(); navigate('catalog') }}>Carta</a><a href="#/history" className={page === 'history' ? 'nav active' : 'nav'} onClick={event => { event.preventDefault(); navigate('history') }}>Mis pedidos</a></>}
        {staff && <><a href="#/manage" className={page === 'manage' ? 'nav active' : 'nav'} onClick={event => { event.preventDefault(); navigate('manage') }}>Productos</a><a href="#/orders" className={page === 'orders' ? 'nav active' : 'nav'} onClick={event => { event.preventDefault(); navigate('orders') }}>Pedidos del día</a></>}
      </nav>
      <div className="account"><span className="avatar">{user.username.slice(0,1).toUpperCase()}</span><span className="account-name"><strong>{user.username}</strong><small>{staff ? 'Encargado' : 'Cliente'}</small></span><button className="icon-button" title="Cerrar sesión" onClick={signOut}><Icon name="LogOut" size={18}/></button></div>
    </header>
    <main className="main-content">
      {(!staff && ['manage', 'orders'].includes(page) || staff && ['catalog', 'history'].includes(page) || !['catalog', 'history', 'manage', 'orders'].includes(page))
        ? <AccessDenied goHome={() => navigate(homeFor(user))}/>
        : page === 'catalog' && !staff ? <Catalog flash={flash} />
        : page === 'history' && !staff ? <History flash={flash} />
        : page === 'manage' && staff ? <Manage flash={flash} />
        : page === 'orders' && staff ? <StaffOrders flash={flash} /> : null}
    </main>
    <footer>Preparado con cariño en Fiores <span>·</span> Retiro en tienda</footer>
    {notice && <div className="toast"><Icon name="CircleCheck" size={18}/>{notice}</div>}
  </div>
}

function AccessDenied({ goHome }) {
  return <div className="empty-state large-empty"><strong>Acceso denegado.</strong><span>Tu rol no tiene permiso para abrir esta sección.</span><button className="primary" onClick={goHome}>Volver a mi inicio</button></div>
}
