# Chai Adda Café — Full-Stack Web Application (Gurugram, India)

A modern, responsive, production-ready café website and operations suite built with **React.js + React Router + Axios** on the frontend and **Python Django + Django REST Framework + MySQL** on the backend.

> **Live Preview Note**: In sandboxed preview environments where external `pip` or `mysqld` services are unavailable, `server.ts` automatically launches `backend/preview_server.py` (zero-dependency Python 3.11 + SQLite) implementing the exact Django REST API contract. For local or production deployment with MySQL and Django Admin, follow the setup steps below and set `DJANGO_API_URL=http://127.0.0.1:8000`.

---

## Project Structure

```
chai-adda-cafe/
├── backend/                      # Python Django + DRF + MySQL Backend
│   ├── api/
│   │   ├── management/commands/
│   │   │   └── seed_chai_adda.py # Initial menu, offers, gallery & user seeder
│   │   ├── migrations/
│   │   │   └── 0001_initial.py   # Relational MySQL schema migration
│   │   ├── admin.py              # Django Admin configuration
│   │   ├── models.py             # MySQL ORM models (Users, Menu, Cart, Orders, Bookings, Reviews, Offers)
│   │   ├── permissions.py        # Role-based DRF permissions
│   │   ├── serializers.py        # DRF validation & serialization
│   │   ├── urls.py               # REST API routes
│   │   └── views.py              # DRF ViewSets & endpoints
│   ├── chai_adda/
│   │   ├── settings.py           # Configured for django.db.backends.mysql
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── manage.py
│   ├── preview_server.py         # Python stdlib preview bridge
│   ├── requirements.txt
│   └── .env.example
├── src/                          # React.js + React Router + Axios Frontend
│   ├── api/client.ts             # Axios instance with auth & cart session headers
│   ├── context/                  # AuthContext, CartContext, ToastContext
│   ├── components/               # Navbar, Footer, CartDrawer, WhatsAppButton, SafeImage
│   ├── pages/                    # Home, About, Menu, BookTable, Gallery, Reviews, Contact, Auth, Dashboard, Admin
│   ├── App.tsx                   # React Router routes
│   └── main.tsx
├── server.ts                     # Port 3000 entrypoint & /api proxy
└── package.json
```

---

## 1. MySQL Database Setup

Create the MySQL database and user:

```sql
CREATE DATABASE chai_adda_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'chai_adda_user'@'localhost' IDENTIFIED BY 'strong_mysql_password';
GRANT ALL PRIVILEGES ON chai_adda_db.* TO 'chai_adda_user'@'localhost';
FLUSH PRIVILEGES;
```

## 2. Django Backend Setup (Python + DRF + MySQL)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env with your MySQL credentials & SECRET_KEY

python manage.py migrate
python manage.py seed_chai_adda
python manage.py createsuperuser   # Optional extra admin
python manage.py runserver 0.0.0.0:8000
```

Django Admin is available at `http://127.0.0.1:8000/admin/`.

## 3. React Frontend Setup

```bash
npm install
# Set DJANGO_API_URL=http://127.0.0.1:8000 in .env to connect directly to Django + MySQL
npm run dev
```

For production build:

```bash
npm run build
npm start
```

## Demo Accounts (Seeded)

- **Admin Account**: `admin@chaiadda.in` / `ChaiAdmin@2026`
- **Customer Account**: `guest@chaiadda.in` / `ChaiGuest@2026`
