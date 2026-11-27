# KRUSHISETU — Implementation & Architecture Report
## AI-Powered Farmer Decision & Agricultural Supply-Chain Platform

**SIH Problem Statement**: SIH26033 — Multiple intermediaries reduce farmers' earnings and increase consumer prices.  
**Platform USP**: *"Don't just find the highest bidder — find the right buyer." (HIGHEST BID ≠ BEST BUYER)*  
**Current Release**: Phase 1 (Architecture, Security & Data Alignment) & Phase 2 (AI Buyer Decision Engine, Expected Net Value & Explainable Recommendation).

---

## 1. Existing Features Audited

| Subsystem | Audit Finding | Status / Action Taken |
| :--- | :--- | :--- |
| **Authentication & RBAC** | JWT authentication with role authorization (`FARMER`, `TRADER`/`BUYER`, `CUSTOMER`, `ADMIN`). | Retained and verified across protected route middleware. |
| **Live Bidding via Socket.IO** | Real-time bidding engine with atomic database concurrency and live room broadcasting. | Audited race condition safeguards; client outbid alerts verified. |
| **Direct Farm-Gate Buy** | B2C customer flow for instant spot purchase and cart checkout. | Preserved without interference to B2B auction bidding. |
| **Price Intelligence** | Mandi rate benchmark comparison, category averages, and 7-day trend chart. | Maintained with transparent demo/actual data labeling. |
| **Agro AI Advisory Suite** | Crop disease diagnostic, soil card NPK calculator, PM-Kisan schemes, and cold storage directory. | Verified operational with simulated ICAR diagnostic engines. |
| **API Contract & Schema** | Mismatch identified between backend `profitBreakdown` / `scoreBreakdown` keys and frontend `BidComparisonCard.jsx`. | **Fixed in Phase 1**: Aligned unified response contracts. |

---

## 2. New Features Implemented

### 2.1 AI Buyer Decision Engine (`buyerDecisionEngine.js`)
- Replaces naive price sorting with a transparent, configurable **7-Factor Weighted Scoring Model**:
  - **30% Price Score**: Normalized relative to top nominal bid offer:
    $$\text{Price Score} = \left(\frac{\text{BidPrice}}{\text{MaxBidPrice}}\right) \times 30$$
  - **20% Trust Score**: Platform verified trust metric $(0-100) \times 0.20$.
  - **15% Payment Reliability**: On-time payment track record $(0-100) \times 0.15$.
  - **10% Delivery Reliability**: Handover/pickup fulfillment rate $(0-100) \times 0.10$.
  - **10% Buyer Rating**: Review star rating $(0-5 \text{ stars normalized to } 100) \times 0.10$.
  - **10% Distance & Logistics Proximity**: Distance in KM from farm-gate to buyer mandi/hub $\times 0.10$.
  - **5% Auction Risk Adjustment**: Behavioral integrity and suspicious-bidding penalty factor $\times 0.05$.

### 2.2 Expected Net Value Financial Waterfall
Calculates the exact take-home realization arriving in the farmer's bank account:
$$\text{Expected Net Value} = \text{Selling Value} - \text{Transportation Cost} - \text{Packaging Cost} - \text{Platform Fee} - \text{Expected Risk Cost}$$

Where:
- $\text{Transportation Cost} = f(\text{Distance in KM}, \text{Lot Size})$
- $\text{Packaging Cost} = f(\text{Grade}, \text{Produce Category}, \text{Lot Size})$
- $\text{Platform Fee} = 1.5\% \text{ of Gross Value}$
- $\text{Expected Risk Cost} = \text{Gross Value} \times \left(\frac{100 - \text{PaymentReliability}}{100}\right) \times 0.08$

### 2.3 Explainable AI Recommendations
- Dynamic natural-language rationale comparing recommended buyers against higher nominal bidders:
  > *"Buyer B offered the highest bid (₹53/kg), but Buyer C (₹51/kg) is recommended because it yields +₹3,115 higher expected net take-home value due to ₹2,800 lower freight costs (35 km vs 220 km) and 98% payment reliability."*

### 2.4 Upgraded Farmer Bids Comparison UI (`BidComparisonCard.jsx` & `FarmerBidsPage.jsx`)
- **Top AI Recommended Buyer Card**: High-contrast match score, financial waterfall card, and key decision factor checklist.
- **Side-by-Side Candidate Buyer Matrix**: Full comparison modal with comparative metrics.
- **Explicit Farmer Choice**: Farmer retains 100% final decision with clear buttons:
  - `[Accept Recommended Buyer & Create Order]`
  - `[Compare All Buyers]`
  - `[Choose This Buyer]` (for any candidate)

