import fs from 'node:fs';

// The first edition's HTML source is no longer present, so preserve its text
// directly from the generated PDF before replacing it with the expanded edition.
const oldPdf = fs.readFileSync('telemedicine-question-bank.pdf', 'latin1');
const oldLines = [...oldPdf.matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)].map((match) =>
  match[1].replace(/\\([\\()])/g, '$1'),
);
if (!oldLines.some((line) => line.includes('1. What is the API Gateway responsible for?'))) {
  throw new Error('Could not recover the existing question bank from the PDF.');
}
oldLines[1] = '218 Questions and Answers';

const additions = [
  [
    '8. Doctor packages and reviews',
    [
      [
        'Why does createDoctorPackage look up the doctor profile from user_id?',
        'The request identifies the logged-in account, while package ownership is stored against a doctor profile. Resolving the profile server-side prevents the caller from choosing another doctor’s profile ID.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'Why does package creation reject an existing package?',
        'The current product rule allows one package per doctor. It directs the doctor to update the existing package instead of creating a duplicate.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What status does a newly created package receive?',
        'The repository creates it with status PENDING so it can be reviewed before it appears in the approved-package listing.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What if I change new package status from PENDING to APPROVED?',
        'The package would bypass the review step and could become publicly visible without the admin approval flow.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What does updateDoctorPackageRecord do when no package exists?',
        'Inside a transaction it creates a PENDING package for that doctor, so the update operation can also initialize the package when none exists.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why can only APPROVED or REJECTED packages be updated?',
        'Those are reviewed states. Pending review is left unchanged to avoid modifying a submission while it is awaiting admin review; INACTIVE is likewise not accepted by this guard.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why does updating a package reset status to PENDING?',
        'Any content change requires a fresh review. The old rejection reason and reviewed_at timestamp are cleared because they refer to the previous version.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What happens if the doctor package row is locked during update?',
        'The transaction serializes concurrent updates to that doctor’s package, reducing the chance that two requests read the same old state and overwrite each other unpredictably.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why does deactivation require APPROVED status?',
        'Only an approved package can move through this deactivation path. Pending or rejected packages are not treated as active public offerings.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What is the difference between status and is_active in a package DTO?',
        'status represents the package review/lifecycle state, while is_active is a separate boolean field serialized by the DTO. Check model and migration rules before assuming they are interchangeable.',
        'services/doctor-service/src/utils/doctorDto.js; services/doctor-service/src/models/Doctor-Package.js',
      ],
      [
        'How does the public package-by-ID service avoid exposing unapproved packages?',
        'It calls the approved-package repository lookup, which filters status to APPROVED before returning a package.',
        'services/doctor-service/src/services/doctor.packages.js; services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why do package list results include the doctor profile?',
        'The repository eager-loads the doctor profile and optional specialization so the service can return a useful doctor/package card without a query for every package.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What does required: false on the specialization include mean?',
        'A package can still be returned even if the associated doctor profile has no matching specialization row; that nested association is optional.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why batch-load user information for packages?',
        'The service collects unique user IDs and calls getUserInfoBatch once, avoiding an individual user-service RPC for every package in a page.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What does the usersById Map improve?',
        'It indexes user records by ID so each package can attach its doctor’s user information with a fast lookup rather than scanning the full user array repeatedly.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What if user info is missing for a returned doctor profile?',
        'addUserInfoToPackages throws a not-found AppError instead of returning a package with incomplete doctor identity details.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'Why fetch review summaries and users with Promise.all?',
        'They are independent service/database lookups for the same package page, so they can run concurrently and reduce total waiting time.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What review value is used when a package has no summary?',
        'The service supplies a default summary with average 0 and total_reviews 0.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'Why deduplicate user IDs before getUserInfoBatch?',
        'A page may contain several packages belonging to the same doctor. Deduplication avoids requesting the same user information more than once.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What does reviewDoctorPackageRecord require before changing a package?',
        'It locks the package row and only allows review when its current status is PENDING; missing or already-reviewed packages are rejected.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why does a rejection save rejection_reason but approval clear it?',
        'The reason explains a rejected submission. An approved package should not retain an old rejection message.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why is package review notification wrapped in try/catch?',
        'A notification outage should not undo the admin’s package review decision. Notification delivery is best-effort in this service.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'What does getApprovedDoctorPackages add beyond the repository result?',
        'It enriches rows with user details and review summaries, then returns pagination metadata with the data array.',
        'services/doctor-service/src/services/doctor.packages.js',
      ],
      [
        'Why order package lists by created_at and then id?',
        'The second key makes ordering deterministic when multiple packages share the same creation timestamp, which helps keep pagination stable.',
        'services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'What is a risk of updating doctor package duration after availability was created?',
        'Availability slots are generated using the package duration. Changing duration changes slot boundaries and may affect existing bookings or invalidate cached availability, so related workflows must be considered.',
        'services/doctor-service/src/services/doctor.packages.js; services/doctor-service/src/services/doctor.availability.js',
      ],
    ],
  ],
  [
    '9. Routes, validation, and service boundaries',
    [
      [
        'Why validate request shape at the Gateway if the service also checks values?',
        'Gateway validation gives clients early, clear errors; domain checks remain necessary because internal callers may bypass the Gateway and rules depend on database state.',
        'gateway/src/validations/validation.middleware.js; services/*/src/services/',
      ],
      [
        'What is the difference between a route and a controller?',
        'The route composes method/path and middleware; the controller reads request data, invokes a service, and formats the HTTP response.',
        'gateway/src/routes/; gateway/src/controllers/',
      ],
      [
        'Why are route prefixes mounted in one place?',
        'gateway/src/app.js establishes a consistent API base path such as /api/v1/doctor-packages, independent of the router’s internal paths.',
        'gateway/src/app.js',
      ],
      [
        'What if a route has authenticateUser but no role authorization?',
        'Any valid token may pass that middleware. Resource-specific service checks can still deny access, but role-level access may be broader than intended.',
        'gateway/src/middlewares/auth.middleware.js; gateway/src/middlewares/authorize.middleware.js',
      ],
      [
        'Why should a Gateway controller avoid querying Sequelize directly?',
        'That would couple the HTTP layer to service-owned persistence and bypass the intended gRPC boundary and domain service rules.',
        'gateway/src/controllers/; gateway/src/grpc/clients/',
      ],
      [
        'What is the purpose of request schema files?',
        'They define expected request fields and validation constraints so malformed values can be rejected before controller/service work.',
        'gateway/src/schema/',
      ],
      [
        'Why does gRPC use numeric and string fields with explicit contracts?',
        'Protocol Buffers encode a stable cross-process schema; both caller and server need to agree on field numbers/types and method signatures.',
        'shared/proto/',
      ],
      [
        'What can happen if a proto field is renamed on only one side?',
        'The generated/dynamic contract and caller code may no longer agree, producing missing values or RPC serialization/compatibility errors.',
        'shared/proto/; gateway/src/grpc/clients/; services/*/src/grpc/handlers/',
      ],
      [
        'Why wrap callback gRPC calls in Promises?',
        'It lets service logic use async/await and ordinary try/catch instead of nesting callback control flow.',
        'services/doctor-service/src/services/doctor.packages.js; gateway/src/utils/callGrpc.js',
      ],
      [
        'Why should errors be translated at service boundaries?',
        'The caller speaks a different protocol: gRPC status errors need to become useful HTTP errors at the Gateway, while known application errors should retain their meaning.',
        'shared/utils/grpcErrorHandler.js; gateway/src/utils/forwardError.js',
      ],
      [
        'What should you check if Swagger displays an old contract?',
        'Inspect the OpenAPI document under gateway/src/docs and the Swagger mapping; the implementation route and schema may have changed independently of the documentation.',
        'gateway/src/config/swagger.js; gateway/src/docs/',
      ],
      [
        'Why is limit/offset validation important?',
        'It prevents malformed or excessive pagination values from generating invalid queries or unexpectedly large responses.',
        'gateway/src/validations/; services/chat_service/src/validators/chat.validator.js',
      ],
    ],
  ],
  [
    '10. More edge cases and “what if?” reasoning',
    [
      [
        'Why does findAvailabilityByDate run before checking overlaps?',
        'It avoids an overlap query when no availability row exists for that doctor/date; overlap only matters against ranges on that same date.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'What if updateAvailability excludes its own ID from the overlap query?',
        'The availability row would overlap with itself and a normal update could be rejected as a conflict.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'Why invalidate both old and new package cache keys when changing a package ID?',
        'The old package’s cached availability must stop showing the moved record, and the destination package’s cache must include it.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'What if a cache key omitted limit?',
        'A cached short page could be returned to a request for a longer page, or vice versa, so pagination results would be incorrect.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'Why use JSON.parse only after a cache hit?',
        'Redis stores serialized strings; a cache miss has no stored string to parse and instead computes a fresh object.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'What if cached JSON is corrupted?',
        'JSON.parse throws and the current read path does not catch it, so that request fails instead of falling back to recomputation.',
        'services/doctor-service/src/services/doctor.availability.js',
      ],
      [
        'Why check a slot against the doctor service and then lock in the user service?',
        'The first confirms the request matches the published schedule; the transactional lock protects against concurrent bookings that occur after that availability response was generated.',
        'services/user-service/src/services/finddoctoravailiability.service.js; services/user-service/src/repository/appointment.repo.js',
      ],
      [
        'What if two patients request overlapping but non-identical intervals?',
        'The repository’s strict start_time < requested end_time and end_time > requested start_time predicates detect the overlap and reject the second active reservation.',
        'services/user-service/src/repository/appointment.repo.js',
      ],
      [
        'Why only cancel appointments whose status is PENDING?',
        'Cleanup should not overwrite a booking that has already transitioned to CONFIRMED or another later state.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'Why does payment verification compare pidx before applying status?',
        'It ensures the provider lookup response belongs to the payment record being verified, rather than trusting a mismatched response.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'What if the provider reports an unknown status?',
        'The status map returns no internal state, and the service raises an unsupported-status error rather than guessing how to update payment or appointment state.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'Why check hold expiry again after the Khalti response arrives?',
        'The external payment request takes time. The appointment hold may expire while waiting, so the service avoids treating a late payment as a valid slot confirmation.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'What is the consequence of sending a socket event before persistence?',
        'A client could receive a chat message that is missing from history if the database write later fails. The current order persists before emitting.',
        'services/chat_service/src/services/chatMessageService.js; services/chat_service/src/sockets/chat.Socket.js',
      ],
      [
        'Why does chat:send not trust the appointment ID supplied by the client?',
        'It uses that ID only to locate the appointment; the chat service independently checks that the authenticated sender is actually a participant and the room is active.',
        'services/chat_service/src/services/chatMessageService.js; services/chat_service/src/services/chatRoomService.js',
      ],
      [
        'What if the user has multiple tabs open when a new socket connects?',
        'The socket middleware disconnects previous sockets for that user, so only the new connection remains active in that chat-service process.',
        'services/chat_service/src/sockets/middleware/socket.middleware.js',
      ],
      [
        'What if notification live push fails after database creation?',
        'The notification record has already been persisted. The RPC may report an error to the caller, but users can still retrieve the stored notification later.',
        'services/notification-service/src/services/notification.service.js',
      ],
      [
        'Why should a notification client not send sensitive medical details by default?',
        'Socket payloads may be displayed outside the app or logged by clients. The current emitter sends only title and type; sensitive content should require an explicit privacy design.',
        'services/chat_service/src/grpc/handlers/notificationHandlers.js; services/chat_service/src/sockets/notificationEmitter.js',
      ],
      [
        'Why does a review or auth flow catch notification errors but notification creation itself not?',
        'The originating domain treats push delivery as optional; notification service owns persistence and socket delivery and must report its own failures to its caller.',
        'services/auth-service/src/services/User.services.js; services/doctor-service/src/services/doctor.packages.js; services/notification-service/src/services/notification.service.js',
      ],
      [
        'What if a repository returns null after an update?',
        'The service should interpret that as a missing record or failed state change and return a domain error rather than pretending the update succeeded.',
        'services/doctor-service/src/services/doctor.availability.js; services/doctor-service/src/repositories/doctor.packages.js',
      ],
      [
        'Why do DTOs turn missing text values into empty strings?',
        'It gives API consumers predictable string fields instead of null/undefined values; the exact choice should match the API contract.',
        'services/doctor-service/src/utils/doctorDto.js; services/user-service/src/services/appointment.service.js',
      ],
      [
        'What if Number(value) receives a non-numeric package fee?',
        'It becomes NaN; the payment initialization path validates that the converted integer amount is safe and above the provider minimum before sending the request.',
        'services/payment-service/src/services/payment.service.js; services/doctor-service/src/utils/doctorDto.js',
      ],
      [
        'Why use Number.isSafeInteger for the provider amount?',
        'It ensures the rounded minor-unit amount is an integer that JavaScript can represent exactly, avoiding unsafe numeric values in payment requests.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'What if a patient profile lookup returns no row in payment history?',
        'The service raises a not-found error rather than returning an unfiltered history that could expose other patients’ payments.',
        'services/payment-service/src/services/payment.service.js',
      ],
      [
        'Why does getAppointmentById throw when the repository returns nothing?',
        'The service converts the repository’s null result into an explicit domain-level “Appointment not found” error for its handler to translate.',
        'services/user-service/src/services/appointment.service.js',
      ],
      [
        'What does the appointment DTO’s `if (!appointment) return null` protect?',
        'It makes the mapper safe when optional code paths pass a missing value; without it, property access on null would throw a TypeError.',
        'services/user-service/src/services/appointment.service.js',
      ],
      [
        'Why does toJSON run before mapping an ORM instance?',
        'It turns the Sequelize model into a plain object so the DTO reads defined fields without returning the model instance itself.',
        'services/user-service/src/services/appointment.service.js; services/doctor-service/src/utils/doctorDto.js',
      ],
    ],
  ],
];

