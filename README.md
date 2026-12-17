# MedCare Clinical Command — Patient Admission Management System

A full-stack inpatient admission, ward allocation, and discharge management web application built with **React.js** and **Python FastAPI**.

## Live Links
* **Live Application (Frontend):** https://patient-admission-app-tau.vercel.app
* **Live API Documentation (Swagger UI):** https://patient-admission-app-peof.onrender.com/docs
* **GitHub Repository:** `https://github.com/Srinidhi3239/patient-admission-app`

## Tech Stack
* **Frontend:** React 18, Vite, Responsive CSS3 (Desktop, Tablet & Mobile Card Layout)
* **Backend:** Python, FastAPI, Pydantic, SQLAlchemy ORM
* **Database:** PostgreSQL (Production) / SQLite (Local Development)

## Key Features
* **Patient Admissions & Full CRUD:** Admit new patients, edit existing records, mark patients as Discharged in one click, and permanently delete records with a confirmation modal.
* **Live Clinical Dashboard & Analytics:** Real-time KPI summary cards, interactive Ward Bed Capacity progress bars (click any ward to filter), and Department Caseload breakdown.
* **Search, Multi-Filter & Sorting:** Instant search by patient name alongside Ward, Department, Doctor, and Admission Status (`All` / `Admitted` / `Discharged`) filters, plus sorting by admission order, age, or name.
* **Clinical Admission Slip & CSV Export:** View and print formatted patient admission/discharge slips and export filtered patient records as a `.csv` file.
* **Strict Client & Server Validation:** Enforces letters-only patient names, valid age range (`0–120`), mandatory dropdown selections, and non-future admission dates on both React and FastAPI.
* **Responsive Design:** Adapts cleanly across desktop, tablet, and mobile viewports (converting table rows into stacked clinical cards on mobile screens).

## Screenshots
* Desktop Dashboard: `screenshots/desktop.png`
* Mobile View: `screenshots/mobile.png`

## Project Structure
```text
patient-admission-app/
├── backend/
│   ├── database.py         # SQLAlchemy database configuration (SQLite / PostgreSQL)
│   ├── models.py           # Patient ORM database model
│   ├── schemas.py          # Pydantic schemas & strict field validators
│   ├── main.py             # FastAPI REST API endpoints & validation error handler
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── api.js          # Fetch API client for backend endpoints
│   │   ├── constants.js    # Allowed genders, wards, departments, doctors & statuses
│   │   ├── App.jsx         # Main React clinical dashboard & CRUD UI
│   │   ├── App.css         # Responsive desktop & mobile card stylesheet
│   │   └── main.jsx        # React entry point
│   ├── index.html          # HTML template with mobile viewport configuration
│   ├── package.json        # Frontend dependencies and Vite scripts
│   └── vite.config.js      # Vite configuration
├── screenshots/            # Application UI screenshots
├── .gitignore              # Git ignore rules
└── README.md               # Project documentation
```

## Local Setup Instructions

### 1. Backend Setup (Python FastAPI)
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
The backend API runs at `http://localhost:8000` (interactive API docs at `http://localhost:8000/docs`).

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.