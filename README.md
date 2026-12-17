# TaskFlow

A personal to-do management application. Users can register, log in and manage their own tasks (create, view, edit, delete, change status) from a clean, responsive dashboard.


## Features
- Register and log in (JWT authentication); every user only sees their own tasks
- Change password from the profile page
- Create, view, edit and delete tasks (title, description, status, priority, due date, created and updated dates)
- Status tabs with live counts (All, Pending, In progress, Completed) and a quick status toggle
- Search, priority filter, sorting and pagination
- Task details page and a simple user profile page
- Form validation, loading, empty and error states, success and error toasts
- Responsive layout

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, TanStack Query, React Hook Form, Zod |
| Backend | NestJS 12, class-validator, JWT (`@nestjs/jwt`), bcryptjs |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma 7 (driver adapter `@prisma/adapter-pg`) |
| Testing | Jest |
| Version control | Git and GitHub (feature branches, Pull Requests) |

## Architecture
Client-server architecture. The Next.js frontend calls the NestJS REST API (`/api/v1`). The API uses a layered structure: **JwtAuthGuard → Controller → Service → PrismaService**, which talks to Supabase PostgreSQL.

![Architecture diagram](docs/TaskFlow-Architecture-Diagram.jpg)

**Why layered architecture?** It separates routing and validation (controller), business logic (service) and data access (Prisma). Clean Architecture was considered but would be over-engineering for a small CRUD application.

## Database design
`User` has many `Task` (`Task.userId` foreign key, cascade delete). `Status` (PENDING, IN_PROGRESS, COMPLETED) and `Priority` (LOW, MEDIUM, HIGH) are enums.

![ER diagram](docs/TaskFlow-ER-Diagram.jpg)

## Project structure
```
taskflow/
├── apps/
│   ├── api/          NestJS backend (src/auth, src/tasks, src/prisma, prisma/)
│   └── web/          Next.js frontend (app/, components/, hooks/, lib/, types/)
├── docs/             Architecture and ER diagrams 
└── README.md
```

## Getting started

### Prerequisites
- Node.js 24 or later
- A Supabase project (PostgreSQL)

### 1. Clone
```bash
git clone <repository-url>
cd taskflow
```

### 2. Backend (`apps/api`)
```bash
cd apps/api
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```
Fill in `.env` (see [Environment variables](#environment-variables)), then:
```bash
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```
The API runs at http://localhost:4000/api/v1

### 3. Frontend (`apps/web`)
```bash
cd apps/web
npm install
cp .env.example .env.local  # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```
Open http://localhost:3001 (use `localhost`, because the API only allows this origin through CORS).


## Running from the repository root

Run `npm install` once in the root folder (installs `concurrently` for the `dev` script), then:

| Command | What it does |
|---|---|
| `npm run install:all` | Installs dependencies for both `apps/api` and `apps/web` |
| `npm run dev` | Starts the API (http://localhost:4000) and the web app (http://localhost:3001) together |
| `npm run build` | Builds the API and the web app |
| `npm run lint` | Lints both apps |
| `npm test` | Runs the API unit tests (Jest) |

Before the first run, create the environment files from the examples
(`apps/api/.env.example` → `apps/api/.env`, `apps/web/.env.example` → `apps/web/.env.local`)
and run `npx prisma generate` and `npx prisma migrate deploy` in `apps/api`.

You can also start the apps separately in two terminals:

```bash
cd apps/api && npm run start:dev
cd apps/web && npm run dev
```

Open the app at `http://localhost:3001` (use `localhost`, because the API allows only this origin through CORS).

## Environment variables
**`apps/api/.env`**
| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase pooled connection string (used by the app) |
| `DIRECT_URL` | Supabase direct or session connection string (used for migrations) |
| `PORT` | API port (default `4000`) |
| `FRONTEND_URL` | Allowed CORS origin (`http://localhost:3001`) |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (for example `7d`) |

**`apps/web/.env.local`**
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL (`http://localhost:4000/api/v1`) |

Real values are never committed; only the `.env.example` files are.

## API endpoints
Base URL: `/api/v1`. All `/tasks` endpoints and `GET /auth/me` need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create an account, returns a token |
| POST | `/auth/login` | Log in, returns a token |
| GET | `/auth/me` | Current user |
| PATCH | `/auth/change-password` | Change the logged-in user's password |
| POST | `/tasks` | Create a task |
| GET | `/tasks` | List own tasks (query: `status`, `priority`, `search`, `sortBy`, `order`, `page`, `limit`) |
| GET | `/tasks/:id` | Get one task |
| PATCH | `/tasks/:id` | Update a task |
| PATCH | `/tasks/:id/status` | Update only the status |
| DELETE | `/tasks/:id` | Delete a task (204) |


Error responses: `400` validation error, `401` missing or invalid token or wrong credentials, `404` task not found (also returned for other users' tasks), `409` email already registered.

## Scripts
| Location | Command | Purpose |
|---|---|---|
| `apps/api` | `npm run start:dev` | Run the API in watch mode |
| `apps/api` | `npm run build` | Build the API |
| `apps/api` | `npm test` | Run unit tests |
| `apps/api` | `npm run test:cov` | Unit tests with coverage |
| `apps/web` | `npm run dev` | Run the frontend (port 3001) |
| `apps/web` | `npm run build` | Production build |

## Testing
- **Unit tests (Jest):** 23 tests for `AuthService` and `TasksService` with Prisma, bcrypt and JWT mocked. They cover duplicate registration, password hashing, invalid credentials, per-user data isolation, not-found handling, pagination, filters and clearing the due date.
- **Manual testing:** all API endpoints (Postman) and UI flows (create, edit, delete, status change, filters, authentication, error and empty states, responsive layout).
- **Code quality:** both apps are linted with `npm run lint` (ESLint for the web app, oxlint for the API).

## Development workflow
- Feature branches merged into `main` through Pull Requests
- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`)
- No secrets in the repository; the `.env.example` files list the required variables

## Design decisions
- **Layered architecture** instead of Clean Architecture (right-sized for the scope).
- **JWT in localStorage:** simple for a separately hosted API. The trade-off is exposure to XSS; an httpOnly cookie would be the stricter option.
- **`Promise.all` for list and count** instead of a database transaction, which avoided Prisma `P2028` timeouts under parallel requests.
- **Per-user data isolation:** every task query is filtered by the logged-in user's id, and other users' tasks return 404.

## Known limitations and future improvements
- End-to-end tests (automated tests of the full request flow) and CI
- Edit profile, refresh tokens
- Deployment

## Author
Damindi Samaranayaka, Software Engineering Intern, KangaroTech