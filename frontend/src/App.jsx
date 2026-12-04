import { useEffect, useState } from 'react'
import { Coffee, LogOut } from './Icons.jsx'
import Login from './Login.jsx'
import Catalog from './Catalog.jsx'
import History from './History.jsx'
import Manage from './Manage.jsx'
import StaffOrders from './StaffOrders.jsx'
import { api, clearTokens, hasSession, login } from './api'


export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('catalog')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const expire = () => setUser(null)
    window.addEventListener('session-expired', expire)
    if (hasSession()) api('/me/').then(setUser).catch(() => { clearTokens(); setUser(null) })
    return () => window.removeEventListener('session-expired', expire)
  }, [])
  const flash = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3200) }
  const signIn = async (username, password) => {
    setError(''); setBusy(true)
    try { setUser(await login(username, password)) } catch (err) { setError(err.message || 'Credenciales incorrectas.') }
    finally { setBusy(false) }
  }
  const signOut = () => { clearTokens(); setUser(null); setPage('catalog') }

  if (!user) return <Login onLogin={signIn} error={error} busy={busy} />
  const staff = user.role === 'encargado'
  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#catalog" onClick={() => setPage('catalog')}><span className="brand-icon"><Icon name="Coffee" size={20}/></span><span>Fiores<span className="brand-sub">CAFETERÍA DE BARRIO</span></span></a>
      <nav className="nav-links">
        {!staff && <><button className={page === 'catalog' ? 'nav active' : 'nav'} onClick={() => setPage('catalog')}>Carta</button><button className={page === 'history' ? 'nav active' : 'nav'} onClick={() => setPage('history')}>Mis pedidos</button></>}
        {staff && <><button className={page === 'manage' ? 'nav active' : 'nav'} onClick={() => setPage('manage')}>Productos</button><button className={page === 'orders' ? 'nav active' : 'nav'} onClick={() => setPage('orders')}>Pedidos del día</button></>}
      </nav>
      <div className="account"><span className="avatar">{user.username.slice(0,1).toUpperCase()}</span><span className="account-name"><strong>{user.username}</strong><small>{staff ? 'Encargado' : 'Cliente'}</small></span><button className="icon-button" title="Cerrar sesión" onClick={signOut}><Icon name="LogOut" size={18}/></button></div>
    </header>
    <main className="main-content">
      {page === 'catalog' && !staff && <Catalog flash={flash} />}
      {page === 'history' && !staff && <History flash={flash} />}
      {page === 'manage' && staff && <Manage flash={flash} />}
      {page === 'orders' && staff && <StaffOrders flash={flash} />}
    </main>
    <footer>Preparado con cariño en Fiores <span>·</span> Retiro en tienda</footer>
    {notice && <div className="toast"><Icon name="CircleCheck" size={18}/>{notice}</div>}
  </div>
}
