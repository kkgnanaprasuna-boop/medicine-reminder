import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api';
import MedicineCard from './MedicineCard';
import { labelFor, localDate } from './reminder';

export default function Dashboard() {
  const [meds, setMeds] = useState([]);
  const [now, setNow] = useState(new Date());
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => api('/medicines').then(setMeds).catch((e) => setError(e.message)).finally(() => setLoading(false));

  useEffect(() => {
    load();
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  async function run(action) {
    try { await action(); await load(); } catch (e) { setError(e.message); }
  }
  const toggle = (m) => run(() => api(`/medicines/${m._id}`, 'PUT', { status: m.status === 'Taken' ? 'Pending' : 'Taken' }));
  const remove = (m) => window.confirm(`Delete ${m.medicineName}?`) && run(() => api(`/medicines/${m._id}`, 'DELETE'));
  const logout = () => { localStorage.clear(); navigate('/login'); };

  const today = localDate(now);
  const shown = showAll ? meds : meds.filter((m) => m.date.slice(0, 10) === today);
  const earlier = showAll ? [] : meds.filter((m) => m.date.slice(0, 10) < today && m.status === 'Pending');
  const list = (items) => (
    <ul>{items.map((m) => <MedicineCard key={m._id} med={m} label={labelFor(m, now)} onToggle={toggle} onDelete={remove} />)}</ul>
  );

  return (
    <main>
      <header><span>Hello, {localStorage.getItem('name')}</span><button className="plain" onClick={logout}>Log out</button></header>
      <h1>{showAll ? 'All medicines' : "Today's medicines"}</h1>
      <Link className="button" to="/add">Add medicine</Link>
      <button className="plain" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show today' : 'Show all'}</button>
      {error && <p className="error">{error}</p>}
      {loading ? <p>Loading…</p> : shown.length ? list(shown) : <p>No medicines here. Add one to get a reminder.</p>}
      {earlier.length > 0 && <><h2>Missed on earlier days</h2>{list(earlier)}</>}
    </main>
  );
}
