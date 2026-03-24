# 🚆 Rail Madad AI — Intelligent Complaint Management System

An end-to-end, production-ready AI-powered railway complaint management system using **NLP classification**, **automatic routing**, **staff dashboards**, and **admin analytics**.

---

## 📁 Project Structure

```
rail-madad-cms/
├── backend/                    # FastAPI Python backend
│   ├── main.py                 # App entry point
│   ├── train_model.py          # Standalone AI model trainer
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   └── app/
│       ├── config.py           # Settings & env vars
│       ├── database.py         # SQLAlchemy engine + session
│       ├── models.py           # ORM models (User, Complaint, ComplaintNote)
│       ├── schemas.py          # Pydantic request/response schemas
│       ├── auth.py             # JWT + bcrypt auth utilities
│       ├── ml/
│       │   ├── ai_engine.py    # TF-IDF + Naive Bayes classifier
│       │   └── model.pkl       # Saved model (auto-generated)
│       ├── routers/
│       │   ├── auth.py         # POST /admin/login, /staff/login
│       │   ├── complaints.py   # POST /api/complaint, GET /api/complaint/{id}
│       │   ├── staff.py        # GET/PUT /api/staff/*
│       │   └── admin.py        # GET /api/admin/dashboard, /hotspots
│       └── utils/
│           └── seed.py         # DB seeder (default users)
│
├── frontend/                   # React + Vite + Tailwind frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── Dockerfile
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Router logic
│       ├── index.css
│       ├── context/
│       │   └── AuthContext.jsx # JWT auth state
│       ├── utils/
│       │   └── api.js          # Axios instance
│       └── pages/
│           ├── PassengerPortal.jsx   # Public complaint form
│           ├── LoginPage.jsx         # Staff/Admin login
│           ├── TrackComplaint.jsx    # Public complaint tracker
│           ├── StaffDashboard.jsx    # Staff complaint management
│           └── AdminDashboard.jsx    # Admin KPIs + charts
│
└── docker-compose.yml          # Full stack orchestration
```

---

## 🧠 AI Engine

- **Model**: TF-IDF Vectorizer (n-gram 1–2) + Multinomial Naive Bayes
- **Categories**: Cleaning, Electrical, Security, Staff Behavior, Amenities, Other
- **Priority**: High / Medium / Low (keyword heuristic + category boost)
- **Response Time**: < 100ms
- **Routing**: Category → Department (auto-assigned to least-loaded staff)

| Category      | Department                      |
|---------------|---------------------------------|
| Cleaning      | Housekeeping Staff              |
| Electrical    | Electrician                     |
| Security      | RPF (Railway Protection Force)  |
| Staff Behavior| HR & Vigilance                  |
| Amenities     | Station Manager                 |
| Other         | Customer Service                |

---

## 🗄️ Database Schema

### `users`
| Column        | Type    | Description             |
|---------------|---------|-------------------------|
| id            | int PK  | Auto-increment          |
| name          | varchar | Full name               |
| email         | varchar | Unique login email      |
| password_hash | varchar | bcrypt hashed           |
| role          | enum    | admin / staff           |
| department    | varchar | Assigned department     |

### `complaints`
| Column             | Type     | Description                  |
|--------------------|----------|------------------------------|
| complaint_id       | varchar  | RM-YYYYMMDD-XXXXXX           |
| complaint_text     | text     | Full complaint description   |
| train_number       | varchar  | Optional                     |
| coach_number       | varchar  | Optional                     |
| pnr_number         | varchar  | Optional                     |
| category           | varchar  | AI-classified                |
| priority           | varchar  | Low / Medium / High          |
| status             | varchar  | Pending/Assigned/In Progress/Resolved |
| assigned_department| varchar  | Auto-routed                  |
| assigned_user_id   | int FK   | Staff member                 |
| created_at         | datetime |                              |
| resolved_at        | datetime | Set when status = Resolved   |

### `complaint_notes`
| Column       | Type    | Description        |
|--------------|---------|--------------------|
| id           | int PK  |                    |
| complaint_id | varchar | FK → complaints    |
| note         | text    | Resolution note    |
| created_by   | varchar | Staff name         |
| created_at   | datetime|                    |

---

## 🚀 Setup Instructions

### Option A — Docker (Recommended, Fastest)

**Prerequisites**: Docker + Docker Compose installed.

```bash
# 1. Clone / extract the project
cd rail-madad-cms

# 2. Start all services (DB + Backend + Frontend)
docker compose up --build

# 3. Open browser
# Frontend:  http://localhost:3000
# API Docs:  http://localhost:8000/docs
```

That's it! Docker handles PostgreSQL, model training, and both servers.

---

### Option B — Manual Local Setup

#### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 14+ running locally

---

