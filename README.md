# CareerPilot - AI-Powered Interview & Career Preparation Platform

A full-stack MERN application that helps job seekers prepare for technical and HR interviews using AI.

## 📁 Project Structure

```
CareerPilot/
├── client/              # React + Vite frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (Auth)
│   │   ├── services/    # API service (Axios)
│   │   └── lib/         # Utility functions
│   ├── .env             # Frontend environment variables
│   └── package.json
│
├── server/              # Node.js + Express backend
│   ├── src/
│   │   ├── config/      # DB, Cloudinary, Gemini configs
│   │   ├── controllers/ # Class-based controllers
│   │   ├── models/      # Mongoose models
│   │   ├── routes/      # Express routes
│   │   ├── middlewares/ # Auth, upload, error handlers
│   │   ├── utils/       # JWT, password, mailer utilities
│   │   └── app.js       # Main Express app entry point
│   ├── .env             # Backend environment variables
│   └── package.json
│
└── README.md
```

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS (custom Swiss & High-Contrast design)
- React Router v6
- Axios for API calls
- Sonner for toasts
- Lucide React icons
- Recharts for analytics

**Backend:**
- Node.js + Express.js (ES Modules)
- MongoDB with Mongoose
- JWT authentication (with bcrypt password hashing)
- Nodemailer for email verification
- Multer + Cloudinary for file uploads
- Google Gemini AI (1.5 Flash)
- Class-based controllers, module-based architecture

## 📋 Prerequisites

Before you start, install these on your machine:
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **MongoDB** ([Local install](https://www.mongodb.com/try/download/community) OR [MongoDB Atlas](https://cloud.mongodb.com))
- **Yarn** or **npm** (Yarn recommended: `npm install -g yarn`)

## 🔑 Required API Keys

You'll need to obtain the following:

1. **Google Gemini API Key** — https://aistudio.google.com/app/apikey (free tier available)
2. **Cloudinary Credentials** — https://cloudinary.com/console (free tier available)
   - Cloud Name, API Key, API Secret
3. **SMTP Email Credentials** (for verification emails)
   - For Gmail: Enable 2FA → Generate App Password at https://myaccount.google.com/apppasswords

## 🚀 Setup Instructions

### 1. Backend Setup

```bash
# Navigate to server folder
cd server

# Install dependencies
yarn install
# OR
npm install

# Update .env file with your credentials
# Open /server/.env and fill in:
# - MONGODB_URI (e.g., mongodb://localhost:27017/careerpilot)
# - JWT_SECRET (any random 32+ character string)
# - GEMINI_API_KEY
# - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
# - SMTP_USER, SMTP_PASS (for email)

# Start the server
yarn start
# OR
npm start

# Server runs on: http://localhost:8001
```

### 2. Frontend Setup

```bash
# Open a NEW terminal, navigate to client folder
cd client

# Install dependencies
yarn install
# OR
npm install

# The default .env points to http://localhost:8001/api (already configured)
# If your backend runs on a different URL, update client/.env

# Start the dev server
yarn dev
# OR
npm run dev

# Frontend runs on: http://localhost:3000
```

### 3. Verify Setup

1. Open browser: http://localhost:3000
2. You should see the CareerPilot landing page
3. Click "Sign In" and use the admin account:
   - **Email**: `admin@careerpilot.com`
   - **Password**: `Admin@123`
4. Explore the dashboard!

## 🔐 Default Credentials

After first server startup, an admin account is auto-created:
- **Email**: `admin@careerpilot.com`
- **Password**: `Admin@123`

⚠️ **Change these in `server/.env` before deploying to production!**

## ✨ Features

### For Users
- 🔐 Register / Login with email verification
- 📄 Resume upload with AI analysis (ATS scoring, strengths, weaknesses)
- 🎯 Career goal selection with AI-generated roadmap
- 💼 Mock interviews with AI-generated questions
- 📊 Real-time answer evaluation (communication, technical, confidence, grammar)
- 💻 Coding challenges with AI code evaluation
- 💬 AI chat assistant for career guidance
- 📈 Progress tracking dashboard

### For Admins
- 📊 Platform analytics dashboard
- 👥 User management (view, delete)
- 📝 Coding question bank (CRUD)
- 🎯 Career role management
- 📢 Announcement system
- 💬 Feedback management

## 🔌 API Endpoints

All endpoints prefixed with `/api`:

**Auth**: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/verify-email`

**Dashboard**: `GET /dashboard`, `GET /dashboard/progress`

**Resume**: `POST /resume/upload`, `GET /resume`, `DELETE /resume`

**AI**: `POST /ai/analyze-resume`, `POST /ai/generate-roadmap`, `POST /ai/chat`, `POST /ai/evaluate-answer`, `POST /ai/evaluate-code`

**Interview**: `POST /interview/start`, `POST /interview/answer`, `GET /interview/history`

**Career**: `POST /career/select-role`, `GET /career/roadmap`, `PUT /career/update-progress`

**Coding**: `GET /coding/questions`, `POST /coding/submit`

**Admin**: `GET /admin/dashboard`, `GET /admin/users`, `POST /admin/questions`, `POST /admin/announcements` (and more)

## 🐛 Troubleshooting

**MongoDB connection error?**
- Make sure MongoDB is running: `sudo systemctl start mongod` (Linux) or start MongoDB Compass (Windows/Mac)
- Or use MongoDB Atlas cloud instance (free tier)

**Email verification not working?**
- Check SMTP credentials in `server/.env`
- For Gmail, use App Password (not your regular password)
- App works fine without email — verification is optional

**AI features not working?**
- Verify `GEMINI_API_KEY` in `server/.env` is valid
- Check API quota at https://aistudio.google.com

**Resume upload failing?**
- Verify Cloudinary credentials in `server/.env`
- Ensure the PDF is under 5MB

## 📝 License

MIT License — free to use for personal and commercial projects.

---

Built with ❤️ using MERN + Gemini AI
