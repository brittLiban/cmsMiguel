# Book Platform

Self-hosted book commerce platform for selling digital books and optional physical inventory.

The stack is designed as a Dockerized modular monolith:
- `Next.js` App Router frontend
- `Fastify` API
- `PostgreSQL`
- `MinIO`
- `Redis`
- `Nginx`
- `Docker Compose`

This repository currently includes a working MVP foundation with storefront, session auth, password reset, admin operations, file uploads, checkout flow, secure digital delivery, Stripe-capable payment abstraction, browser E2E coverage, and a full local Docker stack.

## Features

Public/customer:
- Homepage and catalog
- Book detail pages
- Registration and login
- Password reset
- Cart and checkout
- Account orders view
- Secure digital download access

Admin:
- Admin login via the same auth system
- Book create, update, publish, and unpublish APIs
- Cover and PDF upload flow backed by MinIO
- Order list and fulfillment action
- Customer list
- Dashboard stats
- Audit logging for admin mutations

Platform:
- DB-backed cookie sessions
- SMTP-backed email service
- Payment gateway abstraction with `stub` and `stripe` implementations
- Dockerized infrastructure
- Seeded admin bootstrap
- Health checks and smoke test
- Playwright browser happy-path test

## Status

Implemented and verified:
- `npm run build`
- `npm run test --workspace @book-platform/api`
- `npm run test:e2e`
- `docker compose -f infra/docker/docker-compose.yml up --build -d`

Still worth improving before a real production launch:
- richer frontend UX and validation messaging
- broader browser E2E coverage
- stronger backup/restore automation
- live Stripe verification with real credentials
- CSRF/rate-limit hardening pass for internet exposure

## Repository Layout

- `apps/web`: Next.js storefront, account area, and admin UI
- `apps/api`: Fastify API, Prisma schema, business modules, tests
- `packages/types`: shared package for cross-app types
- `infra/nginx`: reverse proxy config
- `infra/docker`: compose stack and smoke test
- `tests/e2e`: Playwright browser coverage
- `docs`: architecture, operations, and testing notes

## Quick Start

### 1. Install dependencies

```powershell
npm install
```

### 2. Start the stack

```powershell
docker compose -f infra/docker/docker-compose.yml up --build -d
```

### 3. Open the app

- App: `http://localhost:8080`
- API health: `http://localhost:8080/api/health`

### 4. Log in as the seeded admin

- Email: `admin@example.com`
- Password: `change-me-now`

Change those values before any shared or production deployment.

## Common Commands

```powershell
npm run build
npm run test --workspace @book-platform/api
npm run test:e2e
powershell -ExecutionPolicy Bypass -File infra\docker\smoke-test.ps1
docker compose -f infra/docker/docker-compose.yml down
docker compose -f infra/docker/docker-compose.yml down -v
```

## Environment

Use [.env.example](C:\Users\liban\Documents\cmsMiguel\.env.example) as the baseline.

Important variables:
- Auth/session: `SESSION_SECRET`, `COOKIE_DOMAIN`
- Database: `DATABASE_URL`, `DIRECT_DATABASE_URL`
- Storage: `MINIO_*`
- Email: `SMTP_*`
- Admin bootstrap: `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- Payments: `PAYMENT_PROVIDER`, `STRIPE_*`

## Docker Services

The local stack includes:
- `nginx`: single public entrypoint on `8080`
- `web`: Next.js app
- `api`: Fastify service
- `postgres`: relational database
- `minio`: S3-compatible object storage
- `minio-init`: creates private storage buckets
- `redis`: cache/session/queue support
- `mailpit`: local SMTP sink

## Payments

Default mode uses the stub provider:

```env
PAYMENT_PROVIDER=stub
```

To enable Stripe:

```env
PAYMENT_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SUCCESS_URL=http://localhost:8080/account/orders
STRIPE_CANCEL_URL=http://localhost:8080/checkout
```

Webhook target:

```text
POST /api/payments/webhook/stripe
```

Local Stripe forwarding target:

```text
http://localhost:8080/api/payments/webhook/stripe
```

## Documentation

- [Architecture](C:\Users\liban\Documents\cmsMiguel\docs\architecture.md)
- [Operations](C:\Users\liban\Documents\cmsMiguel\docs\operations.md)
- [Testing](C:\Users\liban\Documents\cmsMiguel\docs\testing.md)

## Production Notes

- Replace every default secret and password
- Put TLS in front of Nginx
- Restrict infrastructure exposure to the app port only
- Keep MinIO buckets private
- Use real SMTP credentials
- Run Postgres and MinIO backups externally
- Rotate admin bootstrap credentials after first use
- Validate Stripe webhook configuration before enabling live payments
