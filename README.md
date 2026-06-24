# AI-Powered Face Recognition Attendance System

A production-ready attendance management system that uses face recognition to automatically mark student attendance via webcam.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React.js, Bootstrap, Chart.js |
| Backend | Python Flask, JWT |
| Database | MySQL |
| AI/CV | OpenCV, face_recognition, NumPy |

## Project Structure

```
Attendence_System/
├── backend/                 # Flask REST API
│   ├── app/
│   │   ├── routes/          # API blueprints
│   │   ├── services/        # Face recognition logic
│   │   └── utils/           # DB pool, JWT helpers
│   ├── scripts/             # Admin seed script
│   ├── requirements.txt
│   └── run.py
├── frontend/                # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/        # API integration
│   │   └── context/         # Auth context
│   └── package.json
├── database/
│   └── schema.sql           # MySQL schema
├── dataset/                 # Student face images
├── models/                  # Trained face model (.pkl)
└── README.md
```

## Features

- **Admin Authentication** — JWT-based login with protected routes
- **Student Management** — Full CRUD with face image upload
- **Face Registration** — Webcam capture, encoding storage, model training
- **Real-time Attendance** — Automatic recognition and duplicate prevention
- **Unknown Person Detection** — Saves unrecognized faces with timestamps
- **Dashboard** — Stats, daily/monthly Chart.js visualizations
- **Reports** — Date-range filtering and monthly summaries

## Prerequisites

- Python 3.9+
- Node.js 18+
- MySQL 8.0+
- Webcam
- **Windows users:** Install [CMake](https://cmake.org/download/) and [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) before installing `face_recognition`

## Setup Instructions

### 1. Database Setup

```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your MySQL credentials and secret keys

# Seed default admin user
python scripts/seed_admin.py

# Start Flask server
python run.py
```

Backend runs at `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
copy .env.example .env

# Start development server
npm start
```

Frontend runs at `http://localhost:3000`

### 4. Default Login

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

Change the password after first login in production.

## Usage Workflow

1. **Login** as admin
2. **Add students** in Student Management
3. **Register faces** — capture 3–5 images per student from different angles
4. **Train model** — click "Train Face Model" after registering faces
5. **Start attendance** — go to Attendance Monitoring and click "Start Monitoring"
6. **View reports** — Dashboard and Reports pages for analytics
7. **Review unknown persons** — check unrecognized detections

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/students` | List students |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| POST | `/api/face/register` | Register face encoding |
| POST | `/api/face/train` | Train recognition model |
| POST | `/api/attendance/recognize` | Recognize face & mark attendance |
| GET | `/api/attendance/today` | Today's attendance |
| GET | `/api/attendance/reports` | Attendance reports |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/unknown` | Unknown persons list |

All endpoints except `/api/auth/login` and `/api/health` require JWT Bearer token.

## Environment Variables

### Backend (`backend/.env`)

```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=attendance_system
FACE_RECOGNITION_TOLERANCE=0.5
LATE_THRESHOLD_HOUR=9
LATE_THRESHOLD_MINUTE=30
```

### Frontend (`frontend/.env`)

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Database Tables

- `admins` — Admin user accounts
- `students` — Student records
- `face_encodings` — Face encoding vectors (JSON)
- `attendance` — Daily attendance (unique per student per day)
- `unknown_persons` — Unrecognized face captures

## Troubleshooting

### face_recognition install fails on Windows

```bash
pip install cmake
pip install dlib
pip install face_recognition
```

### MySQL connection error

Verify credentials in `.env` and ensure MySQL service is running.

### Webcam not working

Use HTTPS or localhost. Grant browser camera permissions.

### Low recognition accuracy

- Register multiple face images per student
- Ensure good lighting
- Retrain model after adding new faces
- Adjust `FACE_RECOGNITION_TOLERANCE` (lower = stricter)

## License

MIT
