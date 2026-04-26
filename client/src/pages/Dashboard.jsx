import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function Dashboard() {
  const location = useLocation();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/enrollments/my-courses')
      .then((data) => setEnrollments(data.enrollments || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page container">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Student dashboard</p>
          <h1>My enrolled courses</h1>
        </div>
        <Link className="btn secondary" to="/">Find more courses</Link>
      </section>

      {location.state?.message && <p className="notice success">{location.state.message}</p>}
      {loading && <p className="notice">Loading your courses...</p>}
      {error && <p className="notice error">{error}</p>}
      {!loading && !error && enrollments.length === 0 && (
        <section className="panel empty-state">
          <h2>No courses yet</h2>
          <p>Choose a RHCSA course from the catalog and complete test checkout to start learning.</p>
          <Link className="btn primary" to="/">Browse courses</Link>
        </section>
      )}

      <div className="course-grid">
        {enrollments.map((enrollment) => (
          <article className="course-card" key={enrollment._id}>
            <p className="eyebrow">Progress: {enrollment.progress}%</p>
            <h3>{enrollment.course.title}</h3>
            <p>{enrollment.course.description}</p>
            <div className="progress-bar" aria-label={`Progress ${enrollment.progress}%`}>
              <span style={{ width: `${enrollment.progress}%` }} />
            </div>
            <Link className="btn primary" to={`/learn/${enrollment._id}`}>Continue learning</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
