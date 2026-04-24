# ✒ Inkwell — Full-Stack Blog Platform

A clean, modern blogging platform with user authentication, CRUD posts, and comments.
Built with **Node.js + Express + MongoDB** on the backend, and **Vanilla HTML/CSS/JS** on the frontend.

---

## 🎨 Theme

Deep **reddish-maroon + black** editorial aesthetic, using:
- **Playfair Display** — display/heading font (elegant serif)
- **Source Serif 4** — body font (readable, literary)
- Fully responsive: mobile + desktop

---

## 📁 Folder Structure

```
blog-platform/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT auth middleware
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt hashed passwords)
│   │   ├── Post.js          # Post schema
│   │   └── Comment.js       # Comment schema
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login
│   │   ├── posts.js         # Full CRUD for posts
│   │   └── comments.js      # GET + POST comments
│   ├── .env                 # Environment variables
│   ├── package.json
│   └── server.js            # Express entry point
│
├── frontend/
│   ├── index.html           # Single-page app (all views)
│   ├── style.css            # Full stylesheet
│   └── app.js               # All frontend logic
│
└── database/
    └── seed.js              # Sample data seeder
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v16+
- [MongoDB](https://www.mongodb.com/) running locally (or MongoDB Atlas URI)

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/blogplatform
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

Start the server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The API will be live at: `http://localhost:5000/api`

---

### 2. (Optional) Seed Sample Data

```bash
cd database
node seed.js
```

This creates:
- 2 users: `alice` and `bob` (password: `password123`)
- 3 sample blog posts
- 6 sample comments

---

### 3. Frontend Setup

No build step required. Just open the frontend:

```bash
# Option A: Open directly in browser
open frontend/index.html

# Option B: Serve with a simple HTTP server
cd frontend
npx serve .
# or
python3 -m http.server 3000
```

> ⚠️ **Important**: The frontend talks to `http://localhost:5000/api` by default.
> If your backend runs on a different port, update the `API` constant in `frontend/app.js`.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login and get JWT | No |

**Request body (both):**
```json
{ "username": "alice", "password": "password123" }
```

**Response:**
```json
{ "token": "eyJ...", "user": { "id": "...", "username": "alice" } }
```

---

### Posts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/posts` | Get all posts | No |
| GET | `/api/posts/:id` | Get single post | No |
| POST | `/api/posts` | Create post | ✅ |
| PUT | `/api/posts/:id` | Edit post (author only) | ✅ |
| DELETE | `/api/posts/:id` | Delete post (author only) | ✅ |

---

### Comments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/comments/:postId` | Get comments for post | No |
| POST | `/api/comments` | Add comment | ✅ |

**POST body:**
```json
{ "text": "Great post!", "postId": "64abc..." }
```

---

### Authentication Header
Protected routes require:
```
Authorization: Bearer <your_jwt_token>
```

---

## ✅ Features

- **User Auth**: Register, login, JWT stored in localStorage, protected routes
- **Posts**: Create, read, edit, delete (author-only for edit/delete)
- **Comments**: Add comments on posts; display with username + date
- **UI**: Cards layout, single post view, responsive mobile nav
- **Toast notifications** for all actions
- **Input validation** on both frontend and backend

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Frontend | Vanilla HTML, CSS, JavaScript |
| Fonts | Google Fonts (Playfair Display, Source Serif 4) |

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens expire in 7 days
- Author-only enforcement on edit/delete (server-side check)
- Input validation on all routes
- **For production**: Use HTTPS, rotate JWT_SECRET, add rate limiting, use MongoDB Atlas
