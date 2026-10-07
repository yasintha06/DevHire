# DevHire: Full-Stack Applicant Tracking System

DevHire is a recruitment platform that covers the full journey from job listing to hire. Candidates search and apply for jobs and track their applications; recruiters manage vacancies, review applicants and see analytics.


## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Angular 21 (TypeScript) |
| Backend | Python, Flask (Blueprints) |
| Database | MongoDB |
| Auth | Local JWT login plus Google sign-in via Auth0 |
| Testing / docs | 36 passing unit tests · Compodoc architecture documentation |

## Features
- Job search and filtering
- Candidate applications with live status (Pending / Accepted / Rejected)
- Role-based admin hub: create, edit and delete jobs, review applicants, analytics
- Hybrid authentication (JWT + Auth0)

## Project structure
```
DevHireBackEnd/    Flask API (auth, public, user and admin blueprints)
DevHireFrontEnd/   Angular app (see its own README for details)
```

## Run locally
```bash
# Backend (needs MongoDB running on localhost:27017)
cd DevHireBackEnd
pip install -r requirements.txt
python seed_data.py   # optional sample data
python app.py

# Frontend
cd DevHireFrontEnd
npm install
npm start
```

---
Built by [Yasintha Agampodi](https://www.linkedin.com/in/yasintha-agampodi-a416a1325)
