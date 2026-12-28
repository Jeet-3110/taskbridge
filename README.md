# Local Skills on Demand 🛠️

A full-stack platform connecting skilled service providers with local customers. Built with a React + Vite frontend and a **Laravel 13 + Sanctum** REST API backend.

## 🚀 Quick Start

### 1. Prerequisites
- **PHP**: 8.3 or higher (with `pdo_sqlite` / `pdo_mysql`, `mbstring`, `openssl`, `curl`, `zip`)
- **Composer**: v2.x
- **Node.js**: v18 or higher (for the frontend)

### 2. Backend Setup (Laravel)
1. Navigate to the backend folder: `cd backend`
2. Install dependencies: `composer install`
3. Copy `.env.example` to `.env` (if not already present) and generate an app key:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Ensure the SQLite database file exists (or configure MySQL/PostgreSQL in `.env`), then migrate and seed the demo data:
   ```bash
   php artisan migrate --seed
   ```
5. Start the API server on port `5000` (matching the Vite dev proxy):
   ```bash
   php artisan serve --port=5000
   ```

### 3. Frontend Setup
1. Navigate to the frontend folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Open [http://localhost:5173](http://localhost:5173) in your browser

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default |
|----------|-------------|---------|
| `APP_URL` | API base URL | `http://localhost:5000` |
| `DB_CONNECTION` | Database driver (`sqlite`, `mysql`, `pgsql`) | `sqlite` |
| `GROQ_API_KEY` | Groq API key for the AI Assistant (`POST /api/ai/chat`) | *(empty)* |
| `GROQ_MODEL` | Groq model name | `llama-3.3-70b-versatile` |

---

## 👤 Demo Accounts
Password for all seeded demo accounts: `demo123`
- **Customers**: `rahul@demo.com` (Mumbai), `priya@demo.com` (Delhi), `amit@demo.com` (Bangalore), and 5 more
- **Providers**: `rajesh@demo.com` (Electrician, Mumbai), `suresh@demo.com` (Plumber, Mumbai), `anita@demo.com` (Tutor, Delhi), and 23 more

---

## 📂 Project Structure
- `/frontend`: React + Vite application
- `/backend`: Laravel 13 + Sanctum REST API
  - `/backend/app/Http/Controllers/Api`: Auth, Services, Bookings, Reviews, Payments, Dashboard, and AI controllers
  - `/backend/app/Http/Middleware`: Role-based authorization (`role`) middleware
  - `/backend/app/Models`: Eloquent models (`User`, `Service`, `Booking`, `Review`, `Payment`)
  - `/backend/app/Support/DistanceHelper.php`: Haversine distance & surcharge calculation
  - `/backend/database/migrations`: Relational database schema
  - `/backend/database/seeders`: Indian market demo dataset seeder
  - `/backend/routes/api.php`: All REST API route definitions
