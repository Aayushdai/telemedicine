# Telemedicine Platform

Backend-first telemedicine platform connecting patients with doctors for online consultations, appointments, payments, prescriptions, and medical-record management.

> **Document purpose:** This README is the project's working source of truth for development phases, database design, model attributes, architecture decisions, and implementation guidelines. Update it whenever a model, relationship, API contract, or phase status changes.
>
> **Schema status (last updated 2026-11-19):** Section 4.1 lists the six tables that **already exist** as Sequelize models and migrations: `users`, `roles`, `user_roles`, `patient_profiles`, `specializations` and `doctor_profiles`. Their attributes come from the code in `services/src/models/` and `services/migrations/`. Every other model in Section 4 is still a **proposed** design with no model or migration yet. Review and approve a proposed table before you create its migration.

---

## 1. Development phases and status

| Phase | Name | Main scope | Status |
|---|---|---|---|
| 1 | User Management and Authentication | User registration/login, password hashing, JWT, authentication, RBAC, email verification, password recovery, profile management | **In progress** |
| 2 | Doctor Management and KYC | Doctor profile, specializations, KYC submission/review, approval and doctor-role assignment | Planned |
| 3 | Availability and Appointment Management | Doctor schedules, appointment booking, cancellation/rescheduling, conflict prevention, transaction/locking | Planned |
| 4 | Payment Integration | Khalti payment initiation/verification, webhooks, idempotency, payment status and refunds | **Practice prototype exists; platform integration pending** |
| 5 | Consultation and Medical Management | Consultation sessions, video-meeting integration, prescriptions, medicine references and medical history | Planned |
| 6 | Real-Time Communication | Socket.IO authentication, chat, rooms/namespaces, message persistence and real-time notifications | Planned |
| 7 | Redis and Background Processing | Caching, invalidation, queues, notification worker, email/reminder jobs and retries | **Related practice completed; platform integration pending** |
| 8 | gRPC and API Gateway Integration | Protobuf contracts, gRPC servers/clients, handlers, interceptors, error handling and Gateway integration | **Initial experimentation; platform integration pending** |
| 9 | Testing, Security and Deployment | Unit/integration/API tests, security review, Docker, CI/CD, logging, monitoring and deployment | Planned |

### Phase 1 task status

| Task | Status | Notes |
|---|---|---|
| Sequelize/MySQL connection | Tested | `tests/testDatabase.js` connects and queries `users`. |
| Sequelize CLI setup | Implemented | `services/.sequelizerc` and `src/config/config.cjs` read the root `.env`. The root `package.json` has `db:migrate`, `db:migrate:undo`, `db:migrate:status` and `db:migration:create` scripts. |
| ESLint, Prettier, Husky, lint-staged | Implemented | A pre-commit hook runs `eslint --fix` and `prettier --write` on staged JS files. |
| `User` model and migrations | Implemented | `is_email_verified` is now a BOOLEAN and `account_status` is a separate ENUM (migration `20261119094000`). The migration chain was repaired and verified from an empty database (4.1.7). |
| `Role` and `UserRole` models and migrations | Implemented | `roles` and `user_roles` tables, with a unique (`user_id`, `role_id`) index. |
| Initial role seeder | Implemented | Seeds `PATIENT`, `DOCTOR` and `ADMIN`. `tests/testRoles.js` lists the seeded roles. |
| `PatientProfile`, `DoctorProfile` and `Specialization` models and migrations | Implemented and tested | Models now match the migrations; `testDatabaseSchema.js` passes (4.1.7). |
| Model associations (`models/index.js`) | Tested | `tests/testModels.js` prints the associations. `tests/testDatabaseSchema.js` checks model columns against the database. |
| User repository | Implemented and tested | Imports models through `models/index.js`. Covers user CRUD, role lookup and assignment, and create/find/update for patient and doctor profiles. Every method takes an optional `transaction`. The latest changes are not committed yet on `Aayush`. |
| User registration | Implemented and tested | Checks for a duplicate email and hashes with bcrypt (12 rounds). It does **not** assign the `PATIENT` role or create a `PatientProfile` yet. |
| User login | Implemented and tested | Compares the bcrypt hash and signs a JWT with `id` and `email`. An unknown email and a wrong password return the same error. Roles are not in the token yet. |
| JWT authentication middleware | Implemented and tested | Single copy in `src/middleware/auth.middleware.js`. |
| Authentication middleware tests | Tested | `tests/testAuthMiddleware.js`: valid token → 200, invalid token → 401, missing token → 401. |
| Get profile | Implemented (service and controller) | `userService.getProfile` returns the user without the password, plus `patient_profile` and `doctor_profile` (`null` if the user has none). `UserController.getProfile` reads `req.user.id`. No route is connected yet. |
| Update profile | In progress | `userService.updateProfile` only has the transaction skeleton. |
| Role-based authorization | Not started | Next task: `authorizeRoles()` middleware using `user_roles`. |
| Email verification | Not started | The `is_email_verified` column exists. The token workflow is still pending. |
| Password recovery/change | Not started | The reset-token lifecycle and email delivery are pending. |
| HTTP server and routes | Not started | `services/src/app.js` is a placeholder and `services/src/server.js` is empty. The Gateway is not connected yet. |

