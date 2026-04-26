import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setMessage(data.message || 'Reset instructions sent. In demo mode, check the backend console.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Account recovery</p>
        <h1>Forgot password</h1>
        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
        <label>
          <span>Email</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <button className="btn primary full" disabled={loading}>{loading ? 'Sending...' : 'Send reset link'}</button>
        <div className="auth-links"><Link to="/login">Back to login</Link></div>
      </form>
    </main>
  );
}
