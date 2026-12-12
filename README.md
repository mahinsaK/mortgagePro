# MortgagePro

MortgagePro is a Next.js application for managing a small lending operation end to end. It brings together borrower records, loans, repayments, collector workflows, SMS notifications, and analytics in one portal.

## Live Demo

Explore the deployed lender workspace at
[mortgage-pro-five.vercel.app](https://mortgage-pro-five.vercel.app/auth/login).

| Field | Demo credential |
| --- | --- |
| Email | `sample@gmail.com` |
| Password | `sample@123` |

This is a shared demonstration account. Its records may be changed by other
visitors. Do not enter real personal, borrower, or financial information.

## What It Does

- Manages lenders, borrowers, collectors, loans, and payments in Appwrite.
- Supports lender, collector, and borrower dashboard views.
- Sends SMS notifications through the TextLK API.
- Provides username-based collector login and QR loan lookup flows.
- Includes export endpoints for borrowers and payments.

## Project Structure

- `src/app` - App Router pages, layouts, and route handlers.
- `src/features` - feature-specific UI, domain logic, and server actions/services.
- `src/components` - shared UI, layouts, forms, and providers.
- `src/server` - shared Appwrite clients, session handling, tenant enforcement, and server utilities.
- `src/shared` - cross-feature validation and types.
- `src/lib` and `src/styles` - shared client utilities and global styles.
- `docs/backend` - architecture and Appwrite documentation.
- `scripts` - Appwrite setup and demo data seeding scripts.

See [application structure](docs/architecture.md) for ownership and route boundaries.

## Key Routes

- `/auth/login` - lender sign-in.
- `/auth/register` - account registration.
- `/auth/password-reset` - password recovery.
- `/collector/login` - collector username and password sign-in.
- `/collector/scan` - camera-based QR workflow with a payment-details popup and daily/custom amount entry.
- `/dashboard/*` - role-specific dashboards.
- `/borrowers` - borrower management.
- `/loans` - loan management.
- `/payments` - payment recording and review.
- `/notifications` - notification activity.
- `/sms` - SMS tooling.
- `/analytics` - operational reporting.
- `/settings` - application settings.

## Requirements

- Node.js 20 or newer.
- An Appwrite project with the database and collections configured.
- A TextLK API token for SMS sending.

## Getting Started

For a complete new-computer and new-Appwrite-project walkthrough, follow
[`SETUP.md`](./SETUP.md).

Before any pilot release, follow the automated and manual gate in
[`TESTING.md`](./TESTING.md).

For a concise overview of tenant isolation, session protection, payment
integrity, security testing, and known limitations, see
[`SECURITY.md`](./SECURITY.md).

1. Install dependencies.

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in the required secrets.

3. Start the development server.

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Environment Variables

The app expects these core variables in `.env.local`:

- `APPWRITE_RUNTIME_API_KEY` - server-only application key with user, session, and document runtime scopes.
- `APPWRITE_SETUP_API_KEY` - local-only administration key used by setup, seed, and permission commands; do not add this key to Vercel.
- `COLLECTOR_SESSION_SECRET` - a dedicated random secret containing at least 32 bytes; active collector sessions renew for up to 90 days.
- `AUTH_SECURITY_CONTROLS_ENABLED` - optional feature switch. It defaults to `false`, which performs no authentication rate-limit or security-event database operations.
- `SECURITY_MONITORING_SECRET` - required only when `AUTH_SECURITY_CONTROLS_ENABLED=true`; it hashes login identifiers and IP addresses before storage.
- `APP_BASE_URL` - fixed application origin used for authentication callbacks, such as `http://localhost:3000` locally and the canonical HTTPS URL in production.
- `APPWRITE_AUTH_RATE_LIMITS_COLLECTION_ID` - server-only shared authentication counter collection (default `auth_rate_limits`).
- `APPWRITE_SECURITY_EVENTS_COLLECTION_ID` - server-only sanitized security-event collection (default `security_events`).
- `APPWRITE_SMS_ACCOUNTS_COLLECTION_ID` - lender SMS quota/account collection.
- `APPWRITE_SMS_SENDER_REQUESTS_COLLECTION_ID` - sender approval requests.
- `APPWRITE_SMS_TEMPLATES_COLLECTION_ID` - lender-owned message templates.
- `APPWRITE_SMS_MONTHLY_USAGE_COLLECTION_ID` - monthly quota counters.
- `APPWRITE_SMS_SEND_LOGS_COLLECTION_ID` - sanitized batch summaries.
- `NEXT_PUBLIC_APPWRITE_ENDPOINT`
- `NEXT_PUBLIC_APPWRITE_PROJECT_ID`
- `NEXT_PUBLIC_APPWRITE_DATABASE_ID`
- `NEXT_PUBLIC_APPWRITE_LENDERS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_BORROWERS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_COLLECTORS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_LOANS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_PAYMENTS_COLLECTION_ID`
- `TEXTLK_API_TOKEN`
- `TEXTLK_API_URL`
- `DEMO_LENDER_EMAIL`
- `DEMO_LENDER_PASSWORD`
- `DEMO_SECOND_LENDER_EMAIL`
- `DEMO_SECOND_LENDER_PASSWORD`
- `DEMO_COLLECTOR_ID`
- `DEMO_COLLECTOR_PASSWORD`
- `DEMO_SECOND_COLLECTOR_ID`
- `DEMO_SECOND_COLLECTOR_PASSWORD`

Google lender login also requires the Google provider to be enabled in the
Appwrite console. The Google client secret is stored in Appwrite, not in this
project's environment variables. See `docs/backend/modules/auth.md` for the
complete setup procedure.

## Appwrite Setup

Create the database, collections, attributes, and indexes with:

```bash
npm run appwrite:setup
npm run appwrite:auth:configure
```

You can also run the schema steps separately:

```bash
npm run appwrite:tables
npm run appwrite:indexes
```

To load demo lenders, collectors, borrowers, loans, and payments, run:

```bash
npm run appwrite:seed
```

Demo lender logins:

- `demo.northstar@mortgagepro.local` / `DemoPassword123!`
- `demo.rivercity@mortgagepro.local` / `RiverDemo123!`

Demo collector logins:

- `seed_collector_jordan` / `CollectorPass123!`
- `seed_collector_maya` / `MayaCollect123!`
- `seed_collector_nina` / `NinaCollect123!`

The table script creates or reconciles the five core collections, two optional
security collections, and five SMS collections. All have empty client
permissions and `documentSecurity` disabled. Database access is server-only.

Inspect collection permission metadata without changing it:

```bash
npm run appwrite:permissions:check
```

Save the existing metadata locally, apply deny-by-default permissions, and verify the result:

```bash
npm run appwrite:permissions:apply
```

## Available Scripts

- `npm run dev` - start the development server.
- `npm run build` - build the production app.
- `npm run start` - start the production server.
- `npm run lint` - run ESLint.
- `npm run test` - run the Vitest test suite.
- `npm run test:coverage` - run the enforced backend coverage gate.
- `npm run test:e2e:public` - run safe public browser and mobile checks.
- `npm run test:e2e` - run the guarded dedicated-project browser suite.
- `npm run test:release` - run the local non-provider release gate.
- `npm run appwrite:setup` - create Appwrite collections, attributes, and indexes.
- `npm run appwrite:tables` - create Appwrite database, collections, and attributes.
- `npm run appwrite:indexes` - create Appwrite collection indexes.
- `npm run appwrite:seed` - seed the demo Appwrite data only.
- `npm run appwrite:permissions:check` - inspect collection permission metadata without changing it.
- `npm run appwrite:permissions:apply` - back up, harden, and verify collection permissions.
- `npm run appwrite:isolation:verify` - verify normal-session CRUD denial and runtime-key CRUD using throwaway records.
- `npm run security:report -- --hours 24` - print aggregate security-event counts without identities or IP addresses.
- `npm run security:cleanup` - delete rate-limit state older than 7 days and security events older than 90 days.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Appwrite
- Tailwind CSS 4
- Radix UI
- Lucide icons

## Notes

- The root route shows the public lender landing page to anonymous visitors and routes authenticated lenders and collectors to their workspaces.
- The portal layout requires an authenticated lender session before rendering protected routes.
- Keep secrets out of version control and store them only in local environment files.
