# Architecture

## System Shape

The application is implemented as a modular monolith with a separate frontend and backend:
- `apps/web`: user-facing and admin-facing Next.js app
- `apps/api`: Fastify backend containing domain logic and integrations

This keeps the deployment simple while preserving clean internal module boundaries.

## Request Flow

1. Browser requests arrive at `nginx`.
2. Requests for `/api/*` are proxied to the Fastify API.
3. All other requests are proxied to the Next.js app.
4. The frontend performs server-side or browser-side API requests.
5. The API persists state in PostgreSQL.
6. File metadata lives in PostgreSQL while file binaries live in MinIO.
7. Email is sent through SMTP.
8. Payments go through the payment gateway abstraction.

## Containers

- `nginx`: reverse proxy, single ingress point
- `web`: Next.js runtime
- `api`: Fastify runtime
- `postgres`: primary relational datastore
- `minio`: object storage
- `minio-init`: bucket bootstrap
- `redis`: supporting infrastructure
- `mailpit`: local SMTP sink in development

## Backend Module Boundaries

- `auth`: registration, login, logout, session lifecycle, password reset
- `books`: public catalog and admin book management
- `storage`: MinIO-backed uploads and signed access
- `cart`: cart state and totals
- `orders`: checkout and order persistence
- `payments`: gateway abstraction and Stripe integration
- `downloads`: purchase entitlement checks and delivery access
- `admin`: stats, customers, orders, fulfillment
- `email`: order confirmation and password reset emails
- `health`: liveness and readiness

## Data Model Summary

Core entities:
- `User`
- `Session`
- `UserAddress`
- `Asset`
- `Book`
- `Cart`
- `CartItem`
- `Order`
- `OrderItem`
- `Payment`
- `DownloadEvent`
- `EmailLog`
- `AdminAuditLog`

Design rules:
- money is stored as integer cents
- orders snapshot customer and product details
- digital access is derived from purchased `OrderItem` records
- admin mutations are written to audit logs
- object storage stays private and is brokered by the API

## Security Model

- Browser auth uses HTTP-only signed cookie sessions
- Authorization is enforced in backend route guards
- Admin endpoints require `ADMIN` role
- Digital downloads require ownership checks
- Passwords are hashed with Argon2
- Stripe webhooks are signature-verified

## Frontend Structure

The Next.js app contains three logical areas:
- storefront pages
- customer account pages
- admin dashboard pages

All three run in one app so auth, routing, and deployment stay simple.
