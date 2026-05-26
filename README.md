# TaskFlow — Smart Task Manager with Priority Scoring

A full-stack MERN application where users create tasks with deadlines and importance levels, and the backend automatically computes a **priority score** for intelligent sorting.

## Tech Stack

- **Frontend**: React (Vite) + Axios + Vanilla CSS
- **Backend**: Node.js + Express.js + Mongoose
- **Database**: MongoDB (Atlas)

## Project Structure

```
├── backend/
│   ├── controllers/    # Route handlers (CRUD + stats)
│   ├── middleware/      # Validation error handler
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── utils/           # Priority score computation
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios API service
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main application
│   │   └── index.css    # Design system
│   └── index.html
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (or edit the existing one):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskflow?retryWrites=true&w=majority
```

Replace with your actual MongoDB Atlas connection string.

```bash
npm run dev    # Development (with nodemon)
npm start      # Production
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file (or edit the existing one):

```env
VITE_API_URL=http://localhost:5000
```

For deployment, update this to your deployed backend URL.

```bash
npm run dev    # Development
npm run build  # Production build
```

## API Endpoints

All endpoints are served under the `/bfhl` prefix.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bfhl/tasks` | Create a new task |
| GET | `/bfhl/tasks` | List all tasks (sorted by priority score DESC) |
| PATCH | `/bfhl/tasks/:id` | Update a task |
| DELETE | `/bfhl/tasks/:id` | Delete a task |
| GET | `/bfhl/tasks/stats` | Aggregate statistics (MongoDB aggregation) |

### Query Filters (GET /bfhl/tasks)

- `?status=pending` or `?status=completed` — filter by status
- `?minImportance=3` — only tasks with importance >= 3
- Filters are combinable: `?status=pending&minImportance=3`

## Priority Score Formula

```
priorityScore = (importance × 10) + (100 / max(daysUntilDue, 1))
```

- `daysUntilDue` = floor((dueDate - now) / (1 day)), minimum 1
- Completed tasks always have priorityScore = 0
- Computed on the server at read time (not stored)
- Rounded to 2 decimal places

## Key Design Decisions

- **Priority score computed at read time** — ensures scores are always current relative to "now"
- **Express-validator** for request validation + Mongoose schema validation as safety net
- **MongoDB aggregation pipeline** (`$facet`, `$group`, `$match`, `$count`, `$avg`) for the stats endpoint — no in-memory JS computation
- **CORS** enabled for all origins to support cross-domain frontend deployment
- **Collapsible task form** to keep the UI clean
- **Glassmorphism dark-mode design** with smooth animations

## Deployment

### Backend (Render/Railway)

1. Push to GitHub
2. Connect repo to Render/Railway
3. Set environment variables: `MONGODB_URI`, `PORT`
4. Build command: `npm install`
5. Start command: `npm start`

### Frontend (Vercel/Netlify)

1. Connect repo to Vercel/Netlify
2. Set root directory to `frontend/`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Set environment variable: `VITE_API_URL=https://your-backend-url.com`
