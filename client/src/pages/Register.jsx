import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      const data = await register(form.name, form.email, form.password);
      setMessage(data.message || 'Registration successful. Check the server console for the verification email in demo mode.');
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Start learning</p>
        <h1>Create a student account</h1>
        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
        <label>
          <span>Name</span>
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label>
          <span>Password</span>
          <input type="password" minLength="6" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        </label>
        <button className="btn primary full" disabled={submitting}>{submitting ? 'Creating...' : 'Register'}</button>
        <div className="auth-links"><Link to="/login">Already have an account?</Link></div>
      </form>
    </main>
  );
}
