# Setup Guide - Synent Task 8 Online Course Platform

This project is a full-stack RHCSA course platform with React, Express, MongoDB, JWT authentication, and Razorpay test-mode support.

## 1. Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- Razorpay test account keys if you want real test checkout

The project also works in development without Razorpay keys. In that case the backend creates a mock order so the enrollment flow can still be demonstrated.

## 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/synent_course_platform
JWT_SECRET=change-this-secret
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="RHCSA CourseHub <no-reply@rhcsa.local>"
```

Seed the database with demo RHCSA courses and the admin account:

```bash
npm run seed
npm run dev
```

Demo admin login:

```text
Email: admin@rhcsa.local
Password: Admin@12345
```

## 3. Frontend setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Then open the Vite URL, usually:

```text
http://localhost:5173
```

## 4. Demo flow

1. Open the course catalog.
2. Register a student account or use the admin account.
3. View a course details page.
4. Click **Enroll Now**.
5. Complete test checkout or mock checkout.
6. Open the dashboard.
7. Start a lesson and mark it completed.
8. Login as admin and add/edit/delete courses.

## 5. Email behavior

If SMTP variables are empty, emails are printed in the backend terminal. This allows registration verification and password reset links to be demonstrated without a real email account.

## 6. Notes for submission video

Show both frontend and backend running. Mention that Razorpay has a test-mode/mock fallback for local demonstration.
