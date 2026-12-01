# Digital Library Management Portal

A full-stack library portal built from the supplied HTML/CSS/JavaScript frontend, with a Python FastAPI backend, MongoDB persistence, REST APIs and JWT-based authentication.

## Features

### Member
- Register and log in with an email address and password
- Browse, search and filter the book catalogue
- Submit borrow requests and view their approval status
- Submit return requests for issued books
- Save and remove wishlist books
- View borrowing history, notifications and profile details

### Administrator
- View dashboard totals
- Add, edit and delete catalogue books
- Approve or reject borrow requests
- Approve or reject return requests
- Review borrowing history and member profiles

The backend enforces member/admin roles, prevents duplicate active requests for the same book, checks the five-book borrowing limit, and updates available copy counts when requests are approved. The return fine is calculated at the configured `FINE_PER_DAY` rate (default ₹10 per overdue day).

## Technology stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Python, FastAPI
- Database: MongoDB (PyMongo)
- Authentication: JWT bearer tokens and bcrypt password hashing
- API: REST, documented by FastAPI at `/docs`

## Project structure

```text
library_management_portal_fullstack/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── admin.py
│   │   │   ├── auth.py
│   │   │   ├── books.py
│   │   │   ├── loans.py
│   │   │   ├── notifications.py
│   │   │   └── wishlist.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   ├── main.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── seed.py
│   │   └── utils.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── pages/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── icons/
├── reference/
│   ├── link-auth-prototype.html
│   └── original_js/
├── .gitignore
└── README.md
```

## Run locally

### 1. Prerequisites

Install Python 3.10 or newer and run MongoDB locally, or create a MongoDB Atlas cluster. Make sure the database service is running and reachable.

### 2. Configure environment variables

Open a terminal in the `backend` folder:

**Windows PowerShell**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
Copy-Item .env.example .env
```

Open `backend/.env` and set:

- `MONGO_URI` to your local MongoDB address or Atlas connection string
- `JWT_SECRET` to a long, random secret
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the administrator login you want to use

Do not commit `.env` to GitHub. The `.gitignore` file already excludes it.

### 3. Install Python packages

```powershell
py -m pip install --upgrade pip
py -m pip install -r requirements.txt
```

### 4. Initialize the database

Run this once after MongoDB is available:

```powershell
python -m app.seed
```

This inserts starter book records when the catalogue is empty and creates the administrator account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if that email does not already exist. New members register through the Sign Up page.

### 5. Start the application

From the `backend` folder:

```powershell
python -m uvicorn app.main:app --reload
```

Open:

- Portal: http://127.0.0.1:8000/
- API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

Use the administrator email/password configured in `.env` for the admin dashboard. Register a normal member using the Sign Up page to test user features.

## Important configuration notes

- Default loan duration is 14 days.
- Default fine is ₹10 per overdue day. Change `FINE_PER_DAY` in `backend/.env` to adjust it.
- The borrowing limit is five active loans per member.
- Profile pictures are stored as small base64 data URLs in MongoDB and are limited to approximately 1 MB.
- Google sign-in and password reset are not connected because OAuth/email service credentials were not provided. The buttons explain this rather than pretending those services work.
- Serve the portal through FastAPI at port 8000. Opening individual HTML files with `file://` will not work for API requests.

## Source-file notes

- The original page CSS files are retained. `common.css` is included because it was supplied, though page-specific styles are used for the active screens.
- The unused original JavaScript files are preserved in `reference/original_js/` for comparison; active page scripts are in `frontend/js/`.
- `reference/link-auth-prototype.html` is the separate authentication concept page that was uploaded. It is kept as a reference and is not part of the active login/signup flow.
- The uploaded set did not include `profile.png`, `google.svg`, a separate icons folder or the mentioned `images.txt`. A local fallback avatar was added, the login Google icon uses Font Awesome, and Font Awesome remains loaded from its CDN. `sastra.png` was included as supplied.

## Before deployment

Use a strong unique `JWT_SECRET`, restrict MongoDB network access, enable HTTPS, configure trusted CORS origins, and set secure hosting/environment secrets. Consider moving profile images to object storage rather than storing them in MongoDB documents.