**Status definitions:** `Not started` = no implementation yet; `In progress` = currently being developed; `Implemented` = code exists; `Tested` = relevant tests have passed; `Completed` = implementation and agreed tests are finished. Do not mark a feature completed based only on code being written.

---

## 2. Architecture and project structure

The project is currently a single repository with a combined `services/` codebase. User and Healthcare functionality will remain together for now. Do not split them into separate deployable microservices unless the team makes that decision later.

```text
telemedicine/
├── gateway/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── docs/
│       ├── grpc/clients/
│       ├── middlewares/
│       ├── routes/
│       ├── sockets/
│       ├── tests/
│       ├── utils/
│       └── validations/
├── notification-worker/
│   └── src/
│       ├── config/
│       ├── consumers/
│       ├── jobs/
│       ├── producers/
│       ├── services/
│       └── utils/
├── proto/
├── services/
│   ├── migrations/
│   ├── seeders/
│   └── src/
│       ├── config/
│       ├── grpc/handlers/
│       ├── grpc/interceptors/
│       ├── integrations/
│       │   ├── email/
│       │   ├── khalti/
│       │   └── third-party-video/
│       ├── models/
│       ├── repositories/
│       ├── services/
│       ├── tests/
│       └── utils/
├── .env                  # local only; never commit
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

### Component responsibilities

| Component | Responsibility |
|---|---|
| `gateway/` | Frontend-facing HTTP API, controllers, routes, request validation, authentication/authorization middleware, gRPC clients and Socket.IO entry points. |
| `services/` | Business logic, Sequelize models, repositories, migrations, seeders, gRPC handlers and external-service adapters. |
| `notification-worker/` | Asynchronous notification jobs, queue consumers/producers, retries and scheduled work. |
| `proto/` | Shared Protocol Buffer (`.proto`) contracts used by gRPC clients and servers. |

### Request and service communication

- The frontend communicates with the API Gateway using HTTP/REST.
- The Gateway validates incoming requests and applies authentication/authorization middleware where appropriate.
- The Gateway communicates with backend service handlers through gRPC where an internal RPC boundary is used.
- Business logic and database access remain in `services/`; Gateway controllers should not directly query Sequelize models.
- gRPC contracts should be designed alongside the feature that needs them. gRPC is a core part of the intended architecture, not a task to postpone until every feature has been built.

### Team responsibility split

| Developer | Primary responsibility |
|---|---|
| Developer A | User management, authentication/authorization, user-related gRPC contracts, Gateway integration and shared infrastructure coordination. |
| Developer B | Healthcare domain: doctor profiles, specializations, KYC, availability, appointments, consultations and prescriptions. |

Both developers must coordinate database conventions, shared models, foreign keys, Protobuf contracts and changes to shared configuration. A developer should not independently redefine the `User` model or duplicate authentication logic.

---

## 3. Database conventions

The following conventions apply to all Sequelize models and migrations unless a model has a documented reason to differ.

| Concern | Convention |
|---|---|
| Database | MySQL |
| ORM | Sequelize |
| Application language | JavaScript with ES Modules; no TypeScript for this project |
| Primary key | `id`, integer auto-increment, unless a documented scale/integration need requires another type |
| Foreign keys | `<referenced_entity>_id`, with explicit Sequelize associations and database constraints |
| Table names | Plural `snake_case`, for example `users`, `doctor_profiles` |
| Model names | Singular PascalCase, for example `User`, `DoctorProfile` |
| Attribute names | `snake_case`, for example `first_name`, `created_at` in the database |
| Timestamps | Use `createdAt`/`updatedAt` in Sequelize with `underscored: true`, producing `created_at`/`updated_at` database columns |
| Nullability | Use `allowNull: false` for required fields; make a field nullable only when the workflow permits it |
| Unique constraints | Add only where the business rule requires uniqueness; `phone_number` is not unique in the current design |
| Money | Use `DECIMAL`, not floating-point types; document the currency (initially NPR where applicable) |
| Date/time | Store appointment and event instants consistently in UTC; retain a timezone identifier for recurring doctor schedules |
| Status values | Use documented ENUMs or lookup tables consistently; do not mix unrelated concepts in one status field |
| Migrations | Every schema change must have a migration; do not rely on `sequelize.sync()` to modify production schema |
| Associations | Declare associations centrally in `models/index.js` and verify foreign-key names match migrations |

### `User` field decision — resolved

An earlier version of `User.js` used `is_email_verified` as an ENUM (`ACTIVE`, `INACTIVE`, `SUSPENDED`), which mixed up two different ideas. This has been fixed in the model and in migration `20261119094000-update-user-email-and-account-status.cjs`:

- `is_email_verified`: `BOOLEAN`, `NOT NULL`, default `false`.
- `account_status`: `ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`, `NOT NULL`, default `ACTIVE`.

Application code can now rely on both columns.

### Role design decision

The model directory already contains `Role.js` and `UserRole.js`. The intended design is relational RBAC:

- `users` stores the user's identity and credentials.
- `roles` stores available roles such as `PATIENT`, `DOCTOR`, and `ADMIN`.
- `user_roles` connects users to roles.
- A user may have more than one role if the product rules allow it.

Do **not** add a duplicate `role` ENUM to `users` unless the team deliberately replaces the relational RBAC design. Public registration must never allow a client to choose `ADMIN` or `DOCTOR`. A Doctor role is assigned only after the approved KYC workflow. Admin assignment must be restricted to a trusted administrative process.

---

## 4. Database model catalogue

Section 4.1 describes the **implemented** schema, taken from the current models and migrations. Sections from `DoctorSpecialization` onwards are **proposed** designs to review with both developers before you write migrations.

### 4.1 Identity and access management — implemented

Models and migrations now match (verified with `tests/testDatabaseSchema.js`). Past mismatches and their fixes are listed in 4.1.7.

#### 4.1.1 `User` — table: `users` · model `User.js` · migrations `20261118043551`, `20261118053302`, `20261119094000`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `first_name` | `STRING(100)` | `NOT NULL` |
| `last_name` | `STRING(100)` | `NOT NULL` |
| `email` | `STRING(150)` | `NOT NULL`, unique; model validates `isEmail` |
| `phone_number` | `STRING(20)` | Nullable; **not unique** |
| `password` | `STRING(255)` | `NOT NULL`; bcrypt hash only, never plaintext |
| `is_email_verified` | `BOOLEAN` | `NOT NULL`, default `false` |
| `account_status` | `ENUM('ACTIVE','INACTIVE','SUSPENDED')` | `NOT NULL`, default `ACTIVE` |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps (`underscored: true`) |

The repository's `findUserById` and `findAllUsers` leave out `password`. `findUserByEmail` returns it, because login needs it.

#### 4.1.2 `Role` — table: `roles` · model `Role.js` · migration `20261119110000` · seeder `20261119000100`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `name` | `STRING(30)` | `NOT NULL`, unique; seeded values: `PATIENT`, `DOCTOR`, `ADMIN` |
| `description` | `STRING(255)` | Nullable |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps |

#### 4.1.3 `UserRole` — table: `user_roles` · model `UserRole.js` · migration `20261119111000`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | `NOT NULL`, FK → `users.id` (`ON UPDATE CASCADE`, `ON DELETE CASCADE`) |
| `role_id` | `INTEGER` | `NOT NULL`, FK → `roles.id` (`ON UPDATE CASCADE`, `ON DELETE CASCADE`) |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps |

Index: `user_roles_user_id_role_id_unique`, unique on (`user_id`, `role_id`).

**Proposed, not implemented:** `assigned_by` (nullable FK → `users.id`) and `assigned_at` (`DATE`) for auditing role assignments. Also decide whether removing a role needs a history table.

#### 4.1.4 `PatientProfile` — table: `patient_profiles` · model `PatientProfile.js` · migration `20261119112000`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | `NOT NULL`, unique FK → `users.id` (`ON UPDATE CASCADE`, `ON DELETE CASCADE`); one profile per user |
| `date_of_birth` | `DATEONLY` | Nullable |
| `gender` | `ENUM('MALE','FEMALE','OTHER')` | Nullable |
| `address` | `STRING(255)` | Nullable |
| `emergency_contact_name` | `STRING(100)` | Nullable |
| `emergency_contact_phone` | `STRING(20)` | Nullable |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps |

**Proposed, not implemented:** `blood_group` (`STRING(5)`, nullable). Keep diagnoses, consultations and detailed health records out of this table.

#### 4.1.5 `Specialization` — table: `specializations` · model `Specialization.js` · migration `20261119113000`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `name` | `STRING(100)` | `NOT NULL`, unique |
| `description` | `TEXT` | Nullable |
| `is_active` | `BOOLEAN` | `NOT NULL`, default `true` |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps |

No seeder exists for specializations yet.

#### 4.1.6 `DoctorProfile` — table: `doctor_profiles` · model `DoctorProfile.js` · migrations `20261119114000`, `20261119120000`

| Attribute | Type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | `NOT NULL`, unique FK → `users.id` (`ON UPDATE CASCADE`, `ON DELETE RESTRICT` via migration `20261119120000`) |
| `specialization_id` | `INTEGER` | Nullable FK → `specializations.id` (`ON UPDATE CASCADE`, `ON DELETE RESTRICT`); one specialization per doctor |
| `license_number` | `STRING(100)` | Unique, nullable (a profile can exist before KYC; require it when KYC is submitted) |
| `qualification` | `STRING(255)` | Nullable |
| `experience_years` | `INTEGER` | Nullable; model validates `min: 0` |
| `bio` | `TEXT` | Nullable |
| `consultation_fee` | `DECIMAL(10,2)` | Nullable; model validates `min: 0`; NPR. Required before the doctor can take paid bookings |
| `kyc_status` | `ENUM('NOT_SUBMITTED','PENDING','APPROVED','REJECTED')` | `NOT NULL`, default `NOT_SUBMITTED` |
| `approved_by` | `INTEGER` | Nullable FK → `users.id` (`ON UPDATE CASCADE`, `ON DELETE SET NULL`); the admin reviewer |
| `approved_at` | `DATE` | Nullable |
| `rejection_reason` | `TEXT` | Nullable |
| `created_at` / `updated_at` | `DATE` | `NOT NULL`; Sequelize timestamps |

Having a doctor profile must not grant the `DOCTOR` role. The role is assigned only through the approved KYC workflow.

#### 4.1.7 Model and migration mismatches and known issues

These were found on 2026-11-19 by comparing `services/src/models/` with `services/migrations/`. **All are fixed.** Verification: the full chain ran `db:migrate` → `db:migrate:undo:all` → `db:migrate` cleanly on an empty scratch database; `testDatabaseSchema.js` reports every model matching on both the scratch and the development database; and `testModels`, `testRepository`, `testUserService`, `testLogin`, `testAuthMiddleware` and `testRoles` all pass.

| # | Where | Issue | Fix applied |
|---|---|---|---|
| 1 | `DoctorProfile.js` | The model name was misspelled `"DoctoreProfile"`. | Renamed to `"DoctorProfile"`. |
| 2 | `DoctorProfile.js` | The model had no `specialization_id` or `approved_at`, though both exist in the migration. | Added both attributes. |
| 3 | `DoctorProfile.js` vs migration | `license_number` was `allowNull: false` in the model but nullable in the migration. | The model is now nullable, because a profile can exist before KYC. Enforce the licence number when KYC is submitted. The model also validates `consultation_fee >= 0`. |
| 4 | `DoctorProfile.js` vs migration | `user_id` was `ON DELETE RESTRICT` in the model but `CASCADE` in the migration. | New migration `20261119120000-restrict-doctor-profile-user-delete.cjs` switches the FK to `RESTRICT`, so deleting a user cannot silently delete doctor/KYC records. |
| 5 | `Role.js` vs migration | `name` was `STRING` (255) in the model but `STRING(30)` in the migration. | The model is now `STRING(30)`. |
| 6 | `20261118043551-create-user.cjs` | The file had been edited after it was applied, and `20261118053302-fix-user-timestamp-columns.cjs` had been deleted even though it is recorded as applied in `SequelizeMeta`. A fresh `db:migrate` failed with a duplicate `account_status` column. | Restored both files to the chain that was actually applied (`create-user` → `fix-user-timestamp-columns` → `update-user-email-and-account-status`). The table name is now `users`, and the timestamp migration's `down` was corrected. Databases that already ran these migrations are unaffected. |
| 7 | `20261119055144-create-roles.js` | Empty placeholder that was never applied and duplicated `20261119110000-create-roles.cjs`. | Deleted. |
| 8 | `create-user` migration | `account_status`/`is_email_verified` lacked `allowNull: false`. | Resolved by item 6: `094000` creates both columns as `NOT NULL`. |
| 9 | `repositories/user.repository.js` | Imported each model file directly, so associations were not registered. | Now imports `db` from `models/index.js`. |
| 10 | `tests/testRepository.js`, `tests/testUserService.js` | Imported a `user-service/` path that no longer exists. | Now import `../repositories/user.repository.js`. |
| 11 | `services/user.service.js` | Login gave different messages for an unknown email and a wrong password, which revealed which emails are registered. | Both cases now throw `"Invalid email or password."`. |
| 12 | `src/utils/auth.middleware.js` | A duplicate of `src/middleware/auth.middleware.js`. | Deleted. `testAuthMiddleware.js` now uses `src/middleware/auth.middleware.js`. |

**Rule going forward:** never edit or delete a migration once it has been applied to anyone's database. Add a new migration instead.

### 4.2 Doctor management and KYC — proposed

#### `DoctorSpecialization` — table: `doctor_specializations` (proposed)

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `specialization_id` | `INTEGER` | Required FK to `specializations.id` |
| `created_at` / `updated_at` | `DATE` | Optional timestamps |

Constraint: unique composite index on (`doctor_profile_id`, `specialization_id`). **Decision needed:** right now each doctor has a single `doctor_profiles.specialization_id`. Adopt this join table only if a doctor needs more than one specialization; if so, drop `specialization_id` from `doctor_profiles`.

#### `DoctorKycDocument` — table: `doctor_kyc_documents`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `document_type` | `STRING(50)` | Required; e.g. license, qualification certificate |
| `storage_key` | `STRING(500)` | Required private-storage key/path; do not store public file URLs for private documents |
| `document_status` | `ENUM('PENDING','APPROVED','REJECTED')` | Required, default `PENDING` |
| `reviewed_by` | `INTEGER` | Nullable FK to `users.id` |
| `reviewed_at` | `DATE` | Nullable |
| `rejection_reason` | `TEXT` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Store document files in private storage, not as database BLOBs by default. Authorize every download. Define retention and deletion rules before production.

### 4.3 Doctor availability and appointment management

#### `DoctorAvailability` — table: `doctor_availabilities`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `day_of_week` | `TINYINT` | Required; document convention, e.g. 0=Sunday through 6=Saturday |
| `start_time` | `TIME` | Required |
| `end_time` | `TIME` | Required; must be later than `start_time` for the same schedule interval |
| `timezone` | `STRING(64)` | Required IANA timezone, e.g. `Asia/Kathmandu` |
| `effective_from` | `DATEONLY` | Nullable start date for this recurring schedule |
| `effective_to` | `DATEONLY` | Nullable end date; must not precede `effective_from` |
| `slot_duration_minutes` | `INTEGER` | Required; positive duration |
| `is_active` | `BOOLEAN` | Required, default `true` |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

This table represents recurring availability rules. Actual booked appointment intervals are stored separately. Add exception/leave records if doctors need to block individual dates or time ranges.

#### `DoctorAvailabilityException` — table: `doctor_availability_exceptions`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `starts_at` | `DATE` | Required UTC instant |
| `ends_at` | `DATE` | Required UTC instant; after `starts_at` |
| `reason` | `STRING(255)` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `Appointment` — table: `appointments`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `patient_profile_id` | `INTEGER` | Required FK to `patient_profiles.id` |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `scheduled_start_at` | `DATE` | Required UTC instant |
| `scheduled_end_at` | `DATE` | Required UTC instant; after start |
| `consultation_type` | `ENUM('VIDEO','AUDIO','CHAT')` | Required; supported types to be confirmed |
| `status` | `ENUM('PENDING_PAYMENT','CONFIRMED','CANCELLED','REJECTED','COMPLETED','NO_SHOW')` | Required; default and transition rules to be finalized |
| `reason_for_visit` | `TEXT` | Nullable; treat as sensitive health information |
| `cancellation_reason` | `TEXT` | Nullable |
| `booking_expires_at` | `DATE` | Nullable; expiry for an unpaid booking hold, if the workflow uses holds |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Rules: prevent overlapping confirmed bookings for the same doctor; validate patient and doctor eligibility; use a transaction and an appropriate locking/conflict-control strategy during booking. Never rely only on a frontend availability check.

### 4.4 Payments

#### `Payment` — table: `payments`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `appointment_id` | `INTEGER` | Required FK to `appointments.id`; do not make unique if multiple payment attempts are allowed |
| `provider` | `STRING(30)` | Required; e.g. `KHALTI` |
| `provider_payment_id` | `STRING(150)` | Nullable; provider's transaction/pidx reference, unique when present if provider guarantees uniqueness |
| `idempotency_key` | `STRING(150)` | Required, unique per payment initiation operation |
| `amount` | `DECIMAL(10,2)` | Required, positive; amount in the declared currency |
| `currency` | `STRING(3)` | Required; initially `NPR` if confirmed |
| `status` | `ENUM('INITIATED','PENDING','COMPLETED','FAILED','REFUNDED')` | Required; default `INITIATED` |
| `paid_at` | `DATE` | Nullable |
| `provider_reference` | `STRING(150)` | Nullable provider reference; uniqueness depends on provider semantics |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Never treat a frontend redirect alone as proof of payment. Verify payment with the provider/server-side callback or API. Webhook processing must be authenticated, idempotent and safe against duplicate delivery. Do not hold a database transaction open while making a network request to the payment provider.

### 4.5 Consultation and medical records

#### `Consultation` — table: `consultations`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `appointment_id` | `INTEGER` | Required, unique FK to `appointments.id` if one consultation per appointment |
| `status` | `ENUM('SCHEDULED','IN_PROGRESS','COMPLETED','CANCELLED')` | Required; default `SCHEDULED` |
| `meeting_provider` | `STRING(30)` | Nullable; e.g. Google Meet or Zoom |
| `meeting_reference` | `STRING(255)` | Nullable provider reference |
| `meeting_url` | `STRING(1000)` | Nullable; protect it as confidential meeting access information |
| `started_at` | `DATE` | Nullable UTC instant |
| `ended_at` | `DATE` | Nullable UTC instant |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `Prescription` — table: `prescriptions`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `consultation_id` | `INTEGER` | Required FK to `consultations.id` |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `patient_profile_id` | `INTEGER` | Required FK to `patient_profiles.id` |
| `notes` | `TEXT` | Nullable instructions/notes |
| `status` | `ENUM('ACTIVE','CANCELLED')` | Required; status rules to be finalized |
| `issued_at` | `DATE` | Required UTC instant |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `PrescriptionItem` — table: `prescription_items`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `prescription_id` | `INTEGER` | Required FK to `prescriptions.id` |
| `medicine_id` | `INTEGER` | Nullable FK to local medicine catalogue, if adopted |
| `medicine_name` | `STRING(255)` | Required snapshot of prescribed medicine name |
| `dosage` | `STRING(100)` | Required according to prescription requirements |
| `frequency` | `STRING(100)` | Required according to prescription requirements |
| `duration` | `STRING(100)` | Nullable or required based on clinical workflow |
| `instructions` | `TEXT` | Nullable additional instructions |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Prescription information is clinical data. Access must be restricted to the relevant patient and authorized healthcare professionals. The application must not generate medical advice or prescriptions automatically.

#### `MedicalHistory` — table: `medical_histories`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `patient_profile_id` | `INTEGER` | Required FK to `patient_profiles.id` |
| `recorded_by` | `INTEGER` | Required FK to `users.id` |
| `record_type` | `STRING(50)` | Required category, e.g. condition, allergy, procedure; controlled vocabulary to be defined |
| `description` | `TEXT` | Required clinical record content |
| `recorded_at` | `DATE` | Required UTC instant or documented clinical date semantics |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

### 4.6 Reviews

#### `Review` — table: `reviews`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `appointment_id` | `INTEGER` | Required, unique FK to `appointments.id` if one review per appointment |
| `patient_profile_id` | `INTEGER` | Required FK to `patient_profiles.id` |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `rating` | `TINYINT` | Required; integer from 1 to 5 |
| `comment` | `TEXT` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Only allow a review after an eligible consultation is completed. Verify that the patient owns the appointment being reviewed.

### 4.7 Authentication tokens and account security

#### `EmailVerificationToken` — table: `email_verification_tokens`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required FK to `users.id` |
| `token_hash` | `STRING(255)` | Required; store a hash, not the raw verification token |
| `expires_at` | `DATE` | Required |
| `used_at` | `DATE` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `PasswordResetToken` — table: `password_reset_tokens`

Use the same core fields as `EmailVerificationToken`: `id`, `user_id`, `token_hash`, `expires_at`, `used_at`, `created_at`, `updated_at`. Tokens must be single-use and expire. Invalidate outstanding reset tokens after a successful password reset where appropriate.

#### `RefreshToken` — table: `refresh_tokens` (only if refresh-token sessions are adopted)

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required FK to `users.id` |
| `token_hash` | `STRING(255)` | Required; store hash of refresh token |
| `expires_at` | `DATE` | Required |
| `revoked_at` | `DATE` | Nullable |
| `device_label` | `STRING(255)` | Nullable; non-sensitive client label |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Refresh-token support is a design choice to confirm; it is not required merely to issue short-lived access JWTs.

### 4.8 Messaging and notifications

#### `Conversation` — table: `conversations`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `appointment_id` | `INTEGER` | Nullable FK to `appointments.id`; link a conversation to an appointment when applicable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `ConversationParticipant` — table: `conversation_participants`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `conversation_id` | `INTEGER` | Required FK to `conversations.id` |
| `user_id` | `INTEGER` | Required FK to `users.id` |
| `joined_at` | `DATE` | Required |
| `created_at` / `updated_at` | `DATE` | Optional timestamps |

Constraint: unique composite index on (`conversation_id`, `user_id`).

#### `Message` — table: `messages`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `conversation_id` | `INTEGER` | Required FK to `conversations.id` |
| `sender_user_id` | `INTEGER` | Required FK to `users.id` |
| `message_type` | `ENUM('TEXT','FILE')` | Required; extend only when needed |
| `content` | `TEXT` | Nullable for file-only messages; validate by message type |
| `file_storage_key` | `STRING(500)` | Nullable private-storage reference |
| `sent_at` | `DATE` | Required UTC instant |
| `read_at` | `DATE` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `Notification` — table: `notifications`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required FK to `users.id` |
| `type` | `STRING(50)` | Required notification category |
| `title` | `STRING(255)` | Required |
| `body` | `TEXT` | Required |
| `data` | `JSON` | Nullable structured metadata; do not put secrets in payloads |
| `read_at` | `DATE` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

### 4.9 Optional medicine catalogue and audit log

#### `Medicine` — table: `medicines` (only if a local catalogue/cache is needed)

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `external_source` | `STRING(100)` | Nullable external API/provider name |
| `external_medicine_id` | `STRING(150)` | Nullable external identifier |
| `name` | `STRING(255)` | Required |
| `generic_name` | `STRING(255)` | Nullable |
| `strength` | `STRING(100)` | Nullable |
| `dosage_form` | `STRING(100)` | Nullable |
| `manufacturer` | `STRING(255)` | Nullable |
| `is_active` | `BOOLEAN` | Required, default `true` |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Do not assume a Nepal medicine API or provider until one is selected and verified. Keep an integration adapter so the provider can be changed.

#### `AuditLog` — table: `audit_logs` (recommended for sensitive administrative actions)

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `actor_user_id` | `INTEGER` | Nullable FK to `users.id` for system actions |
| `action` | `STRING(100)` | Required action identifier |
| `entity_type` | `STRING(100)` | Required affected entity type |
| `entity_id` | `STRING(100)` | Nullable affected record identifier |
| `metadata` | `JSON` | Nullable; exclude passwords, tokens and unnecessary sensitive data |
| `created_at` | `DATE` | Required event timestamp |

---

## 5. Relationships and cardinality

| Relationship | Cardinality | Implementation | Status |
|---|---|---|---|
| User — PatientProfile | One-to-zero/one | `patient_profiles.user_id` unique FK; `User.hasOne(PatientProfile, as: "patientProfile")` | Implemented |
| User — DoctorProfile | One-to-zero/one | `doctor_profiles.user_id` unique FK; `User.hasOne(DoctorProfile, as: "doctorProfile")` | Implemented |
| User — DoctorProfile (approver) | One-to-many | `doctor_profiles.approved_by`; `as: "approvedDoctorProfiles"` / `"approver"` | Implemented |
| User — Role | Many-to-many | Through `user_roles`; `as: "roles"` / `"users"` | Implemented |
| User — UserRole | One-to-many | `user_roles.user_id`; `as: "userRoles"` | Implemented |
| Role — UserRole | One-to-many | `user_roles.role_id`; `as: "userRoles"` | Implemented |
| Specialization — DoctorProfile | One-to-many | `doctor_profiles.specialization_id`; `as: "doctors"` / `"specialization"` | Implemented (could change to many-to-many, see 4.2) |
| DoctorProfile — DoctorKycDocument | One-to-many | `doctor_kyc_documents.doctor_profile_id` | Proposed |
| DoctorProfile — DoctorAvailability | One-to-many | `doctor_availabilities.doctor_profile_id` | Proposed |
| PatientProfile — Appointment | One-to-many | `appointments.patient_profile_id` | Proposed |
| DoctorProfile — Appointment | One-to-many | `appointments.doctor_profile_id` | Proposed |
| Appointment — Payment | One-to-many | Allows payment attempts; confirm business rule | Proposed |
| Appointment — Consultation | One-to-zero/one | `consultations.appointment_id` unique | Proposed |
| Consultation — Prescription | One-to-many | `prescriptions.consultation_id` | Proposed |
| Prescription — PrescriptionItem | One-to-many | `prescription_items.prescription_id` | Proposed |
| PatientProfile — MedicalHistory | One-to-many | `medical_histories.patient_profile_id` | Proposed |
| Appointment — Review | One-to-zero/one | `reviews.appointment_id` unique | Proposed |
| Conversation — Message | One-to-many | `messages.conversation_id` | Proposed |
| Conversation — User | Many-to-many | Through `conversation_participants` | Proposed |
| User — Notification | One-to-many | `notifications.user_id` | Proposed |

Choose every foreign key's delete/update action on purpose. Do not cascade-delete clinical, payment, KYC or audit records just because a user or profile is removed. Define account deactivation, retention and deletion policies before production.

---

## 6. Application-layer guidelines

### Layer responsibilities

| Layer | Responsibility | Must not do |
|---|---|---|
| Routes | Map HTTP method/path to middleware and controller | Contain business logic or database queries |
| Middleware | Authentication, authorization, request-level checks | Duplicate business rules across controllers |
| Controllers | Read request, call service, format HTTP response | Directly implement complex business logic or Sequelize queries |
| Validations | Validate request shape, types and allowed values | Replace database constraints or authorization checks |
| Services | Business rules and orchestration | Depend on Express `req`/`res` objects |
| Repositories | Sequelize queries and persistence operations | Generate HTTP responses or own business workflows |
| Models | Attributes, validations, associations and model-level behavior | Replace migrations or controller validation |
| Integrations | Encapsulate external APIs such as Khalti, email, video provider | Leak provider-specific details throughout the application |

### Authentication and authorization

- Hash passwords with bcrypt; never store or log plaintext passwords.
- Keep JWT secrets in environment variables and out of source control.
- Validate the `Bearer` authorization header and verify JWT signature and expiration.
- Keep access tokens short-lived; decide whether refresh-token rotation is needed.
- Authentication answers **who is making the request**; authorization answers **whether they may perform the action**.
- Enforce authorization on the server for every protected operation. Hiding a UI control is not authorization.
- Never accept `role`, `account_status`, `kyc_status` or other privileged fields directly from public registration input.
- Grant `DOCTOR` only through the approved KYC workflow; grant `ADMIN` only through a trusted administrative process.
- Check account status and relevant role/approval state when authorizing sensitive operations.
- Use generic login errors such as `Invalid email or password` to avoid revealing whether an email is registered.

### Database and transaction rules

- Every schema change must have an up/down migration and be tested against the development database.
- Keep model definitions and migrations consistent; `underscored: true` should map timestamps to `created_at` and `updated_at` in MySQL.
- Use Sequelize transactions for operations that must succeed or fail together, such as user creation plus default-role assignment.
- Use transactions and concurrency control for appointment booking to prevent double booking.
- Do not keep a database transaction open while waiting for an external HTTP/gRPC/payment provider response.
- Add indexes for foreign keys and frequently queried fields after considering query patterns.
- Avoid redundant fields and duplicated sources of truth.

### Healthcare data and privacy

- Treat KYC documents, prescriptions, consultation notes, medical history and meeting links as sensitive information.
- Apply least-privilege access and enforce patient/doctor ownership checks at the service layer.
- Store private documents outside the public web root; keep only a storage key/reference in MySQL.
- Do not expose private file paths, access tokens, passwords or full provider payloads in logs.
- Define retention, backup, access-audit and deletion policies before production deployment.
- Use UTC for event instants; use an explicit IANA timezone for recurring schedules and user-facing time display.
- Do not present symptom matching as a medical diagnosis. Emergency guidance and clinical escalation must be designed with qualified medical input.

### External integrations and background work

- Wrap external providers behind integration modules/adapters.
- Verify payment status server-side; do not trust a browser redirect as proof of payment.
- Make webhook and queue handlers idempotent because events may be delivered more than once.
- Add timeouts, bounded retries and failure handling for external calls.
- Process email and reminders asynchronously where appropriate; do not make core booking correctness depend solely on a notification being delivered.
- Never invent an external medicine API. Select and verify a provider before implementation.

### Testing and quality

- Test services and repositories separately where practical.
- Add integration tests for registration, login, authorization, KYC review, appointment booking and payment callbacks.
- Test negative cases: invalid input, missing token, invalid/expired token, insufficient role, suspended account and ownership violation.
- Test concurrency for appointment booking and idempotency for payment/webhook processing.
- Use a dedicated test database and clean up test data safely.
- Do not mark a feature `Completed` until its agreed test cases pass.

### Git and collaboration

- Use feature branches and meaningful commits.
- Do not force-push shared branches unless the team explicitly agrees and coordinates.
- Coordinate changes to `User`, `Role`, `UserRole`, shared migrations, `models/index.js`, `.proto` files and root configuration.
- Do not edit `node_modules` manually or commit it.
- Commit `package.json` and `package-lock.json`; ignore `node_modules/`, `.env`, private uploads, logs, coverage and generated build output.
- Provide `.env.example` with variable names and safe placeholders; never commit real secrets.
- Before merging, run relevant tests and review migration order and Protobuf compatibility.

---

## 7. Environment variables

Keep local secrets in the root `.env` file and keep that file out of Git. Maintain a `.env.example` with placeholder values.

Example variable names (values are examples/placeholders only):

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=telemedicine_users
DB_USER=root
DB_PASSWORD=replace_with_local_password
DB_DIALECT=mysql

# JWT
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=15m

# Other integrations: add only when the corresponding feature is configured
# KHALTI_SECRET_KEY=
# EMAIL_HOST=
# EMAIL_PORT=
# EMAIL_USER=
# EMAIL_PASSWORD=
# REDIS_URL=
```

