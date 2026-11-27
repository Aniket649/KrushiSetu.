# 🌾 KRUSHISETU (कृषिसेतू)
### Intelligent Farmer-to-Buyer Digital Agricultural Marketplace
*Smart India Hackathon (SIH) — Production-Style Enterprise Monorepo*

---

## 📌 1. Project Overview & Problem Statement

### Problem
Traditional agricultural supply chains in India suffer from opaque APMC middleman brokerage (deducting 8% to 22% from farmer earnings), lack of price discovery, bid rigging, manual cash settlements, and zero transparent buyer comparison. Farmers are often compelled to sell their perishable produce at distress prices.

### Solution: KrushiSetu
**KrushiSetu** is an intelligent, digital agricultural marketplace directly connecting farmers with traders, wholesalers, and consumers. It features:
1. **Real-Time Competitive Online Bidding** powered by Socket.IO with atomic concurrency controls.
2. **AI Smart Buyer Recommendation Engine** which evaluates candidates not merely on raw price, but factoring buyer rating, trust score, district proximity, and historical payment punctuality.
3. **Farmer Price Intelligence** with dynamic APMC Mandi benchmark comparison and 7-day price momentum analysis.
4. **Multi-Factor Trust Score (0–100)** algorithmically assessing fulfilled orders, delivery punctuality, and verified KYC credentials.
5. **Anti-Fraud & Shill Bidding Surveillance** flagging rapid bid manipulation surges directly into the Admin Security Console.
6. **Digital Escrow & Sandbox Gateway** supporting UPI QR, Cards, and NetBanking with verifiable OTP delivery handovers and printable GST/Trade invoices.
7. **Multilingual Interface** supporting English, Hindi (हिन्दी), and Marathi (मराठी).

---

## 🏗️ 2. System Architecture

```
KRUSHISETU/
├── backend/                    # Node.js + Express + Socket.IO + Mongoose
│   ├── src/
│   │   ├── config/             # DB Connection (Supports Atlas & Auto In-Memory fallback)
│   │   ├── controllers/        # Auth, Farmer, Trader, Product, Order, Payment, Delivery, Review, Admin
│   │   ├── middleware/         # JWT Auth, RBAC Authorization, Upload, Audit Logger, Error Handler
│   │   ├── models/             # User, FarmerProfile, TraderProfile, Product, Bid, Order, Payment, Delivery, Review, Complaint, Notification, AuditLog
│   │   ├── routes/             # REST API Endpoints
│   │   ├── services/           # RecommendationEngine, TrustScore, PriceIntelligence, FraudDetection, PaymentGateway
│   │   ├── sockets/            # Socket.IO Real-Time Auction & Notification Handlers
│   │   ├── utils/              # SeedData, ApiError, ApiResponse
│   │   └── server.js           # Server Entry Point
│   ├── tests/                  # Automated Jest & Supertest Integration Test Suite
│   └── package.json
│
├── frontend/                   # React 18 + Vite + Tailwind CSS + Recharts + Socket.io-client
│   ├── src/
│   │   ├── components/         # CountdownTimer, TrustScoreBadge, PriceIntelligenceCard, BidComparisonCard, SandboxPaymentModal, DeliveryTimeline, DemoAccountsBar, Navbar, Sidebar, Footer
│   │   ├── context/            # AuthContext, SocketContext, LanguageContext
│   │   ├── layouts/            # MainLayout, DashboardLayout
│   │   ├── pages/
│   │   │   ├── public/         # LandingPage, MarketplacePage, ProductDetailPage, LoginPage, RegisterPage, HowItWorksPage
│   │   │   ├── farmer/         # FarmerDashboard, AddProductPage, MyProductsPage, FarmerBidsPage, FarmerOrdersPage, FarmerEarningsPage, FarmerProfilePage, FarmerComplaintsPage
│   │   │   ├── trader/         # TraderDashboard, TraderBidsPage, TraderOrdersPage, TraderProfilePage
│   │   │   ├── customer/       # CustomerDashboard
│   │   │   └── admin/          # AdminDashboard, ProductVerificationPage, AuctionsMonitorPage, UserManagementPage, ComplaintsPage, AuditLogsPage
│   │   ├── services/           # Axios API Client
│   │   ├── utils/              # Translations (EN, HI, MR)
│   │   ├── App.jsx             # Router Configuration
│   │   └── main.jsx
│   └── package.json
│
├── README.md
└── package.json                # Root Monorepo Orchestration
```

---

## 👥 3. User Roles & Role-Based Access Control (RBAC)

| Role | Permissions & Capabilities |
| :--- | :--- |
| **FARMER** | List produce lots, manage harvest parameters, view real-time incoming bids, compare candidates using AI Smart Recommendations, select winning buyer, track dispatch milestones, view earnings and DBT invoices. |
| **TRADER** | Browse active auctions, submit real-time bids, receive instant outbid alerts, make sandbox digital escrow payments, track cold-chain logistics, complete OTP delivery handovers, rate farmer transactions. |
| **CUSTOMER** | Browse verified farm-gate produce, purchase retail lots, track order deliveries, submit reviews. |
| **ADMIN** | Executive oversight, quality verification queue (Approve/Reject), live auction surveillance, user activation/deactivation, grievance dispute resolution, tamper-evident audit logs inspection, Recharts GMV analytics. |

---

## 🔑 4. Demo Login Credentials (1-Click Fast-Switch Available in UI)

The application includes a sticky **Evaluator Fast-Switch** toolbar at the top of the interface for seamless role switching during presentations. You can also sign in manually with:

