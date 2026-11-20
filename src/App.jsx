import { useState } from 'react'
import './App.css'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v2'

async function apiRequest(path, token, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) },
  })
  const text = await response.text()
  let data = null
  if (text) {
    try { data = JSON.parse(text) } catch { data = { message: text } }
  }
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  return data
}

function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString()
}

function statusName(status) {
  return status ? status.replace(/_/g, ' ') : 'Unknown'
}

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Email and password are required.')
      return
    }
    setLoading(true)
    try {
      const data = await apiRequest('/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      onLogin(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-mark">FT</div>
        <p className="eyebrow light">Fleet management</p>
        <h1>FleetTrack<span>PRO</span></h1>
        <p className="brand-copy">Manage vehicles, drivers and trips from one clear workspace.</p>
      </section>
      <section className="login-card-wrap">
        <form className="login-card" onSubmit={submit}>
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your account</h2>
          {error && <div className="alert error">{error}</div>}
          <label>Email address
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)}
              placeholder="name@company.com" autoComplete="username" disabled={loading} required />
          </label>
          <label>Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password" autoComplete="current-password" disabled={loading} required />
          </label>
          <button className="primary full" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}

function Sidebar({ role, section, setSection, onLogout }) {
  const links = role === 'admin'
    ? [['overview', 'Overview'], ['users', 'Drivers'], ['trucks', 'Trucks']]
    : [['overview', 'Dashboard'], ['trips', 'My trips']]
  return (
    <aside className="sidebar">
      <div className="sidebar-brand"><div className="brand-mark small">FT</div><strong>FleetTrack<span>PRO</span></strong></div>
      <nav>
        {links.map(([key, label]) => (
          <button key={key} type="button" className={section === key ? 'nav-item active' : 'nav-item'}
            onClick={() => setSection(key)}>{label}</button>
        ))}
      </nav>
      <button className="logout" type="button" onClick={onLogout}>Logout</button>
    </aside>
  )
}

function Header({ role, title }) {
  return (
    <header className="topbar">
      <div><p className="eyebrow">{role === 'admin' ? 'Administrator' : 'Driver'}</p><h1>{title}</h1></div>
      <div className="account-chip"><div className="avatar">{role === 'admin' ? 'A' : 'D'}</div>
        <div><strong>{role === 'admin' ? 'Fleet Admin' : 'Driver account'}</strong><span>{role}</span></div>
      </div>
    </header>
  )
}

function Alert({ message, type = 'error', onClose }) {
  if (!message) return null
  return <div className={`alert ${type} page-alert`}><span>{message}</span>
    <button type="button" onClick={onClose} aria-label="Dismiss">×</button></div>
}

function StatCard({ label, value, detail }) {
  return <article className="stat-card"><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>
}

function AdminOverview({ users, trucks, trips, openUsers, openTrucks }) {
  const available = trucks.filter((truck) => truck.status === 'available').length
  const active = users.filter((user) => user.status === 'active').length
  const inProgress = trips.filter((trip) => trip.status === 'in_progress').length
  return (
    <div className="content-stack">
      <section className="stat-grid">
        <StatCard label="Drivers" value={users.length} detail={`${active} active`} />
        <StatCard label="Trucks" value={trucks.length} detail={`${available} available`} />
        <StatCard label="Trips" value={trips.length} detail={`${inProgress} in progress`} />
      </section>
      <section className="panel">
        <div className="panel-heading"><div><p className="eyebrow">Recent fleet activity</p><h2>Latest trips</h2></div></div>
        {trips.length === 0 ? <div className="empty-state">No trips have been recorded.</div> :
          <div className="table-wrap"><table><thead><tr><th>Route</th><th>Driver</th><th>Truck</th><th>Status</th><th>Start</th></tr></thead>
            <tbody>{trips.slice(0, 6).map((trip) => <tr key={trip._id}>
              <td>{trip.departure} → {trip.destination}</td><td>{trip.driver?.name || '-'}</td>
              <td>{trip.truck?.plateNumber || '-'}</td>
              <td><span className={`status ${trip.status}`}>{statusName(trip.status)}</span></td>
              <td>{formatDate(trip.plannedStart)}</td>
            </tr>)}</tbody></table></div>}
      </section>
      <section className="quick-grid">
        <button type="button" className="quick-card" onClick={openUsers}><strong>Manage drivers</strong><span>View, create and control accounts</span></button>
        <button type="button" className="quick-card" onClick={openTrucks}><strong>Manage trucks</strong><span>View, add, edit or archive vehicles</span></button>
      </section>
    </div>
  )
}

