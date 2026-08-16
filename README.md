# 🎓 StudyHub Backend - Scalable Node.js REST API

> Production-ready, modular, and scalable Node.js + Express + MongoDB backend built for the StudyHub mobile app. Supports educational material distribution (Question Papers, Notes, Books, Guides, Syllabus, Assignments, Solutions) mapped across full hierarchy: **College → Course → Year → Semester → Subject → Material**.

---

## 🌟 Key Features

- **Scalable Hierarchy**: Complete data mapping: `College → Course → Academic Year → Semester → Subject → Material`.
- **Local Storage Engine**: File uploads (PDFs, Thumbnails, Avatars, Logos) saved locally under `uploads/` with Express static & direct streaming (`/api/v1/materials/:id/view`).
- **15-Screen Mobile Mapping**: Tailored endpoints for every screen (Home dashboard aggregation, Subject details with categorized materials, PDF viewer, My Library downloads & favorites).
- **Global Multi-Resource Search**: Instant search across Colleges, Courses, Subjects, and Materials (`GET /api/v1/search?q=...`).
- **Authentication & Security**:
  - JWT Token Authentication + Guest Access (`POST /api/v1/auth/guest`).
  - Role-based Access Control (`student`, `admin`, `content_manager`).
  - Bcrypt Password Hashing.
  - Helmet & CORS configuration.
  - Rate Limiting (`express-rate-limit`).
  - Request validation (`express-validator`).
- **Admin & Analytics**:
  - Dashboard analytics (`/api/v1/admin/dashboard`).
  - Approval workflow for user-uploaded materials (`PATCH /api/v1/materials/:id/approve`).
  - Material review & report handling.
- **Database Seeder**: Pre-populated with realistic university data (Delhi University, Anna University, JNTUH, Mumbai University, LU), B.Tech 1st-4th Year, Semesters 1-8, Subjects, and valid placeholder PDF documents.

---

## 📂 Project Structure

```
studyhubbackend/
├── src/
│   ├── config/
│   │   └── db.js                    # MongoDB Mongoose connection
│   ├── constants/
│   │   └── constants.js             # Fixed Enums & Roles
│   ├── controllers/
│   │   ├── admin.controller.js       # Admin stats & dashboard
│   │   ├── auth.controller.js        # Auth, JWT, profile & stats
│   │   ├── bookmark.controller.js    # Favorites / Bookmarks
│   │   ├── college.controller.js     # College CRUD & filters
│   │   ├── config.controller.js      # App splash & onboarding config
│   │   ├── course.controller.js      # Course CRUD & auto-setup
│   │   ├── download.controller.js    # Downloads library & quota
│   │   ├── home.controller.js        # Aggregated home dashboard (Screen 4)
│   │   ├── material.controller.js    # Materials, PDF stream & upload
│   │   ├── notification.controller.js# Notifications broadcast
│   │   ├── report.controller.js      # Inaccurate content reports
│   │   ├── search.controller.js      # Global multi-entity search
│   │   ├── semester.controller.js    # Semester listing
│   │   ├── subject.controller.js     # Subjects & /details grouped API
│   │   └── year.controller.js        # Academic years
│   ├── middlewares/
│   │   ├── admin.middleware.js       # RBAC role guards
│   │   ├── auth.middleware.js        # JWT verify & optional auth
│   │   ├── error.middleware.js       # Centralized error handler
│   │   ├── rateLimiter.middleware.js # Express rate limiters
│   │   ├── upload.middleware.js      # Multer local storage setup
│   │   └── validation.middleware.js  # Express-validator error catcher
│   ├── models/
│   │   ├── AcademicYear.js
│   │   ├── AppConfig.js
│   │   ├── Banner.js
│   │   ├── Bookmark.js
│   │   ├── College.js
│   │   ├── Course.js
│   │   ├── Download.js
│   │   ├── Material.js
│   │   ├── Notification.js
│   │   ├── Report.js
│   │   ├── Semester.js
│   │   ├── Subject.js
│   │   └── User.js
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   ├── bookmark.routes.js
│   │   ├── college.routes.js
│   │   ├── config.routes.js
│   │   ├── course.routes.js
│   │   ├── download.routes.js
│   │   ├── home.routes.js
│   │   ├── index.js                  # Master Router (/api/v1)
│   │   ├── material.routes.js
│   │   ├── notification.routes.js
│   │   ├── report.routes.js
│   │   ├── search.routes.js
│   │   ├── semester.routes.js
│   │   ├── subject.routes.js
│   │   └── year.routes.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── fileHelper.js
│   │   ├── generateToken.js
│   │   ├── pagination.js
│   │   └── response.js               # Standardized JSON response helper
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── college.validator.js
│   │   ├── course.validator.js
│   │   ├── material.validator.js
│   │   └── subject.validator.js
│   ├── app.js                        # Express app setup & middleware
│   ├── seeder.js                     # Mock database data populator
│   └── server.js                     # HTTP server entrypoint
├── uploads/                          # Local storage directories
│   ├── banners/
│   ├── colleges/
│   ├── materials/                    # Uploaded PDFs & documents
│   ├── profiles/
│   └── thumbnails/
├── .env                              # Environment variables
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Running locally or MongoDB Atlas URI)

### 2. Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure Environment (.env)
cp .env.example .env

# 3. Seed Realistic Test Data
npm run seed

# 4. Start Server
npm run dev     # with nodemon
# or
npm start       # production
```

