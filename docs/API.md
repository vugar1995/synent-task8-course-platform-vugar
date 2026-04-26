# API Reference - RHCSA Course Platform

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require:

```text
Authorization: Bearer <jwt-token>
```

## Health

```http
GET /health
```

Returns API status.

## Authentication

```http
POST /auth/register
```

Body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "Password123"
}
```

```http
POST /auth/login
```

Body:

```json
{
  "email": "student@example.com",
  "password": "Password123"
}
```

```http
GET /auth/me
GET /auth/verify/:token
POST /auth/forgot-password
POST /auth/reset-password/:token
```

## Courses

```http
GET /courses
GET /courses?q=linux&level=Beginner
GET /courses/:slug
```

## Payments and enrollment

```http
POST /payments/create-order
```

Body:

```json
{
  "courseId": "course-object-id"
}
```

```http
POST /payments/verify
```

Body with Razorpay response or mock values:

```json
{
  "paymentId": "payment-object-id",
  "razorpay_order_id": "order-id",
  "razorpay_payment_id": "payment-id",
  "razorpay_signature": "signature"
}
```

```http
GET /enrollments/my-courses
GET /enrollments/:id
POST /enrollments/:id/lessons/:lessonKey/complete
```

## Admin

Admin-only endpoints:

```http
GET /admin/summary
GET /admin/users
GET /admin/enrollments
POST /admin/courses
PUT /admin/courses/:id
DELETE /admin/courses/:id
```

Course payload example:

```json
{
  "title": "RHCSA Linux Fundamentals",
  "slug": "rhcsa-linux-fundamentals",
  "description": "Hands-on Linux administration course.",
  "price": 1499,
  "level": "Beginner",
  "category": "Linux Administration",
  "duration": "4 weeks",
  "modules": [
    {
      "title": "Linux basics",
      "lessons": [
        {
          "title": "Users and groups",
          "type": "video",
          "videoUrl": "https://www.youtube.com/embed/ROjZy1WbCIA",
          "content": "Practice user and group management.",
          "duration": "14 min"
        }
      ]
    }
  ]
}
```
