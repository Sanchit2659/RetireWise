# RetireWise — Complete Project Setup Guide

## Project Structure

```
e:\RetireWise\
├── frontend/          ← Static HTML/CSS/JS (reference UI, can open directly in browser)
├── backend/           ← Spring Boot 3.1.5 + Java 17 (REST API + PostgreSQL)
├── angular/           ← Angular 19 frontend (integrates with backend API)
├── script.sql.txt     ← Database schema reference
└── SETUP.md           ← This file
```

---

## 1. Database Setup (PostgreSQL)

1. Install PostgreSQL and create a database:
```sql
CREATE DATABASE retirewise;
CREATE SCHEMA dev;
```

2. The Spring Boot app uses `spring.jpa.hibernate.ddl-auto: update` — it will **auto-create all tables** on first run.

3. Default connection (edit `application.yml` if needed):
   - Host: `localhost:5432`
   - Database: `retirewise`
   - Username: `postgres`
   - Password: `postgres`

---

## 2. Backend Setup (Spring Boot)

### Prerequisites
- Java 17+
- Maven 4.0+

### Run
```bash
cd e:\RetireWise\backend
mvn spring-boot:run
```

The server starts on **http://localhost:8080**

### Swagger UI
Open: **http://localhost:8080/api/swagger-ui/index.html**

### Auto-seeded credentials (created on first startup)
| Role | Email | Password |
|------|-------|----------|
| Trustee | trustee@retirewise.in | Trustee@123 |
| Asset Manager (SBI) | sbi@retirewise.in | Manager@123 |
| Asset Manager (LIC) | lic@retirewise.in | Manager@123 |
| Asset Manager (UTI) | uti@retirewise.in | Manager@123 |
| Auditor (Deloitte) | deloitte@retirewise.in | Auditor@123 |
| Auditor (PwC) | pwc@retirewise.in | Auditor@123 |

Investor accounts are created via the **Register** endpoint.

---

## 3. Angular Frontend Setup

### Prerequisites
- Node.js 22.9.0
- npm 10.8.3
- Angular CLI 19: `npm install -g @angular/cli@19`

### Install and Run
```bash
cd e:\RetireWise\angular
npm install
ng serve
```

App runs on **http://localhost:4200**

The proxy config (`proxy.conf.json`) forwards `/api/*` → `http://localhost:8080/api/*` automatically.

### Build for Production
```bash
ng build --configuration production
```
Output goes to `dist/retirewise/`.

---

## 4. Static HTML Frontend (Reference)

Open directly in browser — no server needed:
```
e:\RetireWise\frontend\index.html
```

---

## 5. API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new investor |
| POST | `/api/auth/login` | Login (all roles) |

**Login body:**
```json
{ "username": "email_or_mobile", "password": "pass", "role": "USER" }
```
Role options: `USER`, `TRUSTEE`, `ASSET_MANAGER`, `AUDITOR`

**Response:** JWT token in `data.token` — include as `Authorization: Bearer <token>`

---

### User Endpoints (Role: USER)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user |
| GET/PUT | `/api/users/me/profile` | Get/Update profile |
| GET/PUT | `/api/users/me/bank-account` | Get/Link bank account |
| GET/POST | `/api/goals` | List/Create investment goals |
| PUT/DELETE | `/api/goals/{id}` | Update/Cancel goal |
| GET/POST | `/api/transactions` | List transactions / Make investment |
| GET/POST | `/api/withdrawals/user` | My withdrawals / Raise request |
| GET/PATCH | `/api/notifications/me` | Get notifications / Mark read |

### Trustee Endpoints (Role: TRUSTEE)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trustee/dashboard` | Dashboard stats |
| GET/POST | `/api/trustee/allocations` | List/Create fund allocations |
| GET/PATCH | `/api/withdrawals/trustee/pending` | Pending claims |
| PATCH | `/api/withdrawals/trustee/{id}/decide` | Approve/Reject withdrawal |
| GET/POST | `/api/trustee/categories` | Investment categories |

### Asset Manager Endpoints (Role: ASSET_MANAGER)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/asset-manager/dashboard` | Dashboard |
| GET/POST | `/api/asset-manager/portfolios` | Portfolios |
| GET/POST | `/api/asset-manager/holdings` | Holdings |
| PATCH | `/api/asset-manager/holdings/{id}/sell` | Sell holding |
| GET/POST | `/api/asset-manager/reports` | Reports |

### Auditor Endpoints (Role: AUDITOR)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auditor/dashboard` | Dashboard |
| GET | `/api/auditor/reports/pending` | Pending reports |
| POST | `/api/auditor/reviews` | Submit audit review |
| GET/POST | `/api/auditor/flags` | Get/Raise flags |
| PATCH | `/api/auditor/flags/{id}/resolve` | Resolve flag |

---

## 6. Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend (Angular) | Angular 19, TypeScript 5.5, Standalone Components |
| Frontend (Static) | HTML5, CSS3, Vanilla JavaScript |
| Backend | Spring Boot 3.1.5, Java 17, Maven |
| Security | JWT (jjwt 0.11.5), BCrypt, Spring Security |
| Database | PostgreSQL 15, Spring Data JPA, Hibernate |
| API Docs | SpringDoc OpenAPI 2.1.0 (Swagger UI) |
| Schema | PostgreSQL `dev` schema, 18 tables |

---

## 7. Investment Formula

```
Monthly SIP = (C × r) / ((1 + r)^n − 1)

Where:
  C = Desired corpus
  r = Monthly interest rate (Annual Rate / 1200)
  n = Total months (Years to retirement × 12)
```

---

## 8. Troubleshooting

| Issue | Fix |
|-------|-----|
| Port 8080 in use | Change `server.port` in `application.yml` |
| PostgreSQL connection refused | Ensure PostgreSQL is running on port 5432 |
| Angular proxy not working | Ensure backend is on port 8080 and `ng serve` uses `--proxy-config proxy.conf.json` |
| JWT expired (401 errors) | Login again to get a fresh token |
| CORS error | Ensure `app.cors.allowed-origins` in `application.yml` includes `http://localhost:4200` |
| Table not found | Check schema is `dev` — run `CREATE SCHEMA dev;` in PostgreSQL |
