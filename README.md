# MERN Portfolio with Admin Panel

> A modern, full-stack developer portfolio with admin dashboard, coding stats integration, and analytics.

![MERN Stack](https://img.shields.io/badge/MERN-Stack-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)
![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen?style=for-the-badge)

---

## Features

### Frontend

- Modern, responsive design with dark mode
- Smooth animations using Framer Motion
- 365-day contribution calendar (GitHub-style)
- Interactive coding stats dashboard
- Blog system
- Loads instantly, even when the backend is asleep or down (see below)

### Admin Panel

- Secure JWT authentication
- Complete content management (CRUD)
- Image upload to ImageKit CDN
- Drag & drop reordering
- Real-time coding profile sync
- Password change functionality

### Analytics

- Coding profile statistics (LeetCode, Codeforces, CodeChef, etc.)
- Animated rating charts
- Problem distribution graphs
- Contest performance tracking

---

## Tech Stack

**Frontend:**

- React 18 + Vite
- Tailwind CSS
- Framer Motion
- Zustand (State Management)
- React Router DOM
- Axios

**Backend:**

- Node.js + Express
- MongoDB (Mongoose)
- JWT Authentication
- ImageKit (CDN)
- Multer (File Upload)
- Bcrypt (Password Hashing)

---

## Quick Start

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account
- ImageKit account

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/naitikshah1008/MyPortfolio.git
   cd Portfolio
   ```

2. **Install dependencies**

   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

3. **Setup environment variables**

   `backend/.env`:

   ```bash
   PORT=5002
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=a-long-random-string
   IMAGEKIT_PUBLIC_KEY=...
   IMAGEKIT_PRIVATE_KEY=...
   IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/...
   # Optional
   CLIENT_ORIGINS=https://your-frontend.vercel.app   # extra allowed CORS origins
   FRONTEND_DEPLOY_HOOK_URL=...                      # rebuild frontend after admin edits
   ADMIN_EMAIL=...                                   # only for `npm run seed`
   ADMIN_PASSWORD=...                                # only for `npm run seed`
   ```

   `frontend/.env`:

   ```bash
   VITE_API_URL=http://localhost:5002
   ```

   Without `VITE_API_URL`, local dev uses the Vite proxy (`/api` → `localhost:5002`).

4. **Start development servers**

   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3001
   - Backend: http://localhost:5002 (health: http://localhost:5002/api/health)
   - Admin: http://localhost:3001/admin

---

## Availability & Performance

The backend runs as a Vercel serverless function, which sleeps when idle. To
keep the site fast and up regardless:

- **Built-in content snapshot.** `npm run build` first runs
  `frontend/scripts/snapshot.mjs`, which saves the public content (homepage,
  projects, skills, experience, blog posts) into `src/data/snapshot.json`.
  Pages render it instantly and refresh from the API in the background, so
  visitors see content even during a cold start or a backend outage. If the API
  is unreachable at build time, the previous snapshot is kept; the build never
  fails because of it. Run `npm run snapshot` to refresh it manually.
- **Automatic rebuilds.** When `FRONTEND_DEPLOY_HOOK_URL` is set on the backend,
  every admin change to projects, skills, experience, blogs or the profile
  triggers a frontend rebuild (~1 minute), so the snapshot stays current.
- **Resilient API.** The database connection is reused across requests and
  times out quickly; if MongoDB is unreachable, requests get a `503` instead of
  the server crashing. Missing ImageKit keys only affect uploads.
- **Health check.** `GET /api/health` checks the API and the database
  (`200` OK / `503` degraded). Point a free uptime monitor at it every 5–10
  minutes to keep the backend warm and get alerted if it goes down.
- **CDN caching.** Public API responses are cached at the edge and served stale
  while revalidating.

---

## Deployment

### Free Hosting ($0/month)

**Backend** → [Vercel](https://vercel.com) (serverless function, `backend/vercel.json`)

- Free tier (sleeps when idle; see Availability & Performance)
- Auto-deploy from GitHub

**Frontend** → [Vercel](https://vercel.com)

- Unlimited bandwidth
- Auto-deploy from GitHub
- Custom domain support

**Database** → [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

- 512MB storage free
- Shared cluster

**Images** → [ImageKit](https://imagekit.io)

- 20GB bandwidth/month free
- Image optimization & CDN

**Frontend deploy hook:** in the frontend Vercel project, create a Deploy Hook
(Settings → Git → Deploy Hooks) and set its URL as `FRONTEND_DEPLOY_HOOK_URL`
on the backend project. Keep the frontend build command as `npm run build`.

---

## Security Features

- ✅ JWT-based authentication (single admin account; no public sign-up)
- ✅ Password hashing with bcrypt
- ✅ Protected admin routes
- ✅ CORS allow-list
- ✅ Rate limiting on login, contact form, newsletter and view counts
- ✅ Input validation on the contact form; search input is escaped
- ✅ Seed script refuses to run in production

---

## License

This project is licensed under the MIT License.

---

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## Acknowledgments

- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Database hosting
- [Vercel](https://vercel.com) - Frontend & backend hosting
- [ImageKit](https://imagekit.io) - Image CDN
- [Tailwind CSS](https://tailwindcss.com) - CSS framework
- [Framer Motion](https://www.framer.com/motion/) - Animation library

---

## ⭐ Show Your Support

Give a ⭐ if this project helped you!

---

**Built with ❤️ using the MERN Stack**

_Total Hosting Cost: $0/month (Free tier)_
