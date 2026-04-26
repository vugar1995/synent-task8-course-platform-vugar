import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Course } from '../models/Course.js';
import { Payment } from '../models/Payment.js';
import { Enrollment } from '../models/Enrollment.js';
import { sendEmail } from '../utils/email.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const paymentRouter = express.Router();

function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

paymentRouter.post('/create-order', requireAuth, asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: 'Course not found.' });

  const existingEnrollment = await Enrollment.findOne({ user: req.user._id, course: course._id });
  if (existingEnrollment) return res.status(409).json({ message: 'You are already enrolled in this course.' });

  const amountPaise = Math.max(0, Number(course.price) * 100);
  const razorpay = getRazorpayInstance();

  let order;
  if (razorpay) {
    order = await razorpay.orders.create({ amount: amountPaise, currency: 'INR', receipt: `course_${course._id}_${Date.now()}` });
  } else {
    order = { id: `order_mock_${Date.now()}`, amount: amountPaise, currency: 'INR', mock: true };
  }

  const payment = await Payment.create({
    user: req.user._id,
    course: course._id,
    razorpayOrderId: order.id,
    amount: amountPaise,
    currency: 'INR'
  });

  res.status(201).json({ order, paymentId: payment._id, razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'mock_key' });
}));

paymentRouter.post('/verify', requireAuth, asyncHandler(async (req, res) => {
  const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const payment = await Payment.findById(paymentId).populate('course');
  if (!payment) return res.status(404).json({ message: 'Payment record not found.' });

  const isMock = payment.razorpayOrderId.startsWith('order_mock_');
  if (!isMock) {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      payment.status = 'failed';
      await payment.save();
      return res.status(400).json({ message: 'Payment signature verification failed.' });
    }
  }

  payment.status = 'paid';
  payment.razorpayPaymentId = razorpay_payment_id || 'mock_payment_success';
  await payment.save();

  const enrollment = await Enrollment.findOneAndUpdate(
    { user: req.user._id, course: payment.course._id },
    { user: req.user._id, course: payment.course._id, payment: payment._id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).populate('course');

  await sendEmail({
    to: req.user.email,
    subject: 'Course enrollment confirmed',
    html: `<p>Hello ${req.user.name},</p><p>You are now enrolled in ${payment.course.title}.</p>`
  });

  res.json({ message: 'Enrollment successful.', enrollment });
}));
