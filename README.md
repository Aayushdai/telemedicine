# Telemedicine Platform

Backend-first telemedicine platform connecting patients with doctors for online consultations, appointments, payments, prescriptions, and medical-record management.

> **Document purpose:** This README is the project's working source of truth for development phases, database design, model attributes, architecture decisions, and implementation guidelines. Update it whenever a model, relationship, API contract, or phase status changes.
>
> **Schema status:** The model catalogue below is the proposed target design, not a statement that every model or field has already been implemented. Only the `User` fields explicitly shown under **Current implementation** are confirmed from the code shared so far. Review and approve the proposed schema before creating migrations.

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
| Sequelize/MySQL connection | Completed previously | Database connection was tested successfully. |
| User model and initial migration | Implemented | Timestamp column naming was corrected to match `underscored: true`. |
| User repository | Implemented and tested | Repository methods were exercised against the database. |
| User registration | Implemented and tested | Duplicate-email check and bcrypt password hashing were tested. |
| User login | Implemented and tested | Password comparison and JWT generation succeeded. |
| JWT authentication middleware | Implemented | Middleware checks bearer token and verifies JWT. |
| Authentication middleware tests | Pending confirmation | A Supertest test script was prepared; record the result after running it. |
| Role and UserRole models | Files exist; review pending | Definitions and associations still need inspection before RBAC implementation. |
| Role-based authorization | Not started | Implement after reviewing `Role`, `UserRole`, and model associations. |
| Email verification | Not started | Token workflow and meaning of the existing verification field need agreement. |
| Password recovery/change | Not started | Reset-token lifecycle and email delivery are pending. |
| User profile operations | Not started | Read/update profile endpoints and validation are pending. |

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

### Important existing `User` field decision

The `User.js` shared so far contains:

```javascript
is_email_verified: {
    type: DataTypes.ENUM("ACTIVE", "INACTIVE", "SUSPENDED"),
    defaultValue: "ACTIVE"
}
```

The values `ACTIVE`, `INACTIVE`, and `SUSPENDED` describe an **account status**, not whether an email address has been verified. The recommended target design separates these concepts:

- `is_email_verified`: `BOOLEAN`, `NOT NULL`, default `false`.
- `account_status`: `ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`, `NOT NULL`, default `ACTIVE`.

This is a proposed correction, not an applied change. Confirm it before creating a migration or changing existing data. Do not use an `account_status` check in application code until the column exists.

### Role design decision

The model directory already contains `Role.js` and `UserRole.js`. The intended design is relational RBAC:

- `users` stores the user's identity and credentials.
- `roles` stores available roles such as `PATIENT`, `DOCTOR`, and `ADMIN`.
- `user_roles` connects users to roles.
- A user may have more than one role if the product rules allow it.

Do **not** add a duplicate `role` ENUM to `users` unless the team deliberately replaces the relational RBAC design. Public registration must never allow a client to choose `ADMIN` or `DOCTOR`. A Doctor role is assigned only after the approved KYC workflow. Admin assignment must be restricted to a trusted administrative process.

---

## 4. Proposed database model catalogue

This section predefines the target model attributes for planning. It is a design proposal to review with both developers. Existing model files do not mean all listed fields, migrations, constraints or associations are already implemented.

### 4.1 Identity and access management

#### `User` — table: `users`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `first_name` | `STRING(100)` | Required |
| `last_name` | `STRING(100)` | Required |
| `email` | `STRING(150)` | Required, unique, valid email |
| `phone_number` | `STRING(20)` | Nullable; **not unique** |
| `password` | `STRING(255)` | Required; bcrypt hash only, never plaintext |
| `is_email_verified` | `BOOLEAN` | Proposed: required, default `false`; confirm migration from current ENUM field |
| `account_status` | `ENUM('ACTIVE','INACTIVE','SUSPENDED')` | Proposed: required, default `ACTIVE`; represents account state |
| `created_at` | `DATE` | Sequelize timestamp |
| `updated_at` | `DATE` | Sequelize timestamp |

