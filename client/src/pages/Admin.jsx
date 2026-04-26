import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const defaultCourse = {
  title: 'RHCSA Linux Fundamentals',
  slug: 'rhcsa-linux-fundamentals',
  description: 'Hands-on Linux administration course covering users, filesystems, services, and exam-style tasks.',
  price: 1499,
  level: 'Beginner',
  category: 'Linux Administration',
  duration: '4 weeks',
  modules: [
    {
      title: 'Linux administration basics',
      lessons: [
        {
          title: 'Working with users and groups',
          duration: '14 min',
          type: 'video',
          videoUrl: 'https://www.youtube.com/embed/ROjZy1WbCIA',
          content: 'Create users, groups, passwords, and permissions using common Linux commands.'
        }
      ]
    }
  ]
};

function cleanCourseForEdit(course) {
  return {
    title: course.title,
    slug: course.slug,
    description: course.description,
    price: course.price,
    level: course.level,
    category: course.category,
    duration: course.duration,
    modules: course.modules.map((module) => ({
      title: module.title,
      lessons: module.lessons.map((lesson) => ({
        title: lesson.title,
        type: lesson.type,
        videoUrl: lesson.videoUrl,
        content: lesson.content,
        duration: lesson.duration
      }))
    }))
  };
}

export default function Admin() {
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseJson, setCourseJson] = useState(JSON.stringify(defaultCourse, null, 2));
  const [editingId, setEditingId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const adminStats = useMemo(() => [
    { label: 'Courses', value: summary?.courses ?? courses.length },
    { label: 'Users', value: summary?.users ?? users.length },
    { label: 'Enrollments', value: summary?.enrollments ?? enrollments.length },
    { label: 'Payments', value: summary?.payments ?? 0 }
  ], [summary, courses.length, users.length, enrollments.length]);

  async function loadAdminData() {
    setLoading(true);
    setError('');
    try {
      const [summaryData, userData, enrollmentData, courseData] = await Promise.all([
        apiRequest('/admin/summary'),
        apiRequest('/admin/users'),
        apiRequest('/admin/enrollments'),
        apiRequest('/courses')
      ]);
      setSummary(summaryData.summary || summaryData);
      setUsers(userData.users || []);
      setEnrollments(enrollmentData.enrollments || []);
      setCourses(courseData.courses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAdminData(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const coursePayload = JSON.parse(courseJson);
      const path = editingId ? `/admin/courses/${editingId}` : '/admin/courses';
      const method = editingId ? 'PUT' : 'POST';
      const data = await apiRequest(path, {
        method,
        body: JSON.stringify(coursePayload)
      });
      setMessage(data.message || (editingId ? 'Course updated.' : 'Course created.'));
      setEditingId('');
      setCourseJson(JSON.stringify(defaultCourse, null, 2));
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(courseId) {
    const confirmed = window.confirm('Delete this course from the platform?');
    if (!confirmed) return;
    setMessage('');
    setError('');
    try {
      const data = await apiRequest(`/admin/courses/${courseId}`, { method: 'DELETE' });
      setMessage(data.message || 'Course deleted.');
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditing(course) {
    setEditingId(course._id);
    setCourseJson(JSON.stringify(cleanCourseForEdit(course), null, 2));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="page container">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Admin panel</p>
          <h1>Manage courses, users, and enrollments</h1>
        </div>
        <button className="btn secondary" onClick={loadAdminData}>Refresh data</button>
      </section>

      {message && <p className="notice success">{message}</p>}
      {error && <p className="notice error">{error}</p>}
      {loading && <p className="notice">Loading admin data...</p>}

      <section className="stats-grid">
        {adminStats.map((item) => (
          <article key={item.label}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </article>
        ))}
      </section>

      <section className="admin-grid">
        <form className="panel admin-card" onSubmit={handleSubmit}>
          <p className="eyebrow">{editingId ? 'Edit course' : 'Add course'}</p>
          <h2>Course JSON editor</h2>
          <p className="hint">Use this editor to add modules and lessons quickly. The backend validates the final course schema.</p>
          <textarea value={courseJson} onChange={(event) => setCourseJson(event.target.value)} rows="22" spellCheck="false" />
          <div className="admin-actions">
            <button className="btn primary">{editingId ? 'Save changes' : 'Create course'}</button>
            {editingId && <button className="btn secondary" type="button" onClick={() => { setEditingId(''); setCourseJson(JSON.stringify(defaultCourse, null, 2)); }}>Cancel edit</button>}
          </div>
        </form>

        <div className="panel admin-card">
          <p className="eyebrow">Course list</p>
          <h2>Existing courses</h2>
          <div className="course-admin-list">
            {courses.map((course) => (
              <article key={course._id}>
                <div>
                  <strong>{course.title}</strong>
                  <small>{course.level} / ₹{course.price} / {course.modules?.length || 0} modules</small>
                </div>
                <div>
                  <button className="btn small secondary" type="button" onClick={() => startEditing(course)}>Edit</button>
                  <button className="btn small danger" type="button" onClick={() => handleDelete(course._id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="admin-grid">
        <div className="panel admin-card">
          <p className="eyebrow">Users</p>
          <h2>Registered users</h2>
          <div className="admin-list">
            {users.map((user) => (
              <article key={user._id}>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
                <small>{user.role} / {user.isVerified ? 'verified' : 'unverified'}</small>
              </article>
            ))}
          </div>
        </div>

        <div className="panel admin-card">
          <p className="eyebrow">Enrollments</p>
          <h2>Student enrollments</h2>
          <div className="admin-list">
            {enrollments.map((item) => (
              <article key={item._id}>
                <strong>{item.course?.title}</strong>
                <span>{item.user?.name} - {item.user?.email}</span>
                <small>{item.progress}% progress</small>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