const wrap = (line, width = 96) => {
  const words = line.split(/\s+/);
  const result = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    if (current && current.length + word.length + 1 > width) {
      result.push(current);
      current = word;
    } else current += (current ? ' ' : '') + word;
  }
  if (current) result.push(current);
  return result;
};
const ascii = (text) =>
  String(text)
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/·/g, '|')
    .replace(/[^\x20-\x7E]/g, '?');
const newLines = [];
let added = 0;
for (const [heading, questions] of additions) {
  newLines.push('', heading.toUpperCase(), '');
  for (const [question, answer, reference] of questions) {
    added++;
    newLines.push(...wrap(ascii(`${155 + added}. ${question}`)));
    newLines.push(...wrap(ascii(`Answer: ${answer}`)));
    newLines.push(...wrap(ascii(`Code: ${reference}`)), '');
  }
}
if (added !== 63) throw new Error(`Expected 63 new questions, received ${added}`);
const theory = [
  'THEORY: HOW THE PROJECT FITS TOGETHER',
  '',
  'This repository is a backend-first telemedicine platform. The folders divide the work by domain, while the Gateway gives the frontend one HTTP API. The services communicate over gRPC for internal requests. Sequelize models and migrations describe data stored in MySQL; Redis is used to cache generated doctor availability.',
  '',
  'GATEWAY — gateway/',
  'The Express Gateway is the frontend entry point. It mounts versioned REST routes, parses JSON and cookies, validates requests, runs authentication/authorization middleware, and serves Swagger documentation. Controllers call Gateway service/client helpers; those helpers send gRPC requests to backend services and translate errors back to HTTP responses. The Gateway does not own the business data models.',
  '',
  'AUTH SERVICE — services/auth-service/',
  'This service handles account registration, login, password hashing, access-token creation, refresh-token storage/rotation checks, and logout/revocation. It can ask the notification service to create account-related notifications. The Gateway verifies access tokens on protected HTTP requests; chat_service separately verifies socket handshake tokens.',
  '',
  'USER SERVICE — services/user-service/',
  'This service owns patient-facing user profile and appointment operations. Its booking workflow looks up the patient profile, asks doctor_service for generated package slots, creates a temporary appointment hold through a transaction, then asks payment_service to initialize payment. The repository layer performs the appointment database queries.',
  '',
  'DOCTOR SERVICE — services/doctor-service/',
  'This service manages doctor profiles and applications, specializations, doctor packages, package reviews, and doctor availability. It checks doctor ownership and package state, generates time slots from availability ranges and package duration, and uses Redis to cache package availability briefly. Writes to availability invalidate relevant cache keys.',
  '',
  'PAYMENT SERVICE — services/payment-service/',
  'This service integrates with Khalti ePayment. It verifies that a patient owns a pending appointment, initializes a payment while the hold is valid, stores provider identifiers and response details, and verifies payment status through Khalti lookup. A successful payment confirms the appointment only if its hold has not expired; that path also creates the appointment chat room.',
  '',
  'CHAT SERVICE — services/chat_service/',
  'This service combines gRPC handlers and a Socket.IO server. It authenticates socket connections, checks that a user is the patient or doctor for an appointment, manages appointment chat-room states, persists messages, returns chat history, and broadcasts new messages to the other room participants. Chat access is restricted to a confirmed appointment and its active time window.',
  '',
  'NOTIFICATION SERVICE — services/notification-service/',
  'This service persists notifications, lists them for the owning user, and marks unread notifications as read. After saving a notification it calls chat_service over gRPC, which emits a real-time notification event to that user’s connected sockets. Offline users can still retrieve the saved notification later.',
  '',
  'SHARED CODE AND MIGRATIONS — shared/ and migrations/',
  'shared/ contains common database configuration, protobuf contracts, error helpers, and pagination utilities used across services. migrations/ contains ordered schema changes and seeders. Migrations define the database shape; runtime services use Sequelize models and repository queries to work with it.',
  '',
  'HOW THE MAIN FLOWS CONNECT',
  'Appointment: patient sends an HTTP request to the Gateway; user_service confirms the requested generated slot and creates a five-minute PENDING hold; payment_service initiates Khalti. The transactional overlap check protects against two patients holding overlapping times.',
  'Payment: the client returns with a provider payment identifier; payment_service asks Khalti to verify it, checks the provider amount and identifier against stored values, then updates payment and appointment together. A valid successful payment changes the appointment to CONFIRMED and creates a scheduled chat room.',
  'Chat: a participant connects with a valid token, joins the appointment room when it is ACTIVE, and sends a message. The service validates and saves the message before broadcasting it. Appointment status and Nepal-local appointment times govern when the room can start and end.',
  'Notifications: a backend service calls notification_service over gRPC; the notification is saved first; notification_service then asks chat_service to push a socket event to connected devices. The database record remains available even when no socket is online.',
  '',
  'A useful code-reading path is: Gateway route → controller → Gateway gRPC client → service gRPC handler → domain service → repository/model. For real-time behavior, follow the Socket.IO event handler into its service and then the repository. The questions that follow use these current code paths and point to files for closer inspection.',
];
const theoryLines = theory.flatMap((line) => (line ? wrap(ascii(line)) : ['']));
const firstSection = oldLines.indexOf('1. SYSTEM MAP AND API GATEWAY');
if (firstSection < 0)
  throw new Error('Could not locate the first question section in the existing PDF.');
