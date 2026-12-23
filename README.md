# SLU Connect

**A platform that brings Sri Lankan university students together in one place to connect, chat and help each other with their studies.**

Students from different universities rarely share a common space. SLU Connect gives undergraduates and lecturers one account each, a searchable ID, and a place to ask questions and message one another.

Designed and built solo by [Nusaik Ahamath](https://github.com/nusaikaj).

> **Status:** in development. It runs locally and is not deployed yet. See [Known limitations](#known-limitations).

## Features

- **Accounts:** register as a student or lecturer with your university and faculty. Passwords are hashed with bcrypt and sessions use JWT.
- **Automatic unique IDs:** every user gets an ID such as `SLU-STU-2026-000001` or `SLU-LEC-2026-000001`.
- **User search:** find people by name, email or unique ID, and send connection requests.
- **Q&A board:** post questions, answer others, and delete your own posts.
- **Notifications:** alerts for connection requests, new messages and answers to your questions.
- **Chat:** one-to-one messages stored in MongoDB and delivered live with Socket.IO.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, React Router, Vite, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Real-time | Socket.IO |
| Auth and uploads | JWT, bcrypt, Multer |

## Project structure

```
slu_connect/
├── backend/
│   ├── server.js          # Express app and Socket.IO server
│   └── src/
│       ├── config/        # Database connection
│       ├── controllers/   # Request logic
│       ├── middleware/    # JWT auth, file upload
│       ├── models/        # Mongoose schemas
│       ├── routes/        # API routes
│       ├── uploads/       # Uploaded files (not committed)
│       └── utils/         # Unique ID generator
└── frontend/
    └── src/
        ├── api/           # Axios client
        ├── components/    # Navbar
        └── pages/         # One file per screen
```

## Run it locally

You need Node.js 18 or later and a MongoDB connection string.

**1. Clone the repo**

```bash
git clone https://github.com/nusaikaj/slu_connect.git
cd slu_connect
```

**2. Start the backend**

Create `backend/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
```

```bash
cd backend
npm install
npm start
```

**3. Start the frontend** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Keep the backend on port 5000, because the frontend currently expects that address.

## API overview

All routes need an `Authorization: Bearer <token>` header, except register and login.

| Area | Method and route | Purpose |
|---|---|---|
| Auth | `POST /api/auth/register` | Create an account |
| | `POST /api/auth/login` | Log in and get a token |
| | `GET /api/auth/me` | Current user |
| Users | `GET /api/users/search?q=` | Search users |
| Connections | `POST /api/connections/request` | Send a request |
| | `GET /api/connections/incoming` | Pending requests |
| | `POST /api/connections/respond/:requestId` | Accept or reject |
| | `GET /api/connections/friends` | List connections |
| | `DELETE /api/connections/friends/:friendId` | Remove a connection |
| Chat | `POST /api/chat/dm` | Open a one-to-one chat |
| | `GET /api/chat/conversations-with-users` | List conversations |
| | `GET /api/chat/messages/:conversationId` | Read messages |
| | `POST /api/chat/messages` | Send a message |
| Q&A | `GET /api/qa/questions` | List questions |
| | `POST /api/qa/questions` | Ask a question |
| | `GET /api/qa/questions/:id` | Question with answers |
| | `POST /api/qa/questions/:id/answers` | Answer a question |
| | `DELETE /api/qa/questions/:id` | Delete your question |
| Notifications | `GET /api/notifications` | List notifications |
| | `POST /api/notifications/read` | Mark as read |

## Known limitations

- The Connections page is not wired to the current API routes, so requests cannot be accepted from the UI yet.
- There is no button to start a new chat yet. The API supports it.
- Files attached to questions are uploaded but do not show on the post.
- Socket.IO connections are not authenticated yet.
- API addresses are fixed to `localhost`.

## Roadmap

- [ ] Fix the limitations above
- [ ] Typing indicators and read receipts in the chat screen
- [ ] University email verification
- [ ] Deploy a live demo
