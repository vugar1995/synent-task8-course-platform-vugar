import express from 'express';
import { Course } from '../models/Course.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const courseRouter = express.Router();

courseRouter.get('/', asyncHandler(async (req, res) => {
  const { q = '', level = '', category = '' } = req.query;
  const filter = {};
  if (q) filter.$or = [
    { title: { $regex: q, $options: 'i' } },
    { description: { $regex: q, $options: 'i' } }
  ];
  if (level) filter.level = level;
  if (category) filter.category = category;

  const courses = await Course.find(filter).sort({ createdAt: -1 });
  res.json({ courses });
}));

courseRouter.get('/:slug', asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug });
  if (!course) return res.status(404).json({ message: 'Course not found.' });
  res.json({ course });
}));