oldLines.splice(firstSection, 0, ...theoryLines, '');
const lines = [...oldLines, ...newLines];

const pageLines = 57;
const pages = [];
for (let index = 0; index < lines.length; index += pageLines)
  pages.push(lines.slice(index, index + pageLines));
const objects = [];
const addObject = (body) => {
  objects.push(body);
  return objects.length;
};
addObject('<< /Type /Catalog /Pages 2 0 R >>');
addObject('');
addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
const pageIds = [];
for (const page of pages) {
  const commands = ['BT', '/F1 9 Tf', '48 800 Td', '12 TL'];
  page.forEach((line, index) => {
    if (index) commands.push('T*');
    commands.push(
      `(${line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')}) Tj`,
    );
  });
  commands.push('ET');
  const stream = commands.join('\n');
  const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  pageIds.push(
    addObject(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`,
    ),
  );
}
objects[1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`;
let pdf = '%PDF-1.4\n';
const offsets = [0];
objects.forEach((body, index) => {
  offsets.push(Buffer.byteLength(pdf, 'ascii'));
  pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
});
const xrefOffset = Buffer.byteLength(pdf, 'ascii');
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (let index = 1; index < offsets.length; index++)
  pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
fs.writeFileSync('telemedicine-question-bank.pdf', Buffer.from(pdf, 'ascii'));

const htmlLines = lines
  .map(
    (line) =>
      `<div>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') || '&nbsp;'}</div>`,
  )
  .join('\n');
fs.writeFileSync(
  'telemedicine-question-bank.html',
  `<!doctype html><html><head><meta charset="utf-8"><title>Telemedicine Platform - 218 Questions and Answers</title><style>body{font:10pt/1.45 Arial,sans-serif;max-width:800px;margin:32px auto;color:#182433}div{white-space:pre-wrap;min-height:.8em}</style></head><body>${htmlLines}</body></html>`,
);
console.log(`Created PDF with ${155 + added} questions across ${pages.length} pages.`);