The server starts at `http://localhost:5000`.

---

## 🔑 Default Credentials (After Seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@studyhub.com` | `admin123` |
| **Student** | `rahulverma21@gmail.com` | `student123` |

---

## 📱 15 Mobile Screens → API Mapping

| Screen | Endpoint | Method | Description |
| :--- | :--- | :--- | :--- |
| **1. Splash & 2. Onboarding** | `/api/v1/config` | `GET` | App metadata, onboarding slides, quick categories |
| **3. Login / Signup** | `/api/v1/auth/login`<br>`/api/v1/auth/register`<br>`/api/v1/auth/guest` | `POST` | User authentication & JWT issuance |
| **4. Home Dashboard** | `/api/v1/home` | `GET` | Single aggregated call for Banners, Featured Colleges, Quick Counts, Trending/Recent Materials, Popular Subjects |
| **5. College List** | `/api/v1/colleges` | `GET` | List colleges (supports `?search=...`, `?type=State Univ.`, `?state=...`) |
| **6. Course Selection** | `/api/v1/courses` | `GET` | List courses (supports `?collegeId=...`) |
| **7. Year Selection** | `/api/v1/years` | `GET` | List years (supports `?courseId=...`) |
| **8. Semester Selection** | `/api/v1/semesters` | `GET` | List semesters (supports `?courseId=...&yearId=...`) |
| **9. Subject List** | `/api/v1/subjects` | `GET` | List subjects (supports `?semesterId=...&courseId=...`) |
| **10. Subject Details** | `/api/v1/subjects/:id/details` | `GET` | Subject profile + grouped Question Papers, Notes, Books, Guides, Syllabus |
| **11. Previous Year Papers** | `/api/v1/materials` | `GET` | Filtered papers (`?subjectId=...&materialType=question_paper&examType=End Sem`) |
| **12. Notes & Books** | `/api/v1/materials` | `GET` | Filtered notes (`?subjectId=...&materialType=notes`) |
| **13. PDF Viewer & Stream**| `/api/v1/materials/:id`<br>`/api/v1/materials/:id/view` | `GET` | Material metadata, view increment & inline PDF streaming |
| **14. Downloads & Favorites** | `/api/v1/downloads`<br>`/api/v1/bookmarks` | `GET` | User's library (downloaded PDFs with storage stats & bookmarked favorites) |
| **15. Profile & Stats** | `/api/v1/auth/me`<br>`/api/v1/auth/stats`<br>`/api/v1/auth/profile` | `GET`<br>`GET`<br>`PUT` | Profile info, storage quota used, upload avatar picture |
| **User Management (Admin)** | `/api/v1/users`<br>`/api/v1/users/:id`<br>`/api/v1/users/:id/block`<br>`/api/v1/users/:id/activity` | `GET`<br>`PUT`<br>`PATCH`<br>`DELETE` | List users, edit user info/roles, block/unblock accounts, delete users & inspect activity logs |
| **Big Data & Analytics (Admin)** | `/api/v1/admin/analytics/live-activity`<br>`/api/v1/admin/analytics/downloads-log`<br>`/api/v1/admin/analytics/colleges-breakdown`<br>`/api/v1/admin/analytics/searches` | `GET` | Live student activity feed, master download audit trail, college/course demographics, popular search trends |
| **Global Search** | `/api/v1/search?q=operating` | `GET` | Multi-entity search across Colleges, Courses, Subjects, and Materials |

---

## 🧪 Quick cURL Test Examples

### 1. Health Check
```bash
curl -X GET http://localhost:5000/api/v1/health
```

### 2. Login as Student
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "rahulverma21@gmail.com", "password": "student123"}'
```

### 3. Get Home Dashboard
```bash
curl -X GET http://localhost:5000/api/v1/home
```

### 4. Global Search
```bash
curl -X GET "http://localhost:5000/api/v1/search?q=Operating"
```

### 5. Subject Details with Grouped Materials (Screen 10)
```bash
# Replace SUBJECT_ID with actual ID from /api/v1/subjects
curl -X GET http://localhost:5000/api/v1/subjects/SUBJECT_ID/details
```

### 6. Upload Material (PDF + Thumbnail)
```bash
curl -X POST http://localhost:5000/api/v1/materials \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "title=Data Structures 2025 Mid Sem" \
  -F "materialType=question_paper" \
  -F "courseId=YOUR_COURSE_ID" \
  -F "yearId=YOUR_YEAR_ID" \
  -F "semesterId=YOUR_SEMESTER_ID" \
  -F "subjectId=YOUR_SUBJECT_ID" \
  -F "examType=Mid Sem" \
  -F "examYear=2025" \
  -F "file=@/path/to/document.pdf" \
  -F "thumbnail=@/path/to/cover.png"
```

---

## 🛡️ Response Standard Format

Every endpoint returns a consistent JSON envelope:

### Success Response:
```json
{
  "success": true,
  "message": "Materials fetched successfully",
  "data": [ ... ],
  "pagination": {
    "total": 45,
    "page": 1,
    "limit": 20,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Error Response:
```json
{
  "success": false,
  "message": "Invalid email or password",
  "error": "InvalidCredentials"
}
```
