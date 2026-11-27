# KrushiSetu Pre-Deployment Audit

**Audit date:** 2026-09-21  
**Scope:** Existing React/Vite frontend, Express/Mongoose backend, Socket.IO, upload handling, authentication/RBAC, and Render/Vercel deployment preparation.

## Executive Summary

The application currently runs locally and the existing automated validation is green (13 backend suites and 77 tests passed; frontend production build passed). It is **not ready for public production deployment yet** because several production security and persistence controls are still permissive or demo-oriented.

**Initial readiness estimate: 62%**  
**Current readiness estimate after Phase 0 remediation: 70%**

This estimate reflects a working application foundation, not a completed Atlas/Render/Vercel deployment. External credentials and hosted end-to-end validation have not yet been performed in this workspace.

## Architecture Observed

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Socket.IO client.
- **Backend:** Node.js, Express, Mongoose, JWT/bcrypt, Socket.IO, rate limiting, Helmet, Multer.
- **Persistence:** Mongoose models backed by `MONGODB_URI`; local development currently uses MongoDB on `127.0.0.1`.
- **Realtime:** Socket.IO attached to the HTTP server; bidding is validated and atomically guarded through MongoDB updates.
- **Deployment intent:** Frontend on Vercel, backend on Render, database on MongoDB Atlas.
- **Storage:** Local disk by default, with an optional Cloudinary branch that is not currently present as a backend dependency.

## Severity Findings

### P0 - Deployment blockers

| ID | Finding | Evidence | Required action |
| --- | --- | --- | --- |
| P0-01 | JWT signing has predictable hardcoded fallbacks. | Previously present in auth, model, advisory, and Socket.IO paths. | **Resolved in code:** fallbacks removed and production startup now requires a 32+ character `JWT_SECRET`. Rotate any previously used production secret before deployment. |
| P0-02 | A local environment file contains a real-looking JWT secret and sandbox merchant key. | `backend/.env` contains local demo values. | **Still operationally open:** values are ignored by Git but must be replaced/rotated before any hosted deployment. |
| P0-03 | Production storage can silently fall back to local disk after Cloudinary failure. | Previously present in `backend/src/services/storageService.js`. | **Resolved in code:** production requires Cloudinary configuration and upload failures no longer fall back to local URLs. Cloudinary credentials and live upload testing remain external blockers. |

### P1 - Major production risks

| ID | Finding | Evidence | Required action |
| --- | --- | --- | --- |
| P1-01 | Public registration auto-verifies accounts and returns a predictable demo OTP. | Previously present in `backend/src/controllers/authController.js`. | **Partially resolved:** predictable OTP and automatic verification are now limited to non-production demo mode; a production SMS/OTP delivery provider is still required. |
| P1-02 | Backend environment template is missing. | Previously absent. | **Resolved:** added `backend/.env.example`. |
| P1-03 | Upload implementation is disk-based and Cloudinary is not listed in `backend/package.json`. | Previously present. | **Resolved in code:** Cloudinary dependency added and production storage is fail-closed. Upload persistence still needs hosted validation. |
| P1-04 | Socket.IO room membership is client-asserted without socket authentication. | Previously present in `backend/src/sockets/biddingSocket.js`. | **Resolved in code:** Socket.IO accepts the JWT handshake and verifies user/role room joins against the active account. Hosted Socket.IO validation remains pending. |
| P1-05 | Public and frontend-facing demo/sample data exists and needs explicit labeling. | Seed data and several UI/controller fallbacks use Unsplash/sample values; advisory and logistics surfaces include static datasets. | Mark sample/demo data clearly, separate seed/demo mode from production data, and document which market values are not live. |

### P2 - Moderate issues

