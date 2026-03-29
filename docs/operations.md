# Operations

## Local Startup

Start the stack:

```powershell
docker compose -f infra/docker/docker-compose.yml up --build -d
```

Stop the stack:

```powershell
docker compose -f infra/docker/docker-compose.yml down
```

Destroy data volumes:

```powershell
docker compose -f infra/docker/docker-compose.yml down -v
```

## Service Endpoints

- App: `http://localhost:8080`
- API health: `http://localhost:8080/api/health`
- API readiness: `http://localhost:8080/api/ready`

`mailpit` is included for local SMTP testing but is not exposed publicly by default in the compose file.

## Seeded Admin

The API boot process seeds an admin account when these variables are present:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Default development values:
- `admin@example.com`
- `change-me-now`

Replace them before production use.

## Configuration Groups

### Application

- `NODE_ENV`
- `APP_HOST`
- `PORT`
- `NEXT_PUBLIC_APP_URL`

### Database

- `DATABASE_URL`
- `DIRECT_DATABASE_URL`

### Sessions

- `SESSION_SECRET`
- `COOKIE_DOMAIN`

### Storage

- `MINIO_ENDPOINT`
- `MINIO_PORT`
- `MINIO_USE_SSL`
- `MINIO_ACCESS_KEY`
- `MINIO_SECRET_KEY`
- `MINIO_COVER_BUCKET`
- `MINIO_BOOK_BUCKET`

### Email

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`

### Payments

- `PAYMENT_PROVIDER`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_SUCCESS_URL`
- `STRIPE_CANCEL_URL`

## Deployment Notes

- Only `nginx` should publish a public port.
- Keep PostgreSQL, Redis, and MinIO internal to the Docker network.
- Keep MinIO buckets private.
- Put TLS termination in front of Nginx or extend Nginx for TLS.
- Persist the Postgres and MinIO named volumes.
- Monitor the health endpoints and container health checks.

## Backups

Minimum production backup plan:
- daily Postgres dump
- regular snapshot of MinIO object data
- off-host storage for both

The current repo documents operations but does not yet automate backup jobs.

## Stripe

For local Stripe testing:
1. set `PAYMENT_PROVIDER=stripe`
2. provide `STRIPE_SECRET_KEY`
3. provide `STRIPE_WEBHOOK_SECRET`
4. forward Stripe events to `http://localhost:8080/api/payments/webhook/stripe`

Until Stripe is enabled, the `stub` provider is the default.

## Smoke Test

Run:

```powershell
powershell -ExecutionPolicy Bypass -File infra\docker\smoke-test.ps1
```

This validates:
- storefront availability
- API health route
- admin login
- admin stats access
