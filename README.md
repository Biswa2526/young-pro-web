# YP (Young Professionals) Platform

This repository contains the full-stack codebase for the **Young Professionals (YP)** application.

YP is a student-focused professional networking platform that enables young professionals and students to:

- Register and build structured profiles  
- Connect with companies and opportunities  
- Engage with posts and professional feeds (Like, Comment, Repost)  
- Manage career-related workflows through a modern dashboard experience  

The repository includes both:

- **Backend (Django + DRF)** → API services, authentication, database  
- **Frontend (Next.js)** → Web dashboard UI and feed experience  

---

## 📂 Repository Structure

```bash
yp/
│
├── yp-backend/          # Django backend (REST APIs)
│   ├── api/
│   ├── backend/
│   ├── core/
│   ├── static/
│   ├── manage.py
│   └── requirements.txt
│
├── yp-frontend-web/     # Next.js frontend (Web Application)
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
│
└── README.md            # Project documentation
🌐 Deployment
Backend
Admin/API Domain: https://admin.youngprofessionals.global

Hosting Platform: Google Cloud Platform (GCP)

Frontend
Web Platform: Young Professionals Dashboard (Next.js)

🛠 Tech Stack
Backend
Django (Python)

Django REST Framework (DRF)

PostgreSQL

JWT Authentication + 2FA Support

Hosted on GCP

Frontend
Next.js (React)

TypeScript

Tailwind CSS

API Integration with Django Backend

📌 Application Overview
YP is designed for students and young professionals as its primary users.

Core User Journey
Signup

Students register using basic personal details.

Secure authentication and validation are enforced.

Login

Users log in with credentials.

Two-Factor Authentication (2FA) is supported for enhanced security.

First-Time Profile Completion

After first login, users complete onboarding details.

Once completed, they gain access to the main dashboard.

Dashboard Experience

Students can explore opportunities, connections, companies, and feeds.

📌 Key Platform Modules
The platform dashboard includes:

🏠 Home
Dashboard overview and personalized insights.

🤝 Connections
Student networking and connection management.

🏢 Company
Company listings and student-company engagement workflows.

🔔 Notifications
Platform alerts, updates, and user-specific notifications.

👤 My Profile
Profile management, updates, and visibility controls.

📰 Feed & Engagement
Social feed experience with:

Likes

Comments

Reposts

⚙️ Admin Panel
The backend includes an integrated Django Admin Panel to support:

User management

Content moderation

Platform configuration

Operational monitoring

🚀 Getting Started (Development)
This repository contains both backend and frontend applications.
Follow the setup steps below to run the full platform locally.

✅ Backend Setup (Django)
Prerequisites
Ensure you have installed:

Python 3.x

PostgreSQL

Virtualenv (recommended)

Setup Steps
# Navigate to backend
cd yp-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start backend server
python manage.py runserver
Backend will run on:

http://127.0.0.1:8000/
✅ Frontend Setup (Next.js)
Prerequisites
Ensure you have installed:

Node.js (18+ recommended)

npm or yarn

Setup Steps
# Navigate to frontend
cd yp-frontend-web

# Install dependencies
npm install

# Start frontend development server
npm run dev
Frontend will run on:

http://localhost:3000/
🔗 API Integration
The frontend consumes APIs served by the Django backend.

During development:

Backend: http://127.0.0.1:8000/

Frontend: http://localhost:3000/

Ensure environment variables or API base URLs are configured correctly.

📌 Feed Engagement Requirements
The platform feed supports LinkedIn-style interactions:

Like toggling with live count updates

Comment submission via Enter or icon click

Repost functionality with persistence and feed ordering

Refer to:

requirements.md

for full implementation expectations.

🤝 Contribution Notes
When working across backend and frontend:

Do not rename existing API routes

Backend must remain compatible with frontend integration

Always verify API usage from frontend before backend modifications

📄 License
This project is proprietary and maintained under the Young Professionals platform development team.

