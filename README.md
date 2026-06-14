# Secure Locker Pal (EDI-4)

A comprehensive full-stack application featuring a Django backend and a React/Vite frontend. This platform is designed for managing secure lockers and training programs, featuring role-based dashboards, training schedules, attendance tracking, quizzes, and analytics.

## 🚀 Features

- **Role-Based Access Control**: Tailored dashboards and functionalities for Admins, Trainers, Trainees, and Clients.
- **Locker Management**: Real-time locker status tracking, assignments, and mapped visualization.
- **Training & Education**: 
  - Manage training sessions and schedules.
  - Interactive Trainer Quiz Builder and Trainee Assessments.
  - Trainee feedback and report cards.
- **Attendance Tracking**: Automated check-in/check-out for trainees.
- **Analytics & Reporting**: Comprehensive analytics charts for Admins and Clients.
- **Secure Authentication**: Powered by JWT (JSON Web Tokens).

## 🛠️ Technology Stack

**Frontend:**
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) components

**Backend:**
- [Python 3.x](https://www.python.org/)
- [Django](https://www.djangoproject.com/)
- [Django REST Framework (DRF)](https://www.django-rest-framework.org/)
- SQLite (Default Database)
- SimpleJWT for API authentication

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or bun 
- Python 3.10+

### Backend Setup (Django)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .\.venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   *(Assuming dependencies are installed or you can install pip packages here)*
   ```bash
   pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
   ```
4. Run database migrations:
   ```bash
   python manage.py migrate
   ```
5. Create a superuser (for admin access):
   ```bash
   python manage.py createsuperuser
   ```
6. Start the backend development server:
   ```bash
   python manage.py runserver
   ```
   *The backend will be available at `http://127.0.0.1:8000/`*

### Frontend Setup (React/Vite)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd secure-locker-pal-main
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The frontend will be available at `http://localhost:8080/` (or the port specified by Vite).*

## 📖 API Documentation
- Admin Panel: `http://127.0.0.1:8000/admin/`
- Authentication (JWT Token): `http://127.0.0.1:8000/api/token/`
- Token Refresh: `http://127.0.0.1:8000/api/token/refresh/`
- Standard API routes: `http://127.0.0.1:8000/api/`

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request