| Persona | Mobile Number | Password | Role & Profile Description |
| :--- | :--- | :--- | :--- |
| **Farmer Ramesh Patil** | `9822011111` | `krushi123` | **Farmer** (Nashik, Maharashtra) — Has active Tomato 500kg lot |
| **Trader Amit Agrawal** | `9833011111` | `krushi123` | **Trader** (Agrawal Agro, Pune) — Leading Tomato Bidder (₹26/kg) |
| **Trader Vikram Mehta** | `9833022222` | `krushi123` | **Trader** (Mehta Organic Exports, Mumbai) — Outbid Competitor |
| **Customer Priya Deshmukh**| `9844011111` | `krushi123` | **Customer** (Pune, Maharashtra) — Direct Retail Buyer |
| **Platform Administrator**| `9999999999` | `admin123` | **Admin** — Complete platform oversight and verification console |

---

## 🚀 5. Quick Start & Local Setup

### Prerequisites
- **Node.js**: v18+ (Tested on v22.19.0)
- **NPM**: v9+ (Tested on 10.9.3)
- **MongoDB**: (Optional — Backend automatically connects to MongoDB Atlas/local URI, and falls back smoothly to embedded in-memory MongoDB with zero configuration).

### Step 1: Install Dependencies
```bash
# From the root directory:
npm run install:all
```

### Step 2: Seed Database with SIH Scenario Data
```bash
npm run seed
```

### Step 3: Run Full-Stack Application Concurrently
```bash
npm run dev
```
- **Frontend App**: `http://localhost:5173`
- **Backend API & Health**: `http://localhost:5000/api/health`

### Step 4: Run Automated Tests
```bash
npm test
```
*Executes all 9 automated integration tests covering authentication, concurrent bidding validation, farmer bid selection, order generation, and payment verification.*

---

## 📋 6. Primary SIH Demonstration Flow Walkthrough

Follow this step-by-step sequence during judging/evaluations:

1. **Marketplace & Public Discovery**:
   - Open `http://localhost:5173/marketplace`.
   - Filter by categories (Vegetables, Grains, Fruits), search for "Tomato", toggle language to **हिन्दी** or **मराठी**.
2. **Live Bidding Terminal**:
   - Click on the flagship **Farm Fresh Hybrid Tomato (500 KG)** lot.
   - Observe the live countdown timer, Mandi benchmark price intelligence chart, and real-time bid history.
3. **Trader Outbid Experience**:
   - Click `Trader Agrawal` on the top fast-switch toolbar.
   - Enter a new competitive bid (e.g. ₹27/kg) and click **Submit Real-Time Bid**.
   - Bid updates instantly across all connected browser windows without page reloads.
4. **Farmer Bid Comparison & Smart Recommendation**:
   - Switch to `Farmer Ramesh Patil`.
   - Go to **My Produce Listings** $\rightarrow$ **Compare Buyers**.
   - Notice how the **AI Smart Buyer Recommendation Engine** highlights the best buyer based on composite scoring (Price + Trust + Distance + Payment reliability).
   - Click **Accept Buyer & Order**.
5. **Order & Digital Escrow Payment**:
   - Switch to `Trader Agrawal` $\rightarrow$ Go to **Orders**.
   - Click **Make Escrow Payment** $\rightarrow$ Scan mock UPI QR or authorize test payment.
   - Order transitions to **PAID (Escrow Secured)** and generates printable invoice.
6. **Logistics Tracking & OTP Handover**:
   - Click **Track Logistics** $\rightarrow$ View dispatch milestones.
   - Enter Handover OTP `4589` to verify delivery.
   - Order completed; submit mutual 5-star ratings.
7. **Admin Governance & Intelligence**:
   - Switch to `Platform Admin`.
   - Inspect **Admin Dashboard** with Recharts GMV volume, **Product Verification Queue**, **Live Auctions Monitor**, and immutable **Audit Trail Logs**.

---

## 📡 7. API Reference Summary

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Register new user with role-specific profile |
| `/api/auth/login` | `POST` | Public | Sign in and retrieve signed JWT auth token |
| `/api/products` | `GET` | Public | Search, filter, and sort marketplace produce lots |
| `/api/products/:id` | `GET` | Public | Product details with live bids and price intelligence |
| `/api/traders/bid` | `POST` | Trader | Atomic bid submission fallback |
| `/api/farmers/products` | `POST` | Farmer | Create new produce listing for verification |
| `/api/farmers/products/:id/bids` | `GET` | Farmer | Retrieve bids with AI Smart Recommendations |
| `/api/farmers/select-bid` | `POST` | Farmer | Accept buyer bid and auto-generate Order |
| `/api/payments/verify` | `POST` | Trader | Verify and complete sandbox escrow payment |
| `/api/deliveries/verify-otp`| `POST` | Trader/Farmer | Verify delivery handover OTP |
| `/api/reviews` | `POST` | Auth | Submit mutual rating and update trust score |
| `/api/admin/metrics` | `GET` | Admin | Executive KPI metrics |
| `/api/admin/analytics` | `GET` | Admin | Recharts visualization analytics |
| `/api/admin/products/:id/verify`| `PUT` | Admin | Approve or reject submitted produce lot |
| `/api/admin/audit-logs` | `GET` | Admin | Query tamper-evident audit logs |

---

## 🛡️ 8. Security & Reliability
- **JWT & bcryptjs**: Salted hashing with 10 rounds and expiration-validated tokens.
- **Atomic Concurrency**: Socket.IO bid controller strictly checks `newBid > currentHighestBid` in database transactions.
- **Tamper-Evident Audit Logging**: Every critical lifecycle event (registration, listing, approval, bid, order, payment, handover) is immutably logged with user, IP, and payload details.
- **Input Sanitization & Helmet**: XSS, CORS, and HTTP security header hardening.

---

## 🌾 Built with Pride for Indian Agriculture & Smart India Hackathon