function UserManagement({ users, token, refreshUsers, onError, setMessage }) {
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const filtered = users.filter((user) => `${user.name || ''} ${user.email || ''} ${user.status || ''}`.toLowerCase().includes(filter.toLowerCase()))

  async function createDriver(event) {
    event.preventDefault()
    setLoading(true)
    try {
      await apiRequest('/drivers', token, { method: 'POST', body: JSON.stringify(form) })
      setForm({ name: '', email: '', password: '' })
      setShowCreate(false)
      setMessage('Driver created successfully.')
      await refreshUsers()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }

  async function changeStatus(user) {
    const suspend = user.status !== 'suspended'
    if (suspend && !window.confirm(`Suspend ${user.name}?`)) return
    setLoading(true)
    try {
      await apiRequest(`/drivers/${user._id}/${suspend ? 'suspend' : 'reactivate'}`, token, { method: 'PATCH' })
      setMessage(suspend ? 'Driver suspended successfully.' : 'Driver reactivated successfully.')
      await refreshUsers()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }

  return (
    <div className="content-stack">
      <section className="panel">
        <div className="panel-heading"><div><p className="eyebrow">Account management</p><h2>Drivers</h2></div>
          <button className="primary" type="button" onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Cancel' : 'Add driver'}</button></div>
        {showCreate && <form className="inline-form" onSubmit={createDriver}>
          <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength="2" /></label>
          <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength="6" /></label>
          <button className="primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create driver'}</button>
        </form>}
        <div className="toolbar"><input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search name, email or status" /></div>
        {filtered.length === 0 ? <div className="empty-state">No drivers match this filter.</div> :
          <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map((user) => <tr key={user._id}><td><strong>{user.name}</strong></td><td>{user.email}</td><td>{user.role}</td>
              <td><span className={`status ${user.status}`}>{statusName(user.status)}</span></td><td><div className="action-row">
                <button className="secondary small" type="button" onClick={() => setSelected(user)}>View</button>
                <button className={user.status === 'suspended' ? 'success small' : 'danger small'} type="button" disabled={loading} onClick={() => changeStatus(user)}>
                  {user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                </button>
              </div></td></tr>)}</tbody></table></div>}
      </section>
      {selected && <section className="detail-panel"><div className="panel-heading"><h2>Driver details</h2>
        <button className="icon-button" type="button" onClick={() => setSelected(null)}>×</button></div>
        <dl className="detail-grid"><div><dt>Name</dt><dd>{selected.name}</dd></div><div><dt>Email</dt><dd>{selected.email}</dd></div>
          <div><dt>Role</dt><dd>{selected.role}</dd></div><div><dt>Status</dt><dd>{statusName(selected.status)}</dd></div>
          <div><dt>Account ID</dt><dd className="mono">{selected._id}</dd></div></dl></section>}
    </div>
  )
}

function TruckManagement({ trucks, token, refreshTrucks, onError, setMessage }) {
  const empty = { plateNumber: '', currentKm: 0, lastMaintenanceKm: 0, status: 'available' }
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const filtered = trucks.filter((truck) => `${truck.plateNumber || ''} ${truck.status || ''}`.toLowerCase().includes(filter.toLowerCase()))

  function changeForm(event) {
    setForm({ ...form, [event.target.name]: event.target.type === 'number' ? Number(event.target.value) : event.target.value })
  }

  async function createTruck(event) {
    event.preventDefault()
    setLoading(true)
    try {
      await apiRequest('/trucks', token, { method: 'POST', body: JSON.stringify(form) })
      setForm(empty); setShowCreate(false); setMessage('Truck added successfully.')
      await refreshTrucks()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }

  function startEdit(truck) {
    setEditing(truck)
    setShowCreate(false)
    setForm({ plateNumber: truck.plateNumber || '', currentKm: truck.currentKm ?? 0,
      lastMaintenanceKm: truck.lastMaintenanceKm ?? 0, status: truck.status || 'available' })
  }

  async function updateTruck(event) {
    event.preventDefault()
    setLoading(true)
    try {
      await apiRequest(`/trucks/${editing._id}`, token, { method: 'PUT', body: JSON.stringify(form) })
      setEditing(null); setMessage('Truck updated successfully.')
      await refreshTrucks()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }

  async function archiveTruck(truck) {
    if (!window.confirm(`Archive truck ${truck.plateNumber}?`)) return
    setLoading(true)
    try {
      await apiRequest(`/trucks/${truck._id}`, token, { method: 'DELETE' })
      setMessage('Truck archived successfully.')
      await refreshTrucks()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }

  return (
    <div className="content-stack"><section className="panel">
      <div className="panel-heading"><div><p className="eyebrow">Fleet inventory</p><h2>Trucks</h2></div>
        <button className="primary" type="button" onClick={() => { setEditing(null); setShowCreate(!showCreate) }}>{showCreate ? 'Cancel' : 'Add truck'}</button></div>
      {showCreate && <form className="inline-form truck-form" onSubmit={createTruck}>
        <label>Plate number<input name="plateNumber" value={form.plateNumber} onChange={changeForm} required /></label>
        <label>Current km<input name="currentKm" type="number" min="0" value={form.currentKm} onChange={changeForm} /></label>
        <label>Maintenance km<input name="lastMaintenanceKm" type="number" min="0" value={form.lastMaintenanceKm} onChange={changeForm} /></label>
        <label>Status<select name="status" value={form.status} onChange={changeForm}><option value="available">Available</option><option value="maintenance">Maintenance</option></select></label>
        <button className="primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create truck'}</button>
      </form>}
      {editing && <form className="edit-form" onSubmit={updateTruck}><h3>Edit {editing.plateNumber}</h3><div className="inline-form truck-form">
        <label>Plate number<input name="plateNumber" value={form.plateNumber} onChange={changeForm} required /></label>
        <label>Current km<input name="currentKm" type="number" min="0" value={form.currentKm} onChange={changeForm} /></label>
        <label>Maintenance km<input name="lastMaintenanceKm" type="number" min="0" value={form.lastMaintenanceKm} onChange={changeForm} /></label>
        <label>Status<select name="status" value={form.status} onChange={changeForm}><option value="available">Available</option><option value="maintenance">Maintenance</option><option value="archived">Archived</option></select></label>
        <button className="primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
        <button className="secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
      </div></form>}
      <div className="toolbar"><input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search plate or status" /></div>
      {filtered.length === 0 ? <div className="empty-state">No trucks match this filter.</div> :
        <div className="table-wrap"><table><thead><tr><th>Plate number</th><th>Status</th><th>Current km</th><th>Maintenance km</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map((truck) => <tr key={truck._id}><td><strong>{truck.plateNumber}</strong></td>
            <td><span className={`status ${truck.status}`}>{statusName(truck.status)}</span></td><td>{truck.currentKm ?? 0}</td><td>{truck.lastMaintenanceKm ?? 0}</td>
            <td><div className="action-row"><button className="secondary small" type="button" onClick={() => setSelected(truck)}>View</button>
              <button className="secondary small" type="button" onClick={() => startEdit(truck)}>Edit</button>
              {truck.status !== 'archived' && <button className="danger small" type="button" onClick={() => archiveTruck(truck)} disabled={loading}>Archive</button>}</div></td></tr>)}</tbody></table></div>}
    </section>
    {selected && <section className="detail-panel"><div className="panel-heading"><h2>Truck details</h2>
      <button className="icon-button" type="button" onClick={() => setSelected(null)}>×</button></div>
      <dl className="detail-grid"><div><dt>Plate number</dt><dd>{selected.plateNumber}</dd></div><div><dt>Status</dt><dd>{statusName(selected.status)}</dd></div>
        <div><dt>Current km</dt><dd>{selected.currentKm ?? 0}</dd></div><div><dt>Maintenance km</dt><dd>{selected.lastMaintenanceKm ?? 0}</dd></div>
        <div><dt>Truck ID</dt><dd className="mono">{selected._id}</dd></div></dl></section>}
    </div>
  )
}

function DriverDashboard({ trips, refreshTrips, token, onError, setMessage }) {
  const [dataTrip, setDataTrip] = useState(null)
  const [form, setForm] = useState({ startKm: '', endKm: '', fuelLiters: '', remarks: '' })
  const [loading, setLoading] = useState(false)
  async function changeStatus(trip, status) {
    setLoading(true)
    try {
      await apiRequest(`/trips/${trip._id}/status`, token, { method: 'PATCH', body: JSON.stringify({ status }) })
      setMessage(status === 'in_progress' ? 'Trip started successfully.' : 'Trip completed successfully.')
      await refreshTrips()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }
  async function submitData(event) {
    event.preventDefault()
    setLoading(true)
    try {
      await apiRequest(`/trips/${dataTrip._id}/data`, token, { method: 'PATCH', body: JSON.stringify({
        startKm: Number(form.startKm), endKm: Number(form.endKm), fuelLiters: Number(form.fuelLiters), remarks: form.remarks,
      }) })
      setDataTrip(null); setForm({ startKm: '', endKm: '', fuelLiters: '', remarks: '' })
      setMessage('Trip mileage and fuel data saved successfully.')
      await refreshTrips()
    } catch (error) { onError(error) } finally { setLoading(false) }
  }
  const inProgress = trips.filter((trip) => trip.status === 'in_progress').length
  const completed = trips.filter((trip) => trip.status === 'completed').length
  return <div className="content-stack">
    <section className="stat-grid"><StatCard label="Assigned trips" value={trips.length} detail="All trips" />
      <StatCard label="In progress" value={inProgress} detail="Current trips" /><StatCard label="Completed" value={completed} detail="Finished trips" /></section>
    {dataTrip && <section className="panel"><div className="panel-heading"><div><p className="eyebrow">Trip data</p><h2>{dataTrip.departure} → {dataTrip.destination}</h2></div>
      <button className="icon-button" type="button" onClick={() => setDataTrip(null)}>×</button></div>
      <form className="inline-form" onSubmit={submitData}>
        <label>Start km<input type="number" min="0" value={form.startKm} onChange={(event) => setForm({ ...form, startKm: event.target.value })} required /></label>
        <label>End km<input type="number" min="0" value={form.endKm} onChange={(event) => setForm({ ...form, endKm: event.target.value })} required /></label>
        <label>Fuel liters<input type="number" min="0" step="0.1" value={form.fuelLiters} onChange={(event) => setForm({ ...form, fuelLiters: event.target.value })} required /></label>
        <label>Remarks<input value={form.remarks} onChange={(event) => setForm({ ...form, remarks: event.target.value })} /></label>
        <button className="primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save trip data'}</button>
      </form></section>}
    <section className="panel"><div className="panel-heading"><div><p className="eyebrow">Schedule</p><h2>My trips</h2></div></div>
      {trips.length === 0 ? <div className="empty-state">No trips are assigned to you.</div> :
        <div className="table-wrap"><table><thead><tr><th>Route</th><th>Merchandise</th><th>Truck</th><th>Start</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{trips.map((trip) => <tr key={trip._id}><td><strong>{trip.departure} → {trip.destination}</strong></td><td>{trip.merchandise}</td>
            <td>{trip.truck?.plateNumber || '-'}</td><td>{formatDate(trip.plannedStart)}</td>
            <td><span className={`status ${trip.status}`}>{statusName(trip.status)}</span></td><td><div className="action-row">
              {trip.status === 'todo' && <button className="primary small" type="button" disabled={loading} onClick={() => changeStatus(trip, 'in_progress')}>Start</button>}
              {trip.status === 'in_progress' && <>
                <button className="secondary small" type="button" disabled={loading} onClick={() => setDataTrip(trip)}>Enter data</button>
                <button className="success small" type="button" disabled={loading || trip.endKm === null} onClick={() => changeStatus(trip, 'completed')}>Complete</button>
              </>}
            </div></td></tr>)}</tbody></table></div>}
    </section>
  </div>
}

function App() {
  const [session, setSession] = useState(null)
  const [section, setSection] = useState('overview')
  const [users, setUsers] = useState([])
  const [trucks, setTrucks] = useState([])
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function handleError(requestError) {
    setMessage('')
    setError(requestError.message || 'An unexpected error occurred.')
    if (requestError.status === 401) setSession(null)
  }

  async function refreshUsers(token = session?.accessToken) {
    if (!token) return
    const data = await apiRequest('/drivers', token)
    setUsers(Array.isArray(data) ? data : [])
  }
  async function refreshTrucks(token = session?.accessToken) {
    if (!token) return
    const data = await apiRequest('/trucks', token)
    setTrucks(Array.isArray(data) ? data : [])
  }
  async function refreshTrips(token = session?.accessToken) {
    if (!token) return
    const data = await apiRequest('/trips/my', token)
    setTrips(Array.isArray(data) ? data : [])
  }

  async function loadAdmin(token) {
    setLoading(true); setError('')
    try {
      const [driverData, truckData, tripData] = await Promise.all([
        apiRequest('/drivers', token), apiRequest('/trucks', token), apiRequest('/trips', token),
      ])
      setUsers(Array.isArray(driverData) ? driverData : [])
      setTrucks(Array.isArray(truckData) ? truckData : [])
      setTrips(Array.isArray(tripData) ? tripData : [])
    } catch (requestError) { handleError(requestError) } finally { setLoading(false) }
  }

  async function handleLogin(data) {
    const payload = decodeToken(data.accessToken)
    if (!payload?.role || !['admin', 'driver'].includes(payload.role)) {
      setError('The backend returned an unknown user role.')
      return
    }
    const nextSession = { accessToken: data.accessToken, refreshToken: data.refreshToken, role: payload.role, userId: payload.id }
    setSession(nextSession); setSection('overview'); setError(''); setMessage('')
    if (payload.role === 'admin') await loadAdmin(data.accessToken)
    else {
      setLoading(true)
      try { await refreshTrips(data.accessToken) }
      catch (requestError) { handleError(requestError) }
      finally { setLoading(false) }
    }
  }

  async function navigate(nextSection) {
    setSection(nextSection); setError(''); setMessage('')
    if (!session) return
    setLoading(true)
    try {
      if (session.role === 'admin') {
        if (nextSection === 'users') await refreshUsers()
        else if (nextSection === 'trucks') await refreshTrucks()
        else await loadAdmin(session.accessToken)
      } else await refreshTrips()
    } catch (requestError) { handleError(requestError) } finally { setLoading(false) }
  }

  function logout() {
    setSession(null); setUsers([]); setTrucks([]); setTrips([])
    setSection('overview'); setError(''); setMessage('')
  }

  if (!session) return <LoginPage onLogin={handleLogin} />
  const title = session.role === 'admin'
    ? (section === 'users' ? 'Driver management' : section === 'trucks' ? 'Truck management' : 'Dashboard')
    : (section === 'trips' ? 'My trips' : 'Driver dashboard')

  return <div className="app-shell"><Sidebar role={session.role} section={section} setSection={navigate} onLogout={logout} />
    <main className="main-area"><Header role={session.role} title={title} />
      <div className="page-content"><Alert message={error} onClose={() => setError('')} />
        <Alert message={message} type="success" onClose={() => setMessage('')} />
        {loading ? <div className="loading-state"><span className="spinner"></span> Loading...</div> :
          <>
            {session.role === 'admin' && section === 'overview' &&
              <AdminOverview users={users} trucks={trucks} trips={trips} openUsers={() => navigate('users')} openTrucks={() => navigate('trucks')} />}
            {session.role === 'admin' && section === 'users' &&
              <UserManagement users={users} token={session.accessToken} refreshUsers={() => refreshUsers()} onError={handleError} setMessage={setMessage} />}
            {session.role === 'admin' && section === 'trucks' &&
              <TruckManagement trucks={trucks} token={session.accessToken} refreshTrucks={() => refreshTrucks()} onError={handleError} setMessage={setMessage} />}
            {session.role === 'driver' &&
              <DriverDashboard trips={trips} refreshTrips={() => refreshTrips()} token={session.accessToken} onError={handleError} setMessage={setMessage} />}
          </>}
      </div>
    </main></div>
}

export default App
