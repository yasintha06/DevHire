# DevHire: Professional Talent Acquisition Platform 🚀

DevHire is a state-of-the-art Full-Stack Applicant Tracking System (ATS) designed to bridge the gap between elite technical talent and recruitment teams. Built with **Angular 21**, **Python/Flask**, and **MongoDB**, it features a professional "Glassmorphic" design system and a complete job application lifecycle.

## 🌟 Key Features
- **Smart Search:** Unified glassmorphic search bar across Home, Browse, and Admin Hub.
- **Hybrid Auth:** Seamless support for both Local JWT authentication and Google/Auth0 social login.
- **Live Applicant Tracking:** Real-time status updates (Pending/Accepted/Rejected) persisted in MongoDB.
- **Admin Hub:** Comprehensive recruitment dashboard with analytics, vacancy management, and applicant review tools.
- **Professional Aesthetics:** Modern dark-emerald theme with micro-animations and responsive layouts.

---

## 🛠️ Technical Stack
- **Frontend:** Angular 21 (Standalone Components, Signals, RxJS)
- **Backend:** Python 3.12, Flask, JWT-Extended
- **Database:** MongoDB (using positional operators for optimized nested updates)
- **Security:** Auth0 Integration & Custom JWT Interceptors
- **Documentation:** Compodoc Static Documentation

---

## ⚙️ Setup & Installation

### 1. Backend (Python/Flask)
```bash
cd DevHireBackEnd
pip install -r requirements.txt
python app.py
```
*The server runs on `http://127.0.0.1:5001`*

### 2. Frontend (Angular)
```bash
cd DevHireFrontEnd
npm install
ng serve
```
*The application runs on `http://localhost:4200`*

### 3. Database Seeding
To populate the system with 100 professional job listings and mock applicant data:
```bash
python DevHireBackEnd/seed_data.py
```

---

## 🔑 Demonstration Credentials
- **Admin Login:** `admin` / `admin123` (Staff Hub Access)
- **Member Login:** Register a new account or use **Continue with Google**.

## ✅ Quality Assurance
- **Unit Testing:** 36/36 passing tests (`ng test`)
- **Documentation:** Up-to-date architecture docs available in `/documentation`

---
*Created as part of the Full Stack Development (CW2) Submission.*
