import express from 'express';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { Enrollment } from '../models/Enrollment.js';
import { Payment } from '../models/Payment.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const adminRouter = express.Router();
adminRouter.use(requireAuth, requireAdmin);

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

adminRouter.get('/summary', asyncHandler(async (req, res) => {
  const [courses, users, enrollments, payments] = await Promise.all([
    Course.countDocuments(),
    User.countDocuments(),
    Enrollment.countDocuments(),
    Payment.countDocuments()
  ]);
  res.json({ courses, users, enrollments, payments });
}));

adminRouter.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
  res.json({ users });
}));

adminRouter.get('/enrollments', asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find().populate('user', 'name email').populate('course', 'title').sort({ createdAt: -1 });
  res.json({ enrollments });
}));

adminRouter.post('/courses', asyncHandler(async (req, res) => {
  const courseData = req.body;
  const slug = courseData.slug || slugify(courseData.title);
  const course = await Course.create({ ...courseData, slug });
  res.status(201).json({ course });
}));

adminRouter.put('/courses/:id', asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.title && !updates.slug) updates.slug = slugify(updates.title);
  const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!course) return res.status(404).json({ message: 'Course not found.' });
  res.json({ course });
}));

adminRouter.delete('/courses/:id', asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found.' });
  await Enrollment.deleteMany({ course: req.params.id });
  res.json({ message: 'Course deleted.' });
}));
