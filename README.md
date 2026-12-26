# Socially — Mini Social Network (Full Stack MERN)

Full-stack social media web application built for the **3W Full Stack Internship Assignment**.

## Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Lucide React, modular custom CSS (no Tailwind, no Bootstrap)
- **Backend:** Node.js, Express.js, Mongoose, JWT (HttpOnly cookies), bcryptjs, Multer, Cloudinary, Helmet, CORS, express-rate-limit
- **Database:** MongoDB Atlas — **exactly two collections**: `users` and `posts` (with `likes` and `comments` embedded inside `posts`)

## Project Structure

```
backend/
  config/         # MongoDB connection & Cloudinary upload helpers
  controllers/    # authController, postController, userController
  middleware/     # authMiddleware (protect/optionalAuth), errorMiddleware, uploadMiddleware
  models/         # User.js (users), Post.js (posts)
  routes/         # authRoutes, postRoutes, userRoutes
  utils/          # generateToken.js (JWT + HttpOnly cookie helpers)
  server.js
  .env.example
  package.json

frontend/
  public/images/
  src/
    components/
    constants/
    context/      # SocialContext (real auth + feed + optimistic likes + comments)
    pages/        # Home, Explore, Profile (/profile & /profile/:id), Login, Signup, NotFound
    services/     # api.js (Axios), authService, postService, userService
    styles/
    utils/        # formatters.js
  vercel.json
  .env.example
  package.json
```

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
npm run dev
```

Backend runs on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server, DB & Cloudinary health check |
| `POST` | `/api/auth/signup` | Public | Register user, hash password, set HttpOnly JWT cookie |
| `POST` | `/api/auth/login` | Public | Verify credentials, set HttpOnly JWT cookie |
| `GET` | `/api/auth/me` | Protected | Restore current authenticated user |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/posts?page=1&limit=10` | Public (optionalAuth) | Paginated public feed (newest first) |
| `POST` | `/api/posts` | Protected | Create text, image, or text+image post (Cloudinary via Multer) |
| `POST` | `/api/posts/:id/like` | Protected | Toggle like atomically (prevents duplicate likes) |
| `GET` | `/api/posts/:id/comments` | Public | Get embedded comments for a post |
| `POST` | `/api/posts/:id/comments` | Protected | Append embedded comment (`userId`, `username`, `text`, `createdAt`) |
| `DELETE` | `/api/posts/:id` | Protected (Owner only) | Delete post & Cloudinary asset |
| `GET` | `/api/users/:id` | Public (optionalAuth) | Public user profile & posts |
| `PATCH` | `/api/users/me` | Protected | Update authenticated user profile |
| `GET` | `/api/users/community/stats` | Public | Total members, posts, likes, and recent members |

## Deployment Guide

### Render (Backend)
1. Create a new **Web Service** on Render pointing to `backend/`.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **Environment Variables:**
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<strong random secret>`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `CLOUDINARY_CLOUD_NAME=<your cloud name>`
   - `CLOUDINARY_API_KEY=<your api key>`
   - `CLOUDINARY_API_SECRET=<your api secret>`
5. Health check path: `/api/health`.

### Vercel (Frontend)
1. Import the repo into Vercel with **Root Directory:** `frontend`.
2. **Framework Preset:** Vite (`npm run build`, output `dist`).
3. **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. `frontend/vercel.json` handles SPA client-side routing rewrites automatically.

### Production Cookie & CORS Note
When `NODE_ENV=production`, the backend sets `Secure`, `HttpOnly`, and `SameSite=None` cookies with `trust proxy` enabled and credentialed CORS restricted to `CLIENT_URL`.
