# API Explorer

A full-stack application for exploring and testing public APIs with features like favorites, history, and notes.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB
- **Database**: MongoDB

## Project Structure

```
├── backend/          # Express API server
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   └── server.js     # Entry point
│
└── frontend/         # React application
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   └── services/
    └── package.json
```

## Setup

### Backend

```bash
cd backend
npm install
```

Create `.env` file:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Start server:
```bash
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Deployment

- **Backend**: Deploy on Render
- **Frontend**: Deploy on Vercel

Set environment variables according to your deployment platform.
