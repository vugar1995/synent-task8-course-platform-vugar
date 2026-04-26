import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['video', 'text'], default: 'video' },
  videoUrl: { type: String, default: '' },
  content: { type: String, default: '' },
  duration: { type: String, default: '10 min' }
}, { _id: true });

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lessons: [lessonSchema]
}, { _id: true });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  category: { type: String, default: 'Linux Administration' },
  duration: { type: String, default: '4 weeks' },
  thumbnail: { type: String, default: '' },
  modules: [moduleSchema]
}, { timestamps: true });

export const Course = mongoose.model('Course', courseSchema);
