import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function VerifyEmail() {
  const { token } = useParams();
  const [message, setMessage] = useState('Verifying your email address...');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/auth/verify/${token}`)
      .then((data) => setMessage(data.message || 'Email verified successfully.'))
      .catch((err) => {
        setMessage('');
        setError(err.message);
      });
  }, [token]);

  return (
    <main className="auth-page container">
      <section className="auth-card">
        <p className="eyebrow">Email verification</p>
        <h1>Verify account</h1>
        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
        <Link className="btn primary full" to="/login">Go to login</Link>
      </section>
    </main>
  );
}
