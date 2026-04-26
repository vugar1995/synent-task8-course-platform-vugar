import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

function flattenLessons(enrollment) {
  if (!enrollment?.course?.modules) return [];
  const lessons = [];
  enrollment.course.modules.forEach((module, moduleIndex) => {
    module.lessons.forEach((lesson, lessonIndex) => {
      lessons.push({ ...lesson, moduleTitle: module.title, key: `${moduleIndex}-${lessonIndex}-${lesson._id}` });
    });
  });
  return lessons;
}

export default function Learning() {
  const { enrollmentId } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [activeKey, setActiveKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const lessons = useMemo(() => flattenLessons(enrollment), [enrollment]);
  const activeLesson = lessons.find((lesson) => lesson.key === activeKey) || lessons[0];

  useEffect(() => {
    apiRequest(`/enrollments/${enrollmentId}`)
      .then((data) => {
        setEnrollment(data.enrollment);
        const first = flattenLessons(data.enrollment)[0];
        setActiveKey(first?.key || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [enrollmentId]);

  async function markComplete() {
    if (!activeLesson) return;
    try {
      const data = await apiRequest(`/enrollments/${enrollmentId}/lessons/${activeLesson.key}/complete`, { method: 'POST' });
      setEnrollment(data.enrollment);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className="page container"><p className="notice">Loading lesson...</p></main>;
  if (error && !enrollment) return <main className="page container"><p className="notice error">{error}</p></main>;

  const completed = enrollment.completedLessons || [];
  const isCompleted = activeLesson && completed.includes(activeLesson.key);

  return (
    <main className="page container">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Learning system</p>
          <h1>{enrollment.course.title}</h1>
        </div>
        <Link className="btn secondary" to="/dashboard">Back to dashboard</Link>
      </section>

      {error && <p className="notice error">{error}</p>}
      <div className="learning-layout">
        <aside className="lesson-sidebar panel">
          <p className="eyebrow">{enrollment.progress}% complete</p>
          <div className="progress-bar"><span style={{ width: `${enrollment.progress}%` }} /></div>
          {lessons.map((lesson) => (
            <button
              className={`lesson-button ${lesson.key === activeLesson?.key ? 'active' : ''}`}
              key={lesson.key}
              onClick={() => setActiveKey(lesson.key)}
            >
              <span>{lesson.title}</span>
              <small>{completed.includes(lesson.key) ? 'Completed' : lesson.moduleTitle}</small>
            </button>
          ))}
        </aside>

        <section className="lesson-content panel">
          {activeLesson ? (
            <>
              <p className="eyebrow">{activeLesson.moduleTitle}</p>
              <h2>{activeLesson.title}</h2>
              <div className="video-box">
                {activeLesson.videoUrl ? (
                  <iframe src={activeLesson.videoUrl} title={activeLesson.title} allowFullScreen />
                ) : (
                  <p>No video URL added for this lesson.</p>
                )}
              </div>
              <p>{activeLesson.content}</p>
              <button className="btn primary" onClick={markComplete} disabled={isCompleted}>
                {isCompleted ? 'Lesson completed' : 'Mark lesson completed'}
              </button>
            </>
          ) : <p>No lessons found for this course.</p>}
        </section>
      </div>
    </main>
  );
}
