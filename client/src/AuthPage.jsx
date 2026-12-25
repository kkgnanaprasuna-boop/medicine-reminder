import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api';

export default function AuthPage({ isRegister }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (isRegister && !form.name.trim()) return setError('Enter your name');
    if (form.password.length < 6) return setError('Password needs at least 6 characters');
    try {
      const data = await api(`/auth/${isRegister ? 'register' : 'login'}`, 'POST', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('name', data.name);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>{isRegister ? 'Create your account' : 'Log in'}</h1>
      <form onSubmit={submit}>
        {isRegister && <label>Name<input name="name" value={form.name} onChange={change} required /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} required /></label>
        {error && <p className="error">{error}</p>}
        <button>{isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <p><Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'I already have an account' : 'Create an account'}</Link></p>
    </main>
  );
}