| ID | Finding | Evidence | Required action |
| --- | --- | --- | --- |
| P2-01 | CORS allows every origin whenever `NODE_ENV` is not `production`. | `backend/src/server.js` previously permitted any origin outside production mode. | **Resolved:** production now accepts only configured `CLIENT_URL`/`FRONTEND_URL`; Vercel wildcard allowance is development-only. |
| P2-02 | Vite development proxy contains hardcoded localhost targets. | `frontend/vite.config.js` proxies to `http://localhost:5000`. | Keep this only as development tooling and verify no production bundle references it; document the distinction. |
| P2-03 | Health response does not include environment and `/health` is not separately covered by the existing summary. | `backend/src/server.js` returns status, service, database, timestamp, and uptime. | Add the requested environment field and add a production smoke check for both `/health` and `/api/health`. |
| P2-04 | Current local startup encountered occupied ports and launched Vite on 5174 while the backend process crashed on 5000. | Local `npm run dev` run on 2026-09-21. | Add clear startup diagnostics or document port override behavior; ensure deployment uses the platform-provided `PORT`. |
| P2-05 | Dependency audit reports vulnerabilities, including deprecated Multer 1.x. | Fresh install reported 3 moderate backend vulnerabilities and 4 frontend vulnerabilities; lockfile flags Multer 1.x. | Run a dependency security review and upgrade/remediate without breaking the tested application. |

### P3 - Minor improvements

| ID | Finding | Evidence | Required action |
| --- | --- | --- | --- |
| P3-01 | Upload filter permits GIF although the stated production policy lists JPEG/JPG/PNG/WEBP. | `backend/src/middleware/upload.js`. | Align the accepted extension and MIME allowlist with the documented policy. |
| P3-02 | The workspace does not contain Git metadata. | `git status` from the project root reports that it is not a Git repository. | Initialize or clone the repository before GitHub cleanup and secret-history review. |

## Verified Checks

- `npm run install:all`: passed.
- `npm test`: passed, 13 suites and 77 tests.
- `npm --prefix frontend run build`: passed.
- Local backend health endpoint: returned `status: ok` with `database: connected`.
- Frontend dev server: served the SPA successfully.
- Mongoose connection reads `MONGODB_URI` and does not use the in-memory fallback when `NODE_ENV=production`.
- Bidding path includes server-side role, amount, auction deadline, reserve price, and atomic higher-bid checks.

## External Validation Still Required

- MongoDB Atlas connection and restart persistence.
- Cloudinary/S3 upload and delete/replace behavior.
- Render deployment, platform `PORT`, `/health`, CORS, and Socket.IO.
- Vercel deployment, environment variables, SPA route refreshes, and production API calls.
- Multi-device farmer/buyer/admin/customer flow.
- Production dependency scan after upgrades.

## Required Environment Variables

### Render backend

```text
NODE_ENV=production
PORT=10000
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
CLIENT_URL=
FRONTEND_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
PAYMENT_GATEWAY_ENV=sandbox
```

### Vercel frontend

```text
VITE_API_URL=https://<render-service>/api
VITE_SOCKET_URL=https://<render-service>
```

## Phase 0 Status

**STATUS: FAIL - external deployment remains blocked**

**CHANGES MADE:** Removed JWT fallbacks; added production startup validation; made cloud storage mandatory in production; added Cloudinary dependency and backend environment template; isolated demo OTP behavior; authenticated Socket.IO handshakes and private rooms; tightened production CORS; added health environment metadata; updated Git ignore handling for sanitized environment examples.

**TESTS RUN:** Fresh dependency installation; focused auth regression; full backend suite (13 suites, 77 tests); frontend production build; storage fail-closed probe; production startup fail-closed probe; diagnostics on touched files.

**ISSUES FOUND:** Rotate local/demo secrets; configure and test MongoDB Atlas, Cloudinary, Render, and Vercel; add a real production OTP provider; upgrade dependency vulnerabilities; initialize/restore Git metadata before GitHub history review.

**NEXT STEP:** Configure external production credentials in Render and run Atlas persistence, Cloudinary upload, Render health, Vercel routing, CORS, Socket.IO, and multi-device E2E validation. Do not declare deployment ready before those checks pass.