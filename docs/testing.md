# Testing

## Current Test Layers

### Backend

Run:

```powershell
npm run test --workspace @book-platform/api
```

Current API tests cover:
- health endpoints
- auth flows
- password reset token handling
- public and admin book access
- cart and download protections
- admin stats authorization

### Browser E2E

Run:

```powershell
npm run test:e2e
```

The current Playwright happy path covers:
- admin login
- admin book creation and publish
- customer registration
- catalog visibility
- add to cart
- checkout with the stub payment provider
- order visibility in the customer account

## Build Verification

Run:

```powershell
npm run build
```

This verifies both the Fastify API TypeScript build and the Next.js production build.

## Recommended Next Coverage

High-value additions:
- password reset browser flow
- secure download browser flow
- admin fulfill action
- upload flow against MinIO
- Stripe webhook handling with mocked events
- regression around unpublished books staying hidden publicly

## Runtime Verification

After containers are up, run:

```powershell
powershell -ExecutionPolicy Bypass -File infra\docker\smoke-test.ps1
```

This is a lightweight operational verification rather than a full test suite.