---

## 3. SIH Demonstration Scenario

- **Farmer Listing**: *Nashik Red Garwa Onions (Export Grade A+) — 1,000 KG*, Reserve Floor: ₹40/KG, Expected Price: ₹48/KG.
- **Candidate Bids**:
  1. **Buyer A (Agrawal Agro Trading Co. - Pune)**: Bid: ₹50/KG, Total: ₹50,000, Trust: 82, Payment Rel.: 88%, Dist: 160 km.
  2. **Buyer B (Mehta Commercial Exports - Thane)**: Bid: **₹53/KG (Highest Nominal Bid)**, Total: ₹53,000, Trust: 62, Payment Rel.: 65%, Dist: 220 km, Risk: Moderate.
  3. **Buyer C (Kothari Direct Agri Hub - Lasalgaon)**: Bid: **₹51/KG**, Total: ₹51,000, Trust: 96, Payment Rel.: 98%, Dist: 35 km (Local Hub), Risk: Low.
- **AI Decision Outcome**: **Recommends Buyer C** (`Decision Score: 97.7/100`), delivering **₹47,215 Expected Net Value** vs ₹44,100 for Buyer B.

---

## 4. API Endpoints

| Method | Endpoint | Access / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register User (Farmer, Buyer, Customer). |
| `POST` | `/api/auth/login` | Public | Authenticate and obtain JWT token. |
| `GET` | `/api/products` | Public | Marketplace filterable catalog. |
| `GET` | `/api/products/:id` | Public | Live auction detail, bid history & price intelligence. |
| `GET` | `/api/farmers/dashboard` | `FARMER`, `ADMIN` | Farmer sales metrics & AI Selling Decision summary. |
| `GET` | `/api/farmers/products/:id/bids` | `FARMER`, `ADMIN` | Candidate bids evaluated by Buyer Decision Engine. |
| `POST` | `/api/farmers/select-bid` | `FARMER`, `ADMIN` | Accept candidate bid and generate Order. |
| `GET` | `/api/advisory/price-forecast` | Public | Mandi benchmark & 30-day forecast. |
| `GET` | `/api/advisory/mandi-rates` | Public | Real-time mandi rates across commodities. |
| `GET` | `/api/logistics/cold-storages` | Public | Geo-tagged cold chain storage infrastructure. |

---

## 5. Security & Governance Controls

1. **JWT & Server-Side Authorization**: Token verification enforced on all farmer/buyer/admin API routes.
2. **Role-Based Access Control (RBAC)**: Role validation on backend; frontend role claims are never blindly trusted.
3. **Auction Concurrency Protection**: Strict bid validation ensuring bids exceed previous highest bid, meet reserve floors, and respect auction deadlines.
4. **Anti-Collusion & Integrity Alerts**: Automatic flagging of suspicious bidding surges (>220% expected price) or rapid burst frequencies (<45s).
5. **Audit Trail Logging**: Immutable records stored in MongoDB `AuditLog` collection for every bid placed, auction closed, and order created.

---

## 6. Testing Results

- **Automated Test Suites**: 5 / 5 suites passing (18/18 test cases).
  - `tests/buyer_decision_engine.test.js`: PASS
  - `tests/bidding_concurrency.test.js`: PASS
  - `tests/auth.test.js`: PASS
  - `tests/farmer_order.test.js`: PASS
  - `tests/advisory_logistics.test.js`: PASS
- **Frontend Production Build**: Vite compiled cleanly (0 errors, optimized gzip chunks).
- **Browser End-to-End Test**: Verified Farmer login, Dashboard KPI rendering, Nashik Red Onion bid evaluation, Expected Net Value waterfall, and Side-by-Side Comparison Matrix modal.

---

## 7. Next Sequential Phases (Phases 3 to 9)

- **Phase 3**: AI Price Intelligence & Demand Forecasting (`/api/forecast/demand`).
- **Phase 4**: Auction Risk & Behavioral Anomaly Monitor (Isolation Forest / pattern classifier).
- **Phase 5**: Smart Order Aggregation & Route Optimizer (Vehicle capacity batching & pickup sequencing).
- **Phase 6**: Digital Produce Passport & Safe QR Traceability (`/trace/:batchId`).
- **Phase 7**: AI Crop Quality Vision Grading (Defect percentage and grade assessment).
- **Phase 8**: Multilingual Voice Farmer Assistant (Marathi / Hindi / English).
- **Phase 9**: Admin Analytics, Performance Hardening, and Production Deployment.
