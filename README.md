# UniDesk – University Complaint Management System

Full-stack complaint management portal built with **React + Vite**, **Node.js + Express.js**, and **MongoDB Atlas (Mongoose)**.

## Project Structure

- `server.js` — Express server serving both the API (`/api/*`) and built React frontend (`frontend/dist`) on `http://localhost:5000`
- `backend/` — Models, controllers, routes, middleware, and utilities (`UniDesk` database with 6 collections: `students`, `staff`, `admins`, `academic_complaints`, `non_academic_complaints`, `complaint_history`)
- `frontend/` — React + Vite frontend (`public/images/` and `src/`)

## Setup

1. Install dependencies:
   ```powershell
   npm --prefix backend install
   npm --prefix frontend install
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your MongoDB Atlas `MONGO_URI` and a random `JWT_SECRET`.
3. Build the frontend:
   ```powershell
   npm --prefix frontend run build
   ```
4. Start the full-stack app:
   ```powershell
   node server.js
   ```
   Open **http://localhost:5000**.

*(For frontend hot-reload during development, run `npm --prefix frontend run dev` separately and open `http://localhost:5173`.)*

## Key Features
- Role-based JWT authentication with `bcryptjs` password hashing (Student, Staff, Admin)
- Student registration, login (Registration ID/Email + Password), and password reset
- Anonymous complaint submission routed automatically to `academic_complaints` or `non_academic_complaints`
- Optional faculty selection and optional supporting attachment/camera upload
- Live auto-sync across portals with notification sound chime and formal resolution messages via `complaint_history`
- No-rejection policy on student/staff complaints
- Admin Proof Verification Queue (`Awaiting Verification`, `Verified & Closed`, `Returned / Reopened`)
- CSE-focused departments (`Computer Science & Engineering`, `CSE - Gen AI`, `CSE - Core Agentic AI`, `CSE - AIML`, `CSE - Data Science`)
