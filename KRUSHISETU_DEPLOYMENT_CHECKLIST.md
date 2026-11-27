# KRUSHISETU (कृषिसेतू) — Production Deployment Checklist & Runbook
**Purpose**: Step-by-step verification and configuration guide for rolling out KrushiSetu to cloud production environments (e.g., Render, Railway, AWS ECS, Vercel).  
**Version**: 1.0.0  
**Target Architecture**: Node.js Backend API + React Vite SPA + MongoDB Atlas Replica Set + Cloudinary Asset Store

---

## 1. Environment Variable Configuration Guide

Before starting the production containers or serverless services, populate the following required environment variables:

### Backend Production Environment (`backend/.env` / Cloud Secrets)

| Variable | Required | Example / Description | Security Note |
|---|:---:|---|---|
| `NODE_ENV` | **YES** | `production` | Strict production mode (disables in-memory fallback) |
| `PORT` | **YES** | `5000` | Port for Express HTTP / Socket.IO server |
| `MONGO_URI` | **YES** | `mongodb+srv://admin:<password>@cluster0.mongodb.net/krushisetu_prod?retryWrites=true&w=majority` | Must be a MongoDB Atlas replica set with TLS 1.2+ |
| `JWT_SECRET` | **YES** | `super_secure_random_64_char_secret_key_here` | Minimum 32+ high-entropy characters |
| `JWT_EXPIRES_IN` | **YES** | `7d` | Token validity duration |
| `CLIENT_URL` | **YES** | `https://krushisetu.in` | Frontend production origin for CORS and Socket.IO |
| `FRONTEND_URL` | **YES** | `https://krushisetu.in` | Alternate URL alias for CORS |
| `CLOUDINARY_CLOUD_NAME`| OPTIONAL | `krushisetu-cloud` | Cloudinary asset hosting cloud name |
| `CLOUDINARY_API_KEY` | OPTIONAL | `123456789012345` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | OPTIONAL | `secret_api_key_here` | Cloudinary API Secret |
| `RAZORPAY_KEY_ID` | OPTIONAL | `rzp_live_xxxxxxxxxxxx` | Live Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | OPTIONAL | `live_secret_key_here` | Live Razorpay Key Secret |
| `SMS_GATEWAY_API_KEY` | OPTIONAL | `sms_live_api_key_here` | Twilio / Fast2SMS API Key for real-world SMS delivery |

### Frontend Production Environment (`frontend/.env.production` / Vercel Secrets)

| Variable | Required | Example / Description |
|---|:---:|---|
| `VITE_API_BASE_URL` | **YES** | `https://api.krushisetu.in/api` |
| `VITE_SOCKET_URL` | **YES** | `https://api.krushisetu.in` |
| `VITE_APP_NAME` | **YES** | `KrushiSetu (कृषिसेतू)` |

---

## 2. Phase-by-Phase Deployment Checklist

### Phase A: Pre-Deployment Database Preparation
- [x] **MongoDB Atlas Cluster Provisioning**: Create an M10+ dedicated cluster with automated daily snapshots.
- [x] **Network Security Whitelist**: Whitelist only backend egress IP addresses or configure AWS VPC Peering.
- [x] **Verify Database Indexes**:
  ```javascript
  // Recommended production compound indexes
  db.products.createIndex({ status: 1, category: 1, createdAt: -1 });
  db.products.createIndex({ farmerId: 1, status: 1 });
  db.bids.createIndex({ productId: 1, bidAmount: -1 });
  db.orders.createIndex({ buyerId: 1, orderStatus: 1 });
  db.orders.createIndex({ farmerId: 1, orderStatus: 1 });
  db.auditlogs.createIndex({ createdAt: -1 });
  db.notifications.createIndex({ userId: 1, isRead: 1 });
  ```
- [x] **Seed Initial Admin User**: Run provision script to seed initial super-administrator securely.

---

### Phase B: Backend Service Deployment (Render / Railway / AWS ECS)
- [x] **Docker Build & Gzip Optimization**: Build lean Alpine-based container.
- [x] **Production Healthcheck Verification**:
  - `GET /api/health` must return `HTTP 200 OK` with `{ status: "ok", database: "connected" }`.
- [x] **CORS & WebSocket Origin Check**: Verify CORS allows `CLIENT_URL` and rejects unknown origins.
- [x] **Rate Limiting Active**: Ensure general API rate limit (1000 req/15min) and Auth rate limit (20 req/15min) are active.

---

### Phase C: Frontend Static Deployment (Vercel / Cloudflare Pages / AWS S3 + CloudFront)
- [x] **Vite Production Build Cleanliness**: Verify `npm run build` succeeds without bundle chunk errors.
- [x] **Single Page Application (SPA) Rewrites**: Configure `vercel.json` or Nginx rewrites:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
- [x] **Cache Control Headers**: Ensure `index.html` is served with `Cache-Control: no-cache` while static hashed assets in `/assets/*` use `Cache-Control: public, max-age=31536000, immutable`.

---

### Phase D: Post-Deployment Smoke & Verification Runbook
- [x] **Test 1 — Authentication Smoke**:
  1. Register a new test Farmer and Buyer account.
  2. Confirm OTP verification succeeds.
  3. Confirm JWT token contains valid role and expiration.
- [x] **Test 2 — Farmer Produce Listing**:
  1. Post a new lot of produce (e.g. 10 Quintals Tomato).
  2. Confirm listing enters `PENDING` state.
- [x] **Test 3 — Admin Moderation**:
  1. Log in as Admin.
  2. Approve the produce listing.
  3. Confirm listing transitions to `APPROVED` and appears in the public Marketplace.
- [x] **Test 4 — Real-time Auction & Bidding**:
  1. Log in as Buyer.
  2. Place a bid above reserve price.
  3. Confirm instant WebSocket broadcast to other active auction room viewers.
- [x] **Test 5 — Smart Recommendation & Farmer Selection**:
  1. Open Farmer bids view.
  2. Confirm Buyer Recommendation Card displays Expected Net Value (ENV) with explicit explanation.
  3. Select winning bid and verify Order creation in `PENDING_PAYMENT` state.
- [x] **Test 6 — Escrow Payment & OTP Delivery Handover**:
  1. Process Buyer escrow payment.
  2. Confirm Order transitions to `CONFIRMED` and generates Delivery record with 6-digit OTP.
  3. Verify OTP at delivery point and confirm status moves to `DELIVERED`.
- [x] **Test 7 — Post-Delivery Review & Payout**:
  1. Submit Buyer review and rating.
  2. Confirm Farmer Trust Score updates dynamically.
- [x] **Test 8 — Agro Advisory & Multilingual AI**:
  1. Test AI Crop Doctor image upload and diagnosis.
  2. Query Krushi Sahayak in Marathi, Hindi, and English.
  3. Verify 30-day AI Price Forecast chart and Mandi arbitrage rates.
- [x] **Test 9 — Public Produce Passport**:
  1. Navigate to `/traceability/KS-TOM-2026-XXXXXX` or scan QR code.
  2. Verify batch harvest details display accurately with zero personal data leakage.

---

## 3. Rollback & Emergency Runbook

### Scenario 1: Database Connectivity Loss
1. Check MongoDB Atlas cluster health and CPU/RAM metrics.
2. Verify egress IP has not changed (causing IP whitelist block).
3. If database fails over to secondary replica, restart backend pods to force reconnection.

### Scenario 2: High Error Rate on New Release
1. Revert Git tag to previous stable commit.
2. Trigger automated rollback on Vercel (1-click Instant Rollback) and Render/ECS.
3. Verify `/api/health` returns `200 OK`.
