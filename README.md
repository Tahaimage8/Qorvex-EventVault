# EventHive (`Qorvex-EventVault`)

Backend REST API for **EventHive**, an event management and ticket booking platform built with Node.js, Express 5, TypeScript, and PostgreSQL.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Language:** TypeScript (`strict: true`)
- **Database:** PostgreSQL (`pg` Pool with raw parameterized SQL)
- **Auth & Security:** JWT (`jsonwebtoken`), `bcrypt`

## User Roles

- **Attendee:** Browse/search events, book tickets, view own booking history, and cancel own bookings.
- **Organizer:** All attendee permissions (except booking their own events), plus create, update, and delete their own events.

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   ├── index.ts
│   └── initDB.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── types/
│   └── express.d.ts
├── utils/
│   ├── appError.ts
│   ├── jwtHealpers.ts
│   └── passwordHelpers.ts
└── modules/
    ├── auth/
    ├── event/
    └── booking/
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the root directory (see `.env.example`):

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/eventhive_db
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

### 3. Run the server

```bash
# Development (with hot reload)
npm run dev

# Build & Production
npm run build
npm start
```

The PostgreSQL tables (`users`, `events`, `bookings`) are created automatically on server startup.

## API Endpoints

All protected endpoints require an `Authorization` header (`Bearer <token>` or `<token>`).

### Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` by default, or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT token |

### Events

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | Organizer | Create a new event |
| `GET` | `/api/v1/events` | Public | List all events (newest first, supports `?search=`) |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with organizer details |
| `PATCH` | `/api/v1/events/:id` | Event Owner | Update event details and recalculate `available_seats` |
| `DELETE` | `/api/v1/events/:id` | Event Owner | Delete an event (blocked if confirmed bookings exist) |

### Bookings

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets (deducts `available_seats` & calculates `total_price`) |
| `GET` | `/api/v1/bookings` | Authenticated | Get logged-in user's booking history (newest first) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a booking and restore seats |
