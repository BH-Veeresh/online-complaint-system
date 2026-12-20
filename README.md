# Online Complaint Management System for Gram Panchayat (GramSeva)

A full-stack civic grievance portal built with **React.js + Tailwind CSS**, **Java + Spring Boot + Spring Data JPA + Spring Security**, and **MySQL**.

---

## 1. Project Structure

```text
gram-panchayat-cms/
├── database/
│   ├── schema.sql          # MySQL 8.0+ table definitions (8 tables with FKs & indexes)
│   └── seed.sql            # Seed categories, departments, and responsible officials
├── backend/                # Java Spring Boot REST API (Port 8080)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/grampanchayat/cms/
│       │   ├── config/     # Security, CORS, DataInitializer, FutureScopeProperties
│       │   ├── controller/ # Auth, Public, Citizen, Admin, File REST controllers
│       │   ├── dto/        # Validated request & response DTOs
│       │   ├── entity/     # JPA entities mapped to MySQL tables
│       │   ├── exception/  # GlobalExceptionHandler & domain exceptions
│       │   ├── repository/ # Spring Data JPA repositories
│       │   ├── security/   # HS256 JWT service, filter, entry point, access denied
│       │   └── service/    # Business logic, file storage, reports, notification hook
│       └── main/resources/
│           ├── application.properties
│           └── messages/   # i18n message bundles (English + Kannada placeholder)
└── frontend/               # React.js + Vite + Tailwind CSS (Port 5173)
    ├── package.json
    └── src/
        ├── api/            # Axios client with JWT interceptor & protected photo loader
        ├── components/     # Navbar, Footer, AdminSidebar, StatusBadge, Timeline, etc.
        ├── context/        # AuthContext
        ├── pages/          # Landing, Role Select, Track, Citizen & Admin portals
        └── utils/          # Date & status formatters
```

---

## 2. Prerequisites

- **Java JDK 21+** (tested with OpenJDK 25)
- **Apache Maven 3.9+**
- **MySQL Server 8.0+**
- **Node.js 18+ & npm** (for running and building the React frontend)

---

## 3. Database Setup (MySQL)

1. Ensure MySQL Server 8.0 is running on `localhost:3306`.
2. Run the schema and seed scripts using MySQL CLI or MySQL Workbench:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

3. Update MySQL credentials if needed in `backend/src/main/resources/application.properties` or via environment variables:
   - `DB_URL` (default: `jdbc:mysql://localhost:3306/gram_panchayat_cms?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata`)
   - `DB_USERNAME` (default: `root`)
   - `DB_PASSWORD` (default: `root`)

> Note: On backend startup, `DataInitializer` also idempotently seeds the 7 complaint categories, 4 departments, 5 officials, default Admin & Citizen accounts, and sample complaints if the database is empty.

---

## 4. Running the Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

The backend REST API starts at `http://localhost:8080`.

To run the automated backend integration tests (uses an isolated H2 MySQL-mode database):

```bash
cd backend
mvn test
```

---

## 5. Running the Frontend (React.js + Vite)

By default, `frontend/.env` sets `VITE_USE_MOCK_API=true` so you can run and test **only the frontend** right away (using persistent `localStorage` data) without starting the backend or MySQL yet.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

When you are ready to connect the Spring Boot + MySQL backend later, update `frontend/.env`:

```env
VITE_USE_MOCK_API=false
```

Vite proxies `/api/*` requests directly to `http://localhost:8080`.

To build for production:

```bash
cd frontend
npm run build
```

---

## 6. Default Demo Credentials

- **Admin / Village Official**
  - URL: `/admin/login`
  - Username: `admin` (or email `pdo.admin@gpportal.gov.in`)
  - Password: `Admin@123`

- **Sample Citizen**
  - URL: `/citizen/login`
  - Email / Mobile: `ananya.rao@example.com` or `9876543210`
  - Password: `Citizen@123`

---

## 7. Security Highlights

- Passwords hashed with **BCrypt** (`BCryptPasswordEncoder`).
- Stateless **JWT** authentication with strict `ROLE_CITIZEN` and `ROLE_ADMIN` route protection.
- Ownership checks prevent citizens from viewing, downloading photos of, or submitting feedback on other citizens' complaints.
- File uploads validated for extension & MIME type (`JPG`, `JPEG`, `PNG`, `WEBP`) and max size (`5 MB`), with UUID filenames preventing path traversal.

---

## 8. Future Scope Readiness

The codebase reserves non-intrusive hooks for upcoming enhancements:
- **Kannada Language Support**: `messages/messages_kn.properties` bundle and `locale` context property.
- **SMS / Email Alerts**: `NotificationHookService` invoked on complaint creation and status updates (`app.future.sms-alerts-enabled=false`).
- **GPS Location Mapping**: Nullable `latitude` and `longitude` columns on `complaints` and DTOs.
- **Advanced Analytics**: Modular `ReportService` and `FutureScopeProperties` toggles.