#### Step 1 — PostgreSQL Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE rail_madad;"
```

---

#### Step 2 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env → set your DATABASE_URL if different from default

# Train the AI model (creates app/ml/model.pkl)
python train_model.py

# Start FastAPI server
uvicorn main:app --reload --port 8000
```

**Backend is live at**: http://localhost:8000  
**Swagger API docs**: http://localhost:8000/docs

> The server auto-creates all tables and seeds default users on first startup.

---

#### Step 3 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Frontend is live at**: http://localhost:3000

---

## 🔑 Default Login Credentials

| Role  | Email                        | Password  | Department              |
|-------|------------------------------|-----------|-------------------------|
| Admin | admin@railmadad.in           | admin123  | Administration          |
| Staff | staff@railmadad.in           | staff123  | Housekeeping Staff      |
| Staff | electrician@railmadad.in     | staff123  | Electrician             |
| Staff | rpf@railmadad.in             | staff123  | RPF                     |
| Staff | hr@railmadad.in              | staff123  | HR & Vigilance          |
| Staff | stationmanager@railmadad.in  | staff123  | Station Manager         |
| Staff | customerservice@railmadad.in | staff123  | Customer Service        |

---

## 🌐 API Reference

| Method | Endpoint                   | Auth    | Description                    |
|--------|----------------------------|---------|--------------------------------|
| POST   | /admin/login               | None    | Admin login → JWT              |
| POST   | /staff/login               | None    | Staff login → JWT              |
| POST   | /api/complaint             | None    | Submit complaint (AI-processed)|
| GET    | /api/complaint/{id}        | None    | Track complaint status         |
| GET    | /api/staff/complaints      | Staff   | View assigned complaints       |
| PUT    | /api/staff/update-status   | Staff   | Update status + add note       |
| GET    | /api/admin/dashboard       | Admin   | KPIs, trends, category split   |
| GET    | /api/admin/hotspots        | Admin   | Train/coach hotspot analysis   |

---

## 🧪 Testing the AI Model

```bash
cd backend
python -c "
from app.ml.ai_engine import get_ai_engine
engine = get_ai_engine()

tests = [
    'The AC is broken and fan not working in coach B4',
    'Someone stole my bag, feeling very unsafe',
    'TTE misbehaved and used abusive language',
    'Toilet is very dirty and smells terrible',
    'Train delayed by 3 hours with no information',
]

for text in tests:
    cat, priority, dept = engine.classify(text)
    print(f'[{priority}] {cat} → {dept}')
    print(f'  Input: {text[:60]}...')
    print()
"
```

---

## 🔒 Security Features

- **bcrypt** password hashing (work factor 12)
- **JWT** tokens with expiry (8 hours)
- **Role-based access** (Admin / Staff / Public)
- **SQL injection** prevented via SQLAlchemy ORM
- **CORS** configured for known origins only
- **Input validation** via Pydantic schemas

---

## 📊 Admin Dashboard Features

- **KPIs**: Total, Resolved, Pending complaints + Avg resolution time
- **Trend Chart**: Line chart of daily complaint volume (last 30 days)
- **Category Donut**: Distribution across all 6 categories
- **Category Insights**: Per-category count with visual progress bars
- **Hotspot Analysis**: Train + coach combinations with most complaints
- **Date Filters**: Filter all data by custom date range

---

## 🔧 Customization

### Add a new complaint category

1. In `backend/app/ml/ai_engine.py`:
   - Add training examples to `TRAINING_DATA`
   - Add entry to `DEPARTMENT_MAP`

2. Re-train: `python train_model.py`

3. In `frontend/src/pages/PassengerPortal.jsx`:
   - Add icon to `CATEGORY_ICONS`

### Add a new staff member

POST to `/admin/login` then use your Admin JWT to seed via the DB directly, or extend the seed script in `backend/app/utils/seed.py`.

---

## 🏗️ Production Deployment Checklist

- [ ] Change `SECRET_KEY` in `.env` to a long random string
- [ ] Use environment variables (not hardcoded) for all secrets
- [ ] Set up HTTPS (Nginx + Let's Encrypt or cloud load balancer)
- [ ] Use a managed PostgreSQL (RDS, Supabase, etc.)
- [ ] Set `CORS` to your production frontend domain only
- [ ] Enable PostgreSQL connection pooling (PgBouncer)
- [ ] Set up log aggregation (CloudWatch, Datadog, etc.)
- [ ] Configure rate limiting on the complaint submission endpoint

---

## 🛠️ Tech Stack Summary

| Layer     | Technology                             |
|-----------|----------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, Chart.js |
| Backend   | FastAPI, Python 3.11, Uvicorn          |
| Database  | PostgreSQL 16, SQLAlchemy ORM          |
| AI/ML     | scikit-learn (TF-IDF + Naive Bayes)   |
| Auth      | JWT (python-jose), bcrypt (passlib)    |
| Container | Docker, Docker Compose                 |

---

Built with ❤️ for Indian Railways · Rail Madad AI v1.0