**Current implementation versus proposal:** The current model has `is_email_verified` as an ENUM with `ACTIVE`, `INACTIVE`, `SUSPENDED`; it does not yet have a confirmed `account_status` field. The two-field design above requires an agreed migration.

#### `Role` — table: `roles`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `name` | `STRING(30)` | Required, unique; seeded values: `PATIENT`, `DOCTOR`, `ADMIN` |
| `description` | `STRING(255)` | Nullable description of the role |
| `created_at` | `DATE` | Sequelize timestamp |
| `updated_at` | `DATE` | Sequelize timestamp |

#### `UserRole` — table: `user_roles`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required FK to `users.id` |
| `role_id` | `INTEGER` | Required FK to `roles.id` |
| `assigned_by` | `INTEGER` | Nullable FK to `users.id`; actor who assigned the role |
| `assigned_at` | `DATE` | Required; assignment time |
| `created_at` | `DATE` | Sequelize timestamp if enabled |
| `updated_at` | `DATE` | Sequelize timestamp if enabled |

Constraints: unique composite index on (`user_id`, `role_id`). Use foreign-key constraints. Decide whether role removal needs a separate audit-history table; deleting an assignment should not erase required audit evidence.

#### `PatientProfile` — table: `patient_profiles`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required, unique FK to `users.id` (one profile per user) |
| `date_of_birth` | `DATEONLY` | Nullable |
| `gender` | `STRING(30)` | Nullable; avoid a restrictive ENUM unless requirements settle the allowed values |
| `blood_group` | `STRING(5)` | Nullable |
| `address` | `STRING(255)` | Nullable |
| `emergency_contact_name` | `STRING(120)` | Nullable |
| `emergency_contact_phone` | `STRING(20)` | Nullable |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

Keep medical diagnoses, consultations and detailed health records out of the basic profile table.

#### `DoctorProfile` — table: `doctor_profiles`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `user_id` | `INTEGER` | Required, unique FK to `users.id` |
| `license_number` | `STRING(100)` | Required, unique after confirming regulator/licensing rules |
| `qualification` | `STRING(255)` | Required or nullable according to application requirements |
| `experience_years` | `INTEGER` | Nullable; must be non-negative |
| `bio` | `TEXT` | Nullable profile description |
| `consultation_fee` | `DECIMAL(10,2)` | Required before accepting paid bookings; non-negative; currency documented as NPR |
| `kyc_status` | `ENUM('NOT_SUBMITTED','PENDING','APPROVED','REJECTED')` | Required, default `NOT_SUBMITTED` |
| `approved_by` | `INTEGER` | Nullable FK to `users.id` (admin reviewer) |
| `approved_at` | `DATE` | Nullable |
| `rejection_reason` | `TEXT` | Nullable; required when rejected, subject to validation |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

The `DOCTOR` role must not be granted merely because a doctor profile exists. Role assignment follows the approved KYC workflow.

#### `Specialization` — table: `specializations`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `name` | `STRING(100)` | Required, unique |
| `description` | `TEXT` | Nullable |
| `is_active` | `BOOLEAN` | Required, default `true` |
| `created_at` / `updated_at` | `DATE` | Sequelize timestamps |

#### `DoctorSpecialization` — table: `doctor_specializations`

| Attribute | Sequelize type | Constraints / purpose |
|---|---|---|
| `id` | `INTEGER` | Primary key, auto-increment |
| `doctor_profile_id` | `INTEGER` | Required FK to `doctor_profiles.id` |
| `specialization_id` | `INTEGER` | Required FK to `specializations.id` |
| `created_at` / `updated_at` | `DATE` | Optional timestamps |

Constraint: unique composite index on (`doctor_profile_id`, `specialization_id`). This permits one doctor to have multiple specializations and one specialization to belong to multiple doctors.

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

### 4.2 Doctor availability and appointment management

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

