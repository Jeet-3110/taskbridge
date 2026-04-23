# Local Skills on Demand 🛠️

A premium full-stack platform connecting skilled service providers with local customers. Built with a modern Sky Blue aesthetic and Absolute Dark Mode support.

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v16 or higher
- **MongoDB**: Local installation or MongoDB Atlas URI

### 2. Backend Setup
1. Navigate to the backend folder: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file based on `.env.example`
4. Start the server: `npm run dev` (for development) or `npm start`

### 3. Frontend Setup
1. Navigate to the frontend folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Open [http://localhost:5173](http://localhost:5173) in your browser

---

## 🔑 Environment Variables

### Backend (.env)
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB Connection String | `mongodb://localhost:27017/localskills` |
| `JWT_SECRET` | Secret key for token encryption | `your_secret_key` |
| `JWT_EXPIRE` | Token expiration time | `7d` |

---

## 🎨 Theme Features
- **Sky Blue Theme**: Optimized for professional service discovery.
- **Absolute Dark Mode**: Pure black backgrounds with high-visibility neon accents.
- **Soothing Light Mode**: Non-white backgrounds to reduce eye strain.
- **Reinforced UI**: 2.5px borders for maximum structural clarity.

## 📂 Project Structure
- `/frontend`: React + Vite application
- `/backend`: Node.js + Express + MongoDB API
- `/backend/models`: Mongoose schemas for Users, Services, Bookings, etc.
