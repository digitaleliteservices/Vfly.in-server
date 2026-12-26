# vfly-backend

Backend API project structure for Vfly.in.

## Structure

- `src/config/` — Database, Cloudinary, Razorpay, and email configuration
- `src/models/` — Data models
- `src/controllers/` — Route handlers
- `src/routes/` — Express route definitions
- `src/middleware/` — Auth, role, error, upload, and validation middleware
- `src/services/` — Business logic services (email, payment, booking, invoice, notification)
- `src/utils/` — Reusable helper utilities
- `src/validators/` — Request validators
- `src/constants/` — Shared constants (roles, booking status, payment status)
- `src/app.js` — App setup
- `src/server.js` — Server entry point
- `uploads/` — Uploaded files directory
- `tests/` — Automated tests

## Setup

1. Copy `.env.example` to `.env` and fill in your environment variables.
2. Install your dependencies with `npm install`.
3. Run the server with `npm run dev` or `npm start`.
