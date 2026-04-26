import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const data = await apiRequest(`/auth/reset-password/${token}`, {
        method: 'POST',
        body: JSON.stringify({ password })
      });
      setMessage(data.message || 'Password updated successfully.');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Secure reset</p>
        <h1>Set a new password</h1>
        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
        <label>
          <span>New password</span>
          <input type="password" minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button className="btn primary full" disabled={loading}>{loading ? 'Updating...' : 'Update password'}</button>
        <div className="auth-links"><Link to="/login">Login</Link></div>
      </form>
    </main>
  );
}
