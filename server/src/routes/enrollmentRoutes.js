import express from 'express';
import { Enrollment } from '../models/Enrollment.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const enrollmentRouter = express.Router();

enrollmentRouter.get('/my-courses', requireAuth, asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ user: req.user._id }).populate('course').sort({ createdAt: -1 });
  res.json({ enrollments });
}));

enrollmentRouter.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ _id: req.params.id, user: req.user._id }).populate('course');
  if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });
  res.json({ enrollment });
}));

enrollmentRouter.post('/:id/lessons/:lessonKey/complete', requireAuth, asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ _id: req.params.id, user: req.user._id }).populate('course');
  if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });

  const lessonKey = req.params.lessonKey;
  if (!enrollment.completedLessons.includes(lessonKey)) {
    enrollment.completedLessons.push(lessonKey);
  }

  const totalLessons = enrollment.course.modules.reduce((total, module) => total + module.lessons.length, 0) || 1;
  enrollment.progress = Math.round((enrollment.completedLessons.length / totalLessons) * 100);
  await enrollment.save();

  res.json({ message: 'Lesson marked as completed.', enrollment });
}));
