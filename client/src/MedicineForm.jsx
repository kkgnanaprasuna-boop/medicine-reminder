import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from './api';
import { localDate } from './reminder';

export default function MedicineForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ medicineName: '', dosage: '', date: localDate(new Date()), time: '', notes: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) api(`/medicines/${id}`).then((m) => setForm({ ...m, date: m.date.slice(0, 10) })).catch((e) => setError(e.message));
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    if (!form.medicineName.trim() || !form.dosage.trim()) return setError('Enter the medicine name and dosage');
    try {
      await api(id ? `/medicines/${id}` : '/medicines', id ? 'PUT' : 'POST', form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  const field = (name, label, props) => (
    <label>{label}<input value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} /></label>
  );

  return (
    <main>
      <h1>{id ? 'Edit medicine' : 'Add medicine'}</h1>
      <form onSubmit={submit}>
        {field('medicineName', 'Medicine name', { required: true })}
        {field('dosage', 'Dosage', { required: true, placeholder: '1 tablet or 5 ml' })}
        {field('date', 'Date', { type: 'date', required: true })}
        {field('time', 'Time', { type: 'time', required: true })}
        {field('notes', 'Notes (optional)', { placeholder: 'after food' })}
        {error && <p className="error">{error}</p>}
        <button>Save medicine</button>
      </form>
      <p><Link to="/">Back to dashboard</Link></p>
    </main>
  );
}
