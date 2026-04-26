import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (level) params.set('level', level);

    setLoading(true);
    setError('');

    apiRequest(`/courses?${params.toString()}`, { signal: controller.signal })
      .then((data) => setCourses(data.courses || []))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [query, level]);

  return (
    <main className="page">
      <section className="hero container">
        <div>
          <p className="eyebrow">RHCSA-focused Linux learning</p>
          <h1>Enroll in practical Linux administration courses.</h1>
          <p>
            Learn Red Hat administration concepts with structured modules, videos, progress tracking,
            secure login, and an admin-managed course catalog.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href="#courses">Explore courses</a>
            <Link className="btn secondary" to="/register">Create account</Link>
          </div>
        </div>
        <aside className="hero-card" aria-label="Course platform highlights">
          <strong>Platform includes</strong>
          <ul>
            <li>JWT authentication</li>
            <li>Razorpay test checkout</li>
            <li>Module and lesson tracking</li>
            <li>Admin course management</li>
          </ul>
        </aside>
      </section>

      <section className="container panel" id="courses">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Course catalog</p>
            <h2>Available courses</h2>
          </div>
          <form className="filters" onSubmit={(event) => event.preventDefault()}>
            <label>
              <span>Search</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Linux, SELinux, storage" />
            </label>
            <label>
              <span>Level</span>
              <select value={level} onChange={(event) => setLevel(event.target.value)}>
                <option value="">All levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
          </form>
        </div>

        {loading && <p className="notice">Loading course data...</p>}
        {error && <p className="notice error">{error}</p>}
        {!loading && !error && courses.length === 0 && <p className="notice">No courses found. Try another keyword.</p>}

        <div className="course-grid">
          {courses.map((course) => (
            <article className="course-card" key={course._id}>
              <div className="course-icon">{course.level?.slice(0, 1) || 'L'}</div>
              <p className="eyebrow">{course.category}</p>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <div className="meta-row">
                <span>{course.level}</span>
                <span>{course.duration}</span>
                <span>₹{course.price}</span>
              </div>
              <Link className="btn primary" to={`/courses/${course.slug}`}>View details</Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
