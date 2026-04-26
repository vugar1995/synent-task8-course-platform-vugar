import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../lib/api.js';

function getLessonCount(course) {
  return course?.modules?.reduce((total, module) => total + module.lessons.length, 0) || 0;
}

export default function CourseDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');

  const lessonCount = useMemo(() => getLessonCount(course), [course]);

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/courses/${slug}`)
      .then((data) => setCourse(data.course))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  async function verifyPayment(paymentId, payload = {}) {
    const data = await apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({ paymentId, ...payload })
    });
    navigate('/dashboard', { state: { message: data.message } });
  }

  async function handleEnroll() {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    setError('');
    try {
      const data = await apiRequest('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ courseId: course._id })
      });

      if (data.order?.mock || !window.Razorpay) {
        await verifyPayment(data.paymentId, {
          razorpay_order_id: data.order.id,
          razorpay_payment_id: 'mock_payment_success',
          razorpay_signature: 'mock_signature'
        });
        return;
      }

      const checkout = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'RHCSA CourseHub',
        description: course.title,
        order_id: data.order.id,
        handler: async (response) => verifyPayment(data.paymentId, response),
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: { color: '#0f766e' }
      });
      checkout.open();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) return <main className="page container"><p className="notice">Loading course...</p></main>;
  if (error && !course) return <main className="page container"><p className="notice error">{error}</p></main>;

  return (
    <main className="page container">
      <section className="course-detail panel">
        <div>
          <p className="eyebrow">{course.category} / {course.level}</p>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <div className="meta-row large">
            <span>{course.duration}</span>
            <span>{lessonCount} lessons</span>
            <span>₹{course.price}</span>
          </div>
          {error && <p className="notice error">{error}</p>}
          <button className="btn primary" onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? 'Processing...' : 'Enroll Now'}
          </button>
          {!user && <p className="hint">Login is required before enrollment.</p>}
        </div>
        <aside className="detail-card">
          <strong>What you will practice</strong>
          <ul>
            <li>Linux users, groups, permissions, and ACLs</li>
            <li>systemd services and log troubleshooting</li>
            <li>LVM, storage, SELinux, and firewall basics</li>
            <li>Exam-style administration workflows</li>
          </ul>
        </aside>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Curriculum</p>
            <h2>Modules and lessons</h2>
          </div>
          <Link className="btn secondary" to="/">Back to catalog</Link>
        </div>
        <div className="module-list">
          {course.modules.map((module) => (
            <article key={module._id}>
              <h3>{module.title}</h3>
              <ul>
                {module.lessons.map((lesson) => (
                  <li key={lesson._id}>
                    <span>{lesson.title}</span>
                    <small>{lesson.duration}</small>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