Never use the example secrets in a deployed environment. Validate required environment variables at application startup so a missing secret or database setting fails with a clear configuration error.

---

## 8. Decisions to confirm before finalizing migrations

Resolved:

- ~~Confirm whether `is_email_verified` becomes a BOOLEAN with a separate `account_status` ENUM.~~ Done (see Section 3).
- ~~Inspect `Role.js`, `UserRole.js` and `models/index.js` before implementing RBAC.~~ Reviewed; see 4.1 and 4.1.7.
- ~~Decide the `ON DELETE` behaviour for `doctor_profiles.user_id`.~~ `RESTRICT` (migration `20261119120000`).

Still open:

1. Decide whether every new account gets the `PATIENT` role, and whether it also gets a `PatientProfile` automatically, in the same transaction.
2. Decide whether a user can hold both the `PATIENT` and `DOCTOR` roles at the same time.
3. Decide whether a doctor has one specialization (current `specialization_id`) or many (`doctor_specializations` join table).
4. Decide whether `user_roles` needs `assigned_by` and `assigned_at` for auditing.
5. Decide whether `patient_profiles.user_id` should also be `RESTRICT` instead of `CASCADE` once medical records reference patient profiles.
6. Check doctor license and qualification fields and KYC document types against the actual Nepal licensing workflow.
7. Confirm the supported consultation modes and appointment status transitions.
8. Confirm whether booking needs payment before confirmation, or allows a pending/unpaid reservation.
9. Choose the video provider and medicine data provider; do not assume either is decided.
10. Decide whether refresh tokens are needed, and define logout/revocation behaviour.
11. Confirm retention and deletion rules for medical, KYC, payment and audit records.

Do not create migrations for proposed fields until the project team has reviewed and approved the related decisions.

---

## 9. Immediate next actions

1. Each developer runs `npm run db:migrate` to apply `20261119120000-restrict-doctor-profile-user-delete.cjs`.
2. Registration: inside one transaction, create the user, assign the `PATIENT` role and create a `PatientProfile` (after decision 1).
3. Implement `authorizeRoles()` middleware: load roles from `user_roles`, or add them to the JWT and re-check them for sensitive actions.
4. Finish `updateProfile` and connect the HTTP server, routes and controllers (`GET`/`PUT` profile, register, login).
5. Add a specializations seeder.
6. Update the phase and task status tables whenever implementation or testing changes.

**Next development target:** Default role assignment at registration, then role-based authorization.
