# API Explorer

A full-stack application for exploring and testing various APIs with features like favorites, history, and detailed API documentation.

## Features

- 🔍 Browse and search through various APIs
- ⭐ Save favorite APIs for quick access
- 📝 Take notes on APIs
- 📊 View API usage history
- 🎯 Detailed API documentation and testing interface

## Tech Stack

### Frontend
- React with Vite
- Tailwind CSS
- React Router

### Backend
- Node.js with Express
- MongoDB with Mongoose
- CORS enabled

## Project Structure

```
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
└── backend/           # Express backend API
    ├── models/
    ├── routes/
    └── server.js
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your MongoDB connection string:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   ```

5. Start the backend server:
   ```bash
   npm start
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Deployment

### Backend (Render)
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the root directory to `backend`
4. Add environment variables in Render dashboard
5. Deploy

### Frontend (Vercel)
1. Import your GitHub repository to Vercel
2. Set the root directory to `frontend`
3. Framework preset: Vite
4. Deploy

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string

## API Endpoints

- `GET /api/favorites` - Get all favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/:id` - Remove from favorites
- `GET /api/history` - Get browsing history
- `POST /api/history` - Add to history
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create a note
- `PUT /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note

## License

MIT
