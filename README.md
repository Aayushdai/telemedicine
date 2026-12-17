# Telemedicine Platform

A backend for online doctor consultations. Patients find a doctor, book a slot, pay with Khalti and chat with the doctor in real time.

## Architecture

```text
Client ──HTTP──► Gateway (Express, :3000)
                    │  JWT auth · role checks · Zod validation · Swagger
                    ▼ gRPC
   ┌──────────┬──────────┬──────────┬──────────┬──────────────┬──────────┐
   │  auth    │  user    │  doctor  │ payment  │ notification │  chat    │
   │  :50051  │  :50057  │  :50054  │  :50056  │  :50055      │  :50058  │
   └──────────┴──────────┴──────────┴──────────┴──────────────┴──────────┘
        │                     │          │            ▲              │
        │ RabbitMQ event      Redis      Khalti       │              Socket.IO :3009
        └─────────────────────────────────────────────┘
                     All services ──► MySQL (shared)
```

- **Gateway** is the only public entry point. It forwards every request to a service over gRPC.
- **Services** talk to each other over gRPC. The contracts live in `shared/proto/`.
- **auth-service** publishes a `user.registered` event to RabbitMQ. notification-service consumes it and sends a welcome email.

## Services

| Service | What it does |
|---|---|
| `gateway` | REST API, authentication, validation, API docs |
| `auth-service` | Register, login, JWT and refresh tokens |
| `user-service` | Patient profiles, admin user management, appointment booking |
| `doctor-service` | Doctor KYC, packages, availability (cached in Redis), reviews, specializations |
| `payment-service` | Khalti payments; confirms the appointment when payment succeeds |
| `notification-service` | Stores notifications, sends welcome emails |
| `chat_service` | Doctor–patient chat and live notifications over Socket.IO |

## Folder structure

```text
gateway/        HTTP API: routes → middlewares → controllers → services → gRPC clients
services/       One folder per microservice
shared/         Proto files, DB connection, error helpers (used by every service)
migrations/     Database migrations and seeders (Sequelize CLI)
```

Every service uses the same layout:

```text
src/
  server.js        starts the service
  grpc/server.js   maps RPC names to handlers
  grpc/handlers/   reads the request, calls the service layer
  grpc/clients/    calls other services
  services/        business logic
  repositories/    database queries
  models/          Sequelize models
  tests/           unit tests
```

## Requirements

- Node.js 24+
- MySQL 8
- Redis
- RabbitMQ

Run Redis and RabbitMQ in Docker:

```bash
docker run -d --name redis -p 6379:6379 redis:7
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

## Getting started

```bash
# 1. Install all workspaces
npm install

# 2. Create env files from the examples
#    root, gateway/ and each services/*/ folder have a .env.example

# 3. Create tables and seed data (specializations + admin user)
npm run db:migrate
npm run db:seed

# 4. Start everything
npm run dev
```

Start one service: `npm run dev:gateway`, `dev:auth`, `dev:user`, `dev:doctor`, `dev:payment`, `dev:notification` or `dev:chat`.

## Environment variables

| Group | Keys |
|---|---|
| Database | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_DIALECT` |
| JWT | `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRES_IN` |
| HTTP ports | `GATEWAY_PORT`, `*_SERVICE_PORT` |
| gRPC addresses | `GRPC_*_SERVICE_URL` |
| Redis | `REDIS_URL` (default `redis://localhost:6379`) |
| RabbitMQ | `RABBITMQ_URL` |
| Khalti | `KHALTI_SECRET_KEY`, `KHALTI_API_BASE_URL`, `KHALTI_RETURN_URL`, `KHALTI_WEBSITE_URL` |
| Email (EmailJS) | `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` |

## API docs

Swagger UI is at **http://localhost:3000/api-docs** while the gateway is running. All routes start with `/api/v1`.

## Booking flow

1. A patient calls `POST /api/v1/user/appointments`.
2. user-service checks the slot with doctor-service and holds it.
3. payment-service starts a Khalti payment and returns a payment link.
4. After payment, Khalti calls back `/api/v1/payments/khalti/callback`.
5. The appointment becomes `CONFIRMED`, a chat room is created and the patient gets a live notification.

Unpaid holds expire automatically.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start all services with nodemon |
| `npm run db:migrate` / `db:migrate:undo` | Run / roll back migrations |
| `npm run db:seed` | Seed specializations and the admin user |
| `npm run lint` / `lint:fix` | Check / fix lint errors |
| `npm run format` | Format code with Prettier |
| `npm test --workspace=<path>` | Run one workspace's tests, e.g. `--workspace=gateway` |

A pre-commit hook runs ESLint and Prettier on staged files.

## Contributing

1. Branch off `main`.
2. Keep each service's layers in order: handler → service → repository.
3. Change a `.proto` file in `shared/proto/` and update both the server and its clients.
4. Add a migration for every schema change. Never edit an old one.
5. Open a pull request.