### 4.3 Payments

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

### 4.4 Consultation and medical records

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

### 4.5 Reviews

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

### 4.6 Authentication tokens and account security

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

### 4.7 Messaging and notifications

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

### 4.8 Optional medicine catalogue and audit log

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

| Relationship | Cardinality | Implementation |
|---|---|---|
| User — PatientProfile | One-to-zero/one | `patient_profiles.user_id` unique FK |
| User — DoctorProfile | One-to-zero/one | `doctor_profiles.user_id` unique FK |
| User — Role | Many-to-many | Through `user_roles` |
| User — UserRole | One-to-many | `user_roles.user_id` |
| Role — UserRole | One-to-many | `user_roles.role_id` |
| DoctorProfile — Specialization | Many-to-many | Through `doctor_specializations` |
| DoctorProfile — DoctorKycDocument | One-to-many | `doctor_kyc_documents.doctor_profile_id` |
| DoctorProfile — DoctorAvailability | One-to-many | `doctor_availabilities.doctor_profile_id` |
| PatientProfile — Appointment | One-to-many | `appointments.patient_profile_id` |
| DoctorProfile — Appointment | One-to-many | `appointments.doctor_profile_id` |
| Appointment — Payment | One-to-many | Allows payment attempts; confirm business rule |
| Appointment — Consultation | One-to-zero/one | `consultations.appointment_id` unique |
| Consultation — Prescription | One-to-many | `prescriptions.consultation_id` |
| Prescription — PrescriptionItem | One-to-many | `prescription_items.prescription_id` |
| PatientProfile — MedicalHistory | One-to-many | `medical_histories.patient_profile_id` |
| Appointment — Review | One-to-zero/one | `reviews.appointment_id` unique |
| Conversation — Message | One-to-many | `messages.conversation_id` |
| Conversation — User | Many-to-many | Through `conversation_participants` |
| User — Notification | One-to-many | `notifications.user_id` |

All foreign-key delete/update actions must be selected deliberately. Do not cascade-delete clinical, payment, KYC or audit records merely because a user profile is removed. Define account deactivation, retention and deletion policies before production.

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

These are open design decisions, not settled facts:

1. Confirm whether `is_email_verified` will become a BOOLEAN and whether a separate `account_status` ENUM will be added.
2. Inspect the actual `Role.js`, `UserRole.js` and `models/index.js` definitions and associations before implementing RBAC.
3. Decide whether every new account receives the `PATIENT` role and whether it receives a `PatientProfile` automatically.
4. Decide whether a user can hold both `PATIENT` and `DOCTOR` roles simultaneously.
5. Confirm doctor license/qualification fields and KYC document types against the actual Nepal licensing workflow.
6. Confirm supported consultation modes and appointment status transitions.
7. Confirm whether appointment booking requires payment before confirmation or allows a pending/unpaid reservation.
8. Select the video provider and medicine data provider; do not assume either provider is finalized.
9. Decide whether refresh tokens are required and define logout/revocation behavior.
10. Confirm retention and deletion rules for medical, KYC, payment and audit records.

Do not create migrations for proposed fields until the relevant decisions have been reviewed and approved by the project team.

---

## 9. Immediate next actions

1. Review the current `User.js`, `Role.js`, `UserRole.js`, `PatientProfile.js`, `DoctorProfile.js`, `Specialization.js` and `models/index.js` implementations.
2. Compare the current models and migrations with the proposed catalogue in this README.
3. Agree on the Phase 1 identity/RBAC schema and any corrections to the existing `User` model.
4. Update the model catalogue and relationship table with the agreed design.
5. Create and run migrations only after the schema has been approved.
6. Implement and test role assignment and `authorizeRoles()` middleware.
7. Update the phase/task status tables whenever implementation or testing changes.

**Next development target:** Finalize the Phase 1 identity and RBAC schema, then implement role-based authorization using the existing relational `Role` and `UserRole` design.
