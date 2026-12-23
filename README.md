<div align="center">
  <img src="screenshots/mesob-emblem.webp" alt="MESOB Emblem" width="84" />
  <h1>MESOB Restaurant Management System</h1>
  <p>Full-stack restaurant operations platform combining guest QR ordering, interval-locked 3D table reservations, payment-first Chapa checkout, realtime WebSocket & Web Push alerting, and six strictly isolated staff workspaces.</p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20_ESM-339933?logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Prisma-6.4-2D3748?logo=prisma&logoColor=white" alt="Prisma" />
    <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white" alt="Neon PostgreSQL" />
    <img src="https://img.shields.io/badge/JavaScript-100%25_JS%2FJSX-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/License-All_Rights_Reserved-red" alt="All Rights Reserved" />
  </p>

  <p>
    <a href="https://mesob-nu.vercel.app"><strong>Live Public App</strong></a> ·
    <a href="https://mesob-nu.vercel.app/system/login"><strong>Staff Portal Login</strong></a> ·
    <a href="#demo-video"><strong>Demo Video</strong></a> ·
    <a href="#code-samples"><strong>Code Samples</strong></a> ·
    <a href="#contact"><strong>Contact</strong></a>
  </p>
</div>

> **Public Portfolio Showcase**: This repository presents the architecture, real screenshots, database ERD, complete API catalog, selected sanitized code examples, and testing patterns from the **MESOB Restaurant Management System**. The complete production source code is private and excluded from this repository. See [LICENSE.txt](LICENSE.txt).

---

## Project Overview

MESOB is a full-stack, pure-JavaScript (ESM `.js`/`.jsx`) restaurant management system designed around real Ethiopian dining and service workflows. It pairs a **guest-first customer web app** (English & Amharic) with a **six-role staff operations portal** backed by a single Express/WebSocket API and **Neon PostgreSQL**.

- **Who uses it**: Restaurant guests (dine-in via table QR, takeaway, GPS-pinned delivery, table reservations) and six staff roles (`manager`, `cashier`, `waiter`, `chef`, `delivery`, `receptionist`).
- **Scale & status**: Production deployment running across Vercel (frontend), Render (backend API, WebSocket, background workers), and Neon (PostgreSQL). The private production schema contains **86 relational models** and **19 enums** serving **301 Express route definitions** across 16 modular API domains.
- **Verification**: All non-database checks on the production repository passed prior to building this showcase (JS-only compliance audit, Prisma schema validation, `oxlint`, 170 backend unit tests, 112 frontend tests, Vite production build, and secret scan).

---

## Problems Solved

| Real-World Problem | Operational / Engineering Impact | How MESOB Addresses It |
| :--- | :--- | :--- |
| **Disconnected ordering channels** | Dine-in, takeaway, delivery, walk-ins, and paper tickets fall out of sync between floor, kitchen, cashier, and couriers. | Single order pipeline writing to PostgreSQL and publishing post-commit WebSocket events scoped by role and order. |
| **Unpaid orders reaching the kitchen** | Sending online orders before payment verification wastes prep time and creates duplicate charges on retry. | Payment-first Chapa checkout stores drafts in `OrderCheckout` and creates `GuestOrder` + `KitchenTicket` only after authoritative server verification. |
| **Double-booked tables & clock confusion** | Concurrent reservations collide; Ethiopian 12-hour day/night time (starting 06:00 EAT) conflicts with standard 24-hour schedules. | PostgreSQL `btree_gist` exclusion constraint prevents overlapping `[start_at, block_end_at)` intervals; all timestamps store UTC and convert cleanly to `Africa/Addis_Ababa` / Ethiopian clock. |
| **Spoofed QR & insecure guest links** | Predictable URLs (`?table=5`) let remote users submit fake table orders; tokens in query strings leak via logs and `Referer` headers. | Permanent HMAC-derived reprintable QR cards mint 1-hour single-device JWTs (`/menu-<jwt>`); guest access tokens are SHA-256 hashed and accepted via `X-MESOB-GUEST-TOKEN` header only. |
| **Missed urgent staff alerts** | Passive dashboards miss waiter calls, cash-pending orders, arriving reservations, and ready dishes when tabs are backgrounded. | Durable PostgreSQL-backed Web Push workers (`FOR UPDATE SKIP LOCKED`), per-recipient alert queuing, repeat cadence, and automatic escalation. |
| **Financial & reconciliation drift** | Floating-point money math and mixed reservation deposits corrupt end-of-shift cashouts and receipts. | Integer santim arithmetic (`decimalToCents` / `centsToNumber`), immutable PDF 1.4 receipt snapshots, and separate `BillAdjustment` deposit credits. |

---

## Proposed Solution

MESOB unifies guest ordering, table reservations, kitchen display, waiter floor operations, cashier billing, delivery dispatch, inventory/recipes, HR scheduling, transactional email, and analytics inside one modular monorepo with clear transactional boundaries:

- **One relational source of truth** on Neon PostgreSQL with advisory locks, row locks (`SELECT ... FOR UPDATE`), optimistic versioning on 3D floor plans, and exclusion constraints on reservations.
- **Role-isolated staff workspaces** enforced identically in backend middleware (`requireRole`) and React Router guards (`StaffRouteGuard` / `StaffLayout`).
- **Dual-channel realtime architecture** pairing authenticated `/ws` WebSockets with RFC 8291 VAPID Web Push notifications and a single-tag replacement service worker (`sw.js`).
- **Built-in operational exports & observability** including deterministic zero-dependency PDF 1.4 receipts/reports, OOXML `.xlsx` exports with formula-injection neutralization, email outbox monitoring, and immutable audit trails.

---

## Complete Features by Module

| Module | What It Does | Key Capabilities | Roles |
| :--- | :--- | :--- | :--- |
| **Guest Menu & Discovery** | Bilingual (EN / AM) dining catalog | Category browsing, search, favorites, dietary tags (spicy/vegetarian), allergen display, dish modifiers, ImageKit-optimized imagery. | Guest, All Staff |
| **QR Table Ordering** | Authenticated dine-in table sessions | Physical QR scan mints a 1h single-device JWT, opens/joins the table's single `OPEN` `TableSession`, and revokes the session JWT after payment closes the bill. | Guest, Waiter, Cashier, Manager |
| **Takeaway & Delivery Checkout** | End-to-end cart & location flow | Discount coupons, Leaflet map pin picker (Bahir Dar preset, satellite/street layers, DMS coordinates), phone validation, cash or Chapa payment. | Guest, Delivery |
| **Payment-First Chapa Checkout** | Safe ETB online payments | Supports `FULL` and `DEPOSIT_20` plans via Chapa v1 hosted checkout, raw-body HMAC webhook verification, background reconciliation worker, and Chapa refunds. | Guest, Cashier, Manager |
| **Order Tracking & Post-Order** | Self-service guest lifecycle | Live WebSocket updates, opaque share links (`/t/:token`, `/r/:token`), pre-kitchen atomic order edit, cancellation requests, 1–5 rating, tip, 90-day device order recall. | Guest, Waiter, Manager |
| **Reservations & 3D Table Picker** | Interval-locked table bookings | Real-time availability with turnover buffers, interactive Three.js 3D table picker, deposit hold expiry worker, 15-min arrival reminders, reschedule, walk-ins, one-time check-in QR. | Guest, Receptionist, Manager |
| **Kitchen Display (KDS)** | Real-time ticket & line preparation | `QUEUED` -> `ACCEPTED` -> `PREPARING` -> `READY` -> `DISPATCHED`, per-line status, priority updates, unavailable marking, menu 86 availability toggle. | Chef, Manager, Waiter |
| **Waiter Floor Ops** | Table service & guest assistance | Assigned tables, dine-in order status, mark served, request lifecycle (`REQUESTED` -> `ACKNOWLEDGED` -> `IN_PROGRESS` -> `COMPLETED`), call cashier, tip confirmation. | Waiter, Manager, Cashier |
| **Cashier & Finance** | Billing, receipts & cash handover | Session & single-order bills, reservation deposit credits (`BillAdjustment`), underpayment guard, change calculation, PDF 1.4 receipts with QR, refunds, shift cash reconciliation. | Cashier, Manager |
| **Delivery Dispatch** | Courier routing & proof of delivery | Courier availability toggle, capped active jobs (`maxActiveDeliveriesPerEmployee`), `ASSIGNED` -> `PICKED_UP` -> `EN_ROUTE` -> `DELIVERED`, COD tracking, ImageKit drop-off proof photo. | Delivery, Manager, Cashier |
| **3D Floor Editor & QR Studio** | Spatial layout & QR lifecycle | Multi-floor Three.js editor with optimistic layout versioning, waiter assignment, printable PNG/SVG QR cards (reprint without rotation), batch replace, audit history. | Manager |
| **AI Menu Copy & Media Library** | Content & asset management | Direct-signed ImageKit uploads, server fallback upload, Neon AI Gateway bilingual description generator with strict JSON & allergen safety guards, price history tracking. | Manager |
| **Staff, Invites, HR & Moderation** | Workforce & customer governance | Manager-only Gmail invites (single-use, 60m TTL), role/ban/device/session control, shift roster & extensions, attendance corrections, leave/overtime, customer anonymization without deleting history. | Manager, All Staff (own shift/leave) |
| **Inventory, Expenses & Catering** | Back-office operations | Ingredients, recipes, stock movements, expenses, manager approval queue, discount coupons, catering requests. | Manager, Chef (read stock/recipes) |
| **Reporting, Settings & Audit** | Analytics & compliance | 10 PostgreSQL-backed reports (`sales`, `payments`, `menu`, `tips`, `staff`, `expenses`, `reservations` *[partially ready]*, `delivery`, `attendance`, `stock`), PDF & `.xlsx` exports, categorized settings with history restore, email outbox monitor, audit logs. | Manager |
| **Realtime Alerting & Push** | Reliable operational alerts | Role/order-scoped WebSockets, per-recipient urgent queue, sound/volume preferences, strict repeat cadence, escalation, single-tag replacement service worker (`/sw.js`). | All Staff, Guest (scoped) |

---

## User Roles and Permissions

Backend `requireRole()` checks `primaryRole` (falling back to `roles` only if absent), keeping every staff member isolated to their assigned workspace.

| Role | Workspace | Core Responsibilities | Restricted From |
| :--- | :--- | :--- | :--- |
| **Manager** | `/system/manager/*` | Full operations, catalog, AI copy, 3D floor/QR, staff invites, devices, settings, emails, reports, exports, approvals, audit. | Cannot bypass DB exclusion constraints or delete historical customer orders. |
| **Cashier** | `/system/cashier/*` | Billing, settlements, PDF receipts, refunds, Chapa re-verify, cash handover reconciliation, POS orders. | Staff admin, menu edits, settings, financial reports, audit logs. |
| **Waiter** | `/system/waiter/*` | Assigned tables, dine-in orders, mark served, guest requests, call cashier, tip confirmation, history, shift. | Payment settlement, refunds, catalog management, reports. |
| **Chef** | `/system/chef/*` | Kitchen queue, ticket/line prep transitions, priority, 86 unavailability & menu availability toggle, read recipes/inventory. | Billing, table/floor admin, reservations, settings. |
| **Delivery** | `/system/delivery/*` | Courier availability, job acceptance (capped), delivery lifecycle, COD tracking, proof photo upload, tips, shift. | Dine-in tables, kitchen queue edits, refunds, catalog admin. |
| **Receptionist** | `/system/reception/*` | Today's arrivals, calendar, floor occupancy, walk-ins, new reservations, payment links, check-in QR scan, shift. | Payment settlement, kitchen prep, delivery dispatch, staff admin. |
| **Customer / Guest** | `/`, `/home`, `/menu`, ... | Bilingual menu, QR dine-in, takeaway/delivery, track/edit/cancel own orders, 3D table reservations, tip, rate, catering. | Header-only access to own order/reservation; no `/system/*` access. |

---

## Application Screenshots

All images below are real screenshots copied from the MESOB application. Screenshots showing personal emails, phone numbers, IP addresses, or live scannable QR codes were intentionally excluded from this public showcase (see [Security Notes](#security-and-intellectual-property)).

### Customer Portal — Desktop

| Home & Service Channels | Bilingual Menu & Cart | Delivery Map Pin Picker (Leaflet) |
| :---: | :---: | :---: |
| ![Customer Home](screenshots/customer-home.png) | ![Customer Menu](screenshots/customer-menu.png) | ![Delivery Location Picker](screenshots/customer-delivery-location.png) |

| QR-Scanned Table Menu (1h Session) | 3D Table Picker for Reservations (Three.js) |
| :---: | :---: |
| ![QR Table Menu](screenshots/customer-qr-menu.webp) | ![3D Table Picker](screenshots/customer-reserve-3d-table.png) |

### Customer Portal — Mobile

| Mobile Home | Mobile Menu & Cart Bar | Meal Rating & Chapa Tipping |
| :---: | :---: | :---: |
| ![Mobile Home](screenshots/mobile-customer-home.jpg) | ![Mobile Menu](screenshots/mobile-customer-menu.jpg) | ![Mobile Rate and Tip](screenshots/mobile-customer-rate-tip.jpg) |

### Staff Portal — Auth & Operations

| Staff Login (3D Backdrop) | Manager Dashboard & Analytics | Menu Catalog & Availability |
| :---: | :---: | :---: |
| ![Staff Login](screenshots/staff-login.png) | ![Manager Dashboard](screenshots/manager-dashboard.webp) | ![Manager Menu](screenshots/manager-menu-catalog.png) |

| Manager 3D Floor Editor (Three.js) | Waiter Dashboard & QR Check-In | Chef Kitchen Queue (KDS) |
| :---: | :---: | :---: |
| ![Manager 3D Floor Editor](screenshots/manager-3d-floor-editor.png) | ![Waiter Dashboard](screenshots/waiter-dashboard.png) | ![Chef Kitchen Queue](screenshots/chef-kitchen-queue.png) |

| Delivery Dispatch Dashboard | Receptionist Floor & Seating Plan |
| :---: | :---: |
| ![Delivery Dispatch Dashboard](screenshots/delivery-dispatch-dashboard.webp) | ![Receptionist Floor Plan](screenshots/receptionist-floor-plan.png) |

---

## Technology Stack

| Category | Verified Technologies | Role in MESOB |
| :--- | :--- | :--- |
| **Languages** | JavaScript (ES Modules, `.js` / `.jsx`) | 100% pure JS/JSX across both workspaces (enforced by automated compliance check). |
| **Frontend** | React `19.3.1`, Vite `8.3.6`, React Router `7.18.6` | Code-split SPA with lazy route chunks and automatic stale-chunk reload recovery. |
| **UI & Styling** | Tailwind CSS `4.3.5`, `lucide-react` `1.77.0`, `clsx`, `tailwind-merge` | Responsive utility design system, accessible skeletons, consistent iconography. |
| **State & Data Fetching** | `@tanstack/react-query` `5.108.4` | Centralized `queryKeys`, caching, abort propagation, strict logout cache isolation. |
| **3D, Maps & Charts** | `three` `0.187.0`, `leaflet` `1.9.4`, `recharts` `3.11.0` | 3D floor editor & table picker, GPS pin picker, analytics visualizations. |
| **Backend** | Node.js `>=20`, Express `4.21.2`, `compression` `1.8.2` | REST API (`/api/v1`), ordered middleware pipeline, gzip/deflate compression. |
| **Database & ORM** | Neon PostgreSQL, Prisma `6.4.1`, `pg` `8.23.1` | 86 relational models, 19 enums, advisory locks, GiST exclusion constraints. |
| **Realtime & Push** | `ws` `8.18.0`, `web-push` `4.0.0`, Service Worker (`/sw.js`) | Role/order-scoped WebSockets and RFC 8291 VAPID Web Push delivery. |
| **Security & Auth** | `bcryptjs` `3.0.3`, `helmet` `8.0.0`, `cors` `2.8.5`, `cookie-parser` `1.4.7`, `jose` `6.2.18` | 12-round bcrypt, HTTP security headers, CORS allowlist, signed cookies, JWKS helper. |
| **Cloud SDKs & Utils** | `@imagekit/nodejs` `7.15.0`, `@aws-sdk/client-s3` `3.1175.0`, `nodemailer` `10.6.1`, `qrcode` `1.5.4` | ImageKit CDN, Neon S3 helper, SMTP option, QR card PNG/SVG generation. |
| **Testing & Lint** | Vitest (`3.2.7` BE / `5.1.2` FE), Supertest `7.0.0`, Testing Library `16.3.3`, jsdom `31.0.1`, `oxlint` `1.90.0` | Unit, API, component, isolation, and lint verification. |
| **Hosting & CI** | Vercel, Render (Frankfurt), Neon, GitHub Actions | SPA + `/api/v1` proxy, Node web service, serverless PostgreSQL, CI pipeline. |

*(Binary exports — PDF 1.4 receipts/reports and two-sheet OOXML `.xlsx` workbooks — are implemented in pure Node.js using built-in `zlib`, requiring zero headless browser or external binary dependencies.)*

---

## External Integrations & Providers

> MESOB uses **one primary database**: **Neon PostgreSQL**. There is no MongoDB or secondary document database in this application.

| Service / Provider | Purpose | Module Using It | How It Interacts | Functionality Enabled |
| :--- | :--- | :--- | :--- | :--- |
| **Neon PostgreSQL** | Primary relational database | Prisma layer & `services/neon/postgres.js` | Pooled `DATABASE_URL` for runtime queries; unpooled `DIRECT_URL` for DDL/schema sync. | Stores all 86 relational models, constraints, indexes, and transactional outboxes. |
| **Neon AI Gateway** | LLM inference (default `gpt-5-mini`) | `services/neon/aiGateway.js`, `menu/menuDescription.service.js` | Bearer-authenticated REST calls to `/v1/chat/completions` with strict JSON validation & allergen guards. | Generates bilingual English + Amharic menu descriptions for managers. |
| **Neon Platform Helpers** | Auth (JWKS), S3 Storage, Functions, Realtime | `services/neon/{auth,storage,functions,realtime}.js` | Probed by `/api/v1/neon/status`; primary auth, media & WS run on custom auth, ImageKit & `ws`. | Unified platform diagnostics and optional branch-scoped extensions. |
| **Chapa API v1** | Ethiopian Birr (ETB) payments | `modules/payments/`, `orders/orderCheckout.service.js` | Server-only init, raw-body HMAC webhook, authoritative `GET /verify/:tx_ref`, refund API, reconcile worker. | Payment-first online orders, bill settlement, reservation deposits, refunds. |
| **ImageKit CDN** | Image storage & delivery | `modules/media/`, `frontend/src/services/media/` | Direct-signed browser uploads (30m HMAC token), server upload fallback, URL transform params (`f-auto`, `w-`, `q-`). | Menu photos, delivery drop-off proof photos, responsive WebP/AVIF delivery. |
| **Brevo v3 SMTP API** | Transactional email delivery | `modules/email/`, `modules/auth/brevo.service.js` | REST POST to `https://api.brevo.com/v3/smtp/email` with durable `EmailOutbox` & delivery webhooks. | MFA codes, new-device verification, password resets, staff invites, reminders. |
| **Web Push (VAPID)** | Browser push notifications | `modules/notifications/push.service.js`, `public/sw.js` | RFC 8291 encrypted push via `web-push`, linked to staff trusted devices & guest order sessions. | Background urgent alerts with single-tag notification replacement. |
| **Leaflet + Map Tiles** | Delivery location picker | `components/customer/DeliveryMapPicker.jsx` | Public tile URLs (Google street/satellite primary, OpenStreetMap & Esri fallbacks). | Interactive GPS pin drop for delivery addresses around Bahir Dar. |

---

## System Architecture

```mermaid
flowchart TB
    subgraph Clients["Clients (Desktop / Mobile / PWA)"]
        Guest["Customer App"]
        Staff["Staff Portal (6 Roles)"]
        SW["Service Worker (/sw.js)"]
    end

    subgraph Edge["Vercel Edge"]
        SPA["React 19 + Vite 8 SPA"]
        Proxy["/api/v1/* Rewrite Proxy"]
    end

    subgraph Server["Render Node.js Backend"]
        API["Express 4 API (/api/v1)<br/>16 Domain Modules · 301 Routes"]
        WS["WebSocket Gateway (/ws)<br/>Role & Order Scoped"]
        Workers["4 Background Workers<br/>Notification · Alert ·<br/>Reservation Hold · Payment Reconcile"]
    end

    subgraph Data["Neon Platform"]
        PG[("Neon PostgreSQL<br/>86 Models · 19 Enums")]
        AI["Neon AI Gateway"]
    end

    subgraph Providers["External Providers"]
        Chapa["Chapa API v1"]
        IK["ImageKit CDN"]
        Brevo["Brevo v3 SMTP"]
        Push["Browser Push (VAPID)"]
    end

    Guest & Staff --> SPA
    SPA --> Proxy --> API
    Guest -. "WSS /ws?wsTicket=..." .-> WS
    Staff -. "WSS /ws (cookie/ticket)" .-> WS
    SW <--> Push

    API --> PG & WS & Chapa & IK & Brevo & AI
    Workers --> PG & WS & Push & Chapa & Brevo
    Chapa -. "Raw HMAC Webhook" .-> API
    Brevo -. "Delivery Webhook" .-> API
```

---

## Database Design & ERD

The production Prisma schema (`backend/prisma/schema.prisma`) models all restaurant workflows across **86 tables** and **19 enums**, backed by custom PostgreSQL SQL for exclusion constraints (`uq_reservation_no_table_overlap`) and hot-path indexes.

```mermaid
erDiagram
    Restaurant ||--o| RestaurantSettings : configures
    Restaurant ||--o{ BusinessHours : defines
    Restaurant ||--o{ FloorPlan : contains
    Restaurant ||--o{ RestaurantTable : owns
    Restaurant ||--o{ MenuCategory : categorizes
    Restaurant ||--o{ StaffUser : employs

    StaffUser ||--o{ RoleAssignment : holds
    Role ||--o{ RoleAssignment : assigned
    Role ||--o{ RolePermission : grants
    Permission ||--o{ RolePermission : mapped
    StaffUser ||--o{ StaffSession : opens
    TrustedDevice ||--o{ StaffSession : backs
    StaffUser ||--o{ StaffInvitation : invited
    StaffUser ||--o{ VerificationCode : verifies

    MenuCategory ||--o{ MenuItem : lists
    MenuItem ||--o{ MenuItemImage : displays
    MenuItem ||--o{ MenuItemModifierGroup : links
    MenuModifierGroup ||--o{ MenuModifierOption : defines
    MenuItem ||--o{ PriceHistory : tracks
    MenuItem ||--o| Recipe : uses
    Recipe ||--o{ RecipeIngredient : requires
    Ingredient ||--o{ RecipeIngredient : consumed
    Ingredient ||--o{ StockMovement : logs

    FloorPlan ||--o{ RestaurantTable : positions
    RestaurantTable ||--o{ TableQR : issues
    TableQR ||--o{ QRScanEvent : tracks
    RestaurantTable ||--o{ TableSession : opens
    RestaurantTable ||--o{ WaiterAssignment : staffed_by
    RestaurantTable ||--o{ Reservation : booked_for

    CustomerContact ||--o{ GuestOrder : places
    CustomerContact ||--o{ Reservation : books
    CustomerContact ||--o{ GuestAccessToken : holds

    TableSession ||--o{ GuestOrder : groups
    GuestOrder ||--o{ OrderLine : contains
    OrderLine ||--o{ OrderLineModifier : customized
    GuestOrder ||--o| KitchenTicket : prepares
    KitchenTicket ||--o{ KitchenTicketLine : breaks_down
    GuestOrder ||--o| Delivery : dispatches
    GuestOrder ||--o{ Tip : receives

    OrderCheckout ||--o| PaymentTransaction : settles
    OrderCheckout ||--o| GuestOrder : creates
    GuestOrder ||--o{ PaymentTransaction : paid_by
    Reservation ||--o| PaymentTransaction : deposit
    PaymentTransaction ||--o{ PaymentWebhookEvent : receives
    PaymentTransaction ||--o{ RefundRecord : refunds
    PaymentTransaction ||--o| Receipt : issues
    TableSession ||--o{ BillAdjustment : credits

    StaffUser ||--o{ StaffNotification : notified
    StaffNotification ||--o{ NotificationDelivery : sent_via
    GuestOrder ||--o{ CustomerNotification : alerts
    EmailOutbox ||--o{ EmailDeliveryAttempt : attempts
    MediaAsset ||--o{ MediaAssignment : linked
    StaffUser ||--o{ ShiftRoster : scheduled
    StaffUser ||--o{ StaffAttendance : clocks
    StaffUser ||--o{ LeaveRequest : requests
```

### Complete Domain Breakdown (86 Models)

| Domain | Models | Key Highlights |
| :--- | :---: | :--- |
| Restaurant & Config | 4 | `Restaurant`, `RestaurantSettings`, `BusinessHours`, `ServiceAvailability` |
| Staff, RBAC & Auth | 10 | `StaffUser`, `StaffInvitation`, `Role`, `Permission`, `RoleAssignment`, `RolePermission`, `StaffSession`, `TrustedDevice`, `VerificationCode`, `LoginSecurityEvent` |
| Customers & Tokens | 4 | `CustomerContact`, `GuestAccessToken`, `CustomerOrderReference`, `CustomerDevice` |
| Menu & Pricing | 7 | `MenuCategory`, `MenuItem`, `MenuItemImage`, `MenuModifierGroup`, `MenuModifierOption`, `MenuItemModifierGroup`, `PriceHistory` |
| Floor, Tables & QR | 6 | `FloorPlan`, `RestaurantTable`, `TableQR`, `TableSession`, `WaiterAssignment`, `QRScanEvent` |
| Orders | 5 | `GuestOrder`, `OrderLine`, `OrderLineModifier`, `OrderStatusHistory`, `OrderAssignment` |
| Payments & Receipts | 9 | `PaymentTransaction`, `PaymentWebhookEvent`, `PaymentStatusHistory`, `OrderCheckout`, `BillAdjustment`, `Receipt`, `RefundRecord`, `CashCollection`, `Tip` |
| Reservations | 2 | `Reservation` (GiST non-overlap constraint), `ReservationStatusHistory` |
| Kitchen (KDS) | 3 | `KitchenTicket`, `KitchenTicketLine`, `KitchenStatusHistory` |
| Delivery | 2 | `Delivery`, `DeliveryStatusHistory` |
| Inventory & Expenses | 7 | `IngredientCategory`, `Ingredient`, `Recipe`, `RecipeIngredient`, `StockMovement`, `ExpenseCategory`, `Expense` |
| Audit Logging | 1 | `StaffAuditLog` |
| Notifications, Push & Email | 14 | `StaffNotification`, `NotificationRead`, `CustomerNotification`, `NotificationRule`, `NotificationPreference`, `PushSubscription`, `StaffPushSubscription`, `GuestPushSubscription`, `NotificationDelivery`, `NotificationSchedule`, `EmailOutbox`, `EmailDeliveryAttempt`, `EmailEvent`, `EventOutbox` |
| Settings & History | 3 | `SystemSetting`, `RestaurantSetting`, `SettingChangeHistory` |
| Media Library | 2 | `MediaAsset`, `MediaAssignment` |
| Ops, HR & Catering | 7 | `WaiterRequest`, `DiscountCoupon`, `ApprovalRequest`, `ShiftRoster`, `StaffAttendance`, `LeaveRequest`, `CateringRequest` |

Full inventory: [docs/database/schema-overview.md](docs/database/schema-overview.md).

---

## Complete API Documentation

**Base Path**: `/api/v1` · **WebSocket**: `/ws` · **Total Definitions**: **301** (300 router registrations across 16 mounted modules + 1 raw Chapa webhook handler in `app.js`).

Every error conforms to a single structured JSON envelope:

```json
{
  "success": false,
  "message": "That table is already reserved or held during the selected interval.",
  "error": { "code": "RESERVATION_OVERLAP", "status": 409, "details": [] },
  "meta": { "requestId": "req_example_001", "timestamp": "2026-12-23T12:00:00.000Z", "path": "/api/v1/reservations" }
}
```

<details>
<summary><strong>Health, Diagnostics & Raw Webhook (6 routes)</strong></summary>

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/payments/chapa/webhook` | HMAC Signature | Raw-body Chapa webhook receiver (mounted before JSON parser; 300/min). |
| `GET` | `/health` | Public | Liveness probe (`Cache-Control: no-store`). |
| `GET` | `/health/ready`, `/health/db` | Public | PostgreSQL connectivity readiness probe. |
| `GET` | `/health/notifications` | Public | 10s-cached Web Push & worker readiness diagnostics. |
| `GET` | `/neon/status` | Public | End-to-end probe of all 6 Neon platform services. |

</details>

<details>
<summary><strong>Authentication, MFA, Devices & Invitations (35 routes)</strong></summary>

- **Public**: `GET /auth/session`, `POST /auth/login`, `POST /auth/mfa/verify`, `POST|GET /auth/mfa/resend`, `GET /auth/verification/status`, `GET /auth/email/status`, `POST /auth/verify-device`, `POST /auth/device/verify`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/invitations/{verify,accept,request-new}`
- **Authenticated**: `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all`, `GET /auth/me`, `PATCH /auth/me/preferences`, `GET /auth/ws-ticket`, `POST /auth/change-password`, `GET /auth/devices`, `GET /auth/sessions`, `DELETE /auth/sessions/:sessionId`, `DELETE /auth/devices/:deviceId`, `POST /auth/devices/:deviceId/revoke`, `POST /auth/devices/remove`, `GET /auth/notifications`, `PATCH /auth/notifications/:id/read`, `POST /auth/notifications/read-all`
- **Manager**: `POST|GET /auth/staff`, `PATCH /auth/staff/:id/{status,roles}`, `GET /auth/audit`

</details>

<details>
<summary><strong>Staff Admin, Customer Moderation & Roles (25 routes)</strong></summary>

- **Manager (`staff.routes.js`)**: `POST /manager/staff/invitations`, `POST /manager/staff/:id/invitations/resend`, `POST /manager/staff/:id/{ban,unban}`, `GET /manager/customers`, `PATCH /manager/customers/:id`, `POST /manager/customers/:id/{ban,unban,anonymize}`, `GET|POST /staff`, `PATCH|DELETE /staff/:id`, `POST /staff/:id/{deactivate,reactivate}`, `POST|DELETE /staff/:id/devices/:deviceId(/revoke)`, `GET /staff/:id/sessions`, `POST /staff/:id/sessions/terminate-all`, `DELETE /staff/:id/sessions/:sessionId`
- **Authenticated**: `GET /staff/:id`, `GET /staff/:id/devices`, `GET /roles`, `GET /roles/:id`
- **Manager (`roles.routes.js`)**: `GET /permissions`

</details>

<details>
<summary><strong>Menu Catalog & AI Bilingual Descriptions (12 routes)</strong></summary>

- **Optional Auth**: `GET /menu/categories`, `GET /menu`, `GET /menu/:id`
- **Manager / Chef**: `PATCH /menu/:id/availability`
- **Manager**: `POST /menu/categories`, `PATCH /menu/categories/reorder`, `PATCH|DELETE /menu/categories/:id`, `POST /manager/menu/describe`, `POST /menu`, `PATCH|DELETE /menu/:id`

</details>

<details>
<summary><strong>Tables, 3D Floor Plans & QR Print Studio (33 routes)</strong></summary>

- **Public**: `GET /tables/public`, `GET /public/table/scan/:qrToken`, `GET /public/table/:qrToken`, `GET /tables/qr/:token`, `POST /public/table/session`
- **Staff (`manager/waiter/receptionist/cashier`)**: `GET /manager/floors`, `GET /manager/floor-plan`, `GET /tables/floor-plan`, `GET /manager/tables`, `GET /tables`, `GET|PATCH /tables/:id`
- **Manager**: `POST /manager/floors`, `PATCH|DELETE /manager/floors/:id`, `PATCH /manager/floor-plan/layout`, `GET /tables/qr`, `GET /manager/qr/history`, `POST /manager/qr/batch-replace`, `GET|POST /manager/tables/:id/qr`, `POST /tables/:id/qr(/revoke)`, `POST /manager/qr/:id/{revoke,replace}`, `GET /manager/qr/:id/print`, `DELETE /manager/qr/:id`, `POST /manager/tables`, `PATCH|DELETE /manager/tables/:id`, `PATCH /manager/tables/:id/position`, `POST /manager/tables/:id/assign-waiter`, `POST /tables`

</details>

<details>
<summary><strong>Orders, Payment-First Checkout & Chapa Payments (22 routes)</strong></summary>

- **Token-gated**: `GET /public/orders/:token`, `GET /public/receipts/:token`, `GET /public/receipts/:token/pdf`
- **Public / Optional**: `GET /orders/lookup`, `GET /orders/chapa/checkout` (returns `405`), `POST /orders/chapa/checkout`, `GET|POST /orders`, `GET /orders/:id`, `GET /orders/:id/receipt(/pdf)`, `POST /orders/:id/ws-ticket`, `PATCH /orders/:id/edit`, `POST /orders/:id/{cancellation-requests,cancel-request,rate}`, `POST /payments/chapa/initialize`, `GET /payments/:paymentRef/status`, `POST /payments/:paymentRef/confirm`
- **Staff**: `PATCH /orders/:id/status` (`manager/cashier/waiter/chef/delivery`), `POST /orders/:id/assign` (`manager/cashier`), `POST /payments/:paymentRef/reverify` (`manager/cashier`)

</details>

<details>
<summary><strong>Notifications & Web Push (38 routes)</strong></summary>

- **Public**: `GET /notifications/push-config`, `GET /notifications/push/public-key`, `POST /public/customer-device/register`, `GET /public/customer-device/orders`
- **Authenticated**: `GET /notifications`, `GET /notifications/sync`, `PATCH /notifications/:id/read`, `POST /notifications/{read-all,ack}`, `POST /notifications/:id/{ack,dismiss}`, `DELETE /notifications/:id`, `GET|PUT|PATCH /notifications/preferences`, `GET /notifications/push/{subscriptions,status}`, `POST /notifications/push/{subscriptions,subscribe,unsubscribe,test}`, `DELETE /notifications/push/subscribe`, `DELETE /notifications/push/subscriptions/:id`
- **Manager**: `GET /notifications/rules`, `PATCH /notifications/rules/:id`, `POST /notifications/test`, `GET /notifications/{deliveries,worker/metrics}`
- **Guest Token (`X-MESOB-GUEST-TOKEN`)**: `GET /orders/:id/notifications`, `GET|PUT|PATCH /orders/:id/notifications/preferences`, `POST /orders/:id/notifications/:notificationId/{ack,dismiss}`, `PATCH /orders/:id/notifications/:notificationId/read`, `POST /orders/:id/push-subscriptions`, `POST /orders/:id/push-unsubscribe`, `DELETE /orders/:id/push-subscriptions/:subId`

</details>

<details>
<summary><strong>Operational Workflows — Reservations, Kitchen, Waiter, Delivery, Cashier, Backoffice & HR (102 routes)</strong></summary>

- **Public / Optional**: `GET /restaurant/public`, `GET /discounts/validate/:code`, `POST /public/waiter-requests`, `POST /waiter-requests`, `POST /catering`, `POST /tips`, `GET /reservations/{availability,time-slots}`, `GET /reservations/checkouts/:draftId`, `POST /reservations/checkouts/:draftId/pay`, `GET /reservations/:ref`, `GET /reservations/:ref/receipt(/pdf)`, `POST /reservations`, `POST /reservations/:ref/reschedule`, `PATCH /reservations/:ref`
- **Reservations Staff**: `POST /reservations/qr/scan` (`receptionist/waiter/manager`), `POST /reservations/:ref/send-payment-link`, `DELETE /reservations/:ref` (`receptionist/manager`), `GET /reservations` (`receptionist/manager/waiter`)
- **Kitchen**: `GET /kitchen/{queue,tickets}` & `/:id`, `POST /kitchen/tickets/:id/{accept,start,complete}`, `PATCH /kitchen/tickets/:id(/priority)`, `POST /kitchen/items/:itemId/unavailable` (`chef/manager`); `POST /kitchen/tickets/:id/dispatch` (`waiter/delivery/manager`); `PATCH /kitchen/items/:itemId/status` (`chef/manager/waiter`)
- **Waiter**: `GET /waiter/{dashboard,tables,orders,history}`, `POST /waiter/orders/:orderId/served`, `POST /waiter/requests/:id/{acknowledge,progress,complete}`, `POST /waiter/tables/:tableId/call-cashier`, `POST /waiter-requests/:id/resolve` (`waiter/manager`); `GET /waiter/requests` & `/waiter-requests` (`waiter/manager/cashier`)
- **Delivery**: `GET /deliveries` (`delivery/manager/cashier`), `GET /deliveries/couriers`, `GET|PATCH /deliveries/availability`, `POST /deliveries/:id/accept`, `PATCH /deliveries/:id/status` (`delivery/manager`), `DELETE /deliveries/:id/proof` (`manager`)
- **Cashier & Finance**: `GET|POST /payments`, `POST /payments/reconcile`, `GET|POST /refunds`, `GET|POST /cash-collections`, `GET /cashier/{dashboard,to-pay,requests,shift,receipts}`, `GET /cashier/tables/sessions/:sessionId/bill`, `GET /cashier/orders/:id/bill`, `POST /cashier/bills/settle`, `GET /cashier/chapa/:paymentId/status`, `GET /cashier/receipts/:id(/pdf)` (`cashier/manager`); `GET /tips` (`waiter/delivery/cashier/manager`); `POST /tips/:id/confirm` (`waiter/delivery/manager`)
- **Approvals, Stock, Expenses, Discounts, Catering & HR**: `GET /approvals` (`manager/cashier`), `POST /approvals/:id/decide`, `GET /manager/cancellation-requests`, `POST /manager/cancellation-requests/:id/{approve,reject,clarify}`, `GET|POST|PATCH /discounts`, `GET|PATCH /catering`, `GET /ingredients`, `GET /stock-movements`, `GET /recipes` (`manager/chef`), `POST /ingredients`, `POST /ingredients/:id/adjust`, `PUT /recipes/:menuItemId`, `GET|POST|PATCH /expenses`, `GET|POST /hr/roster`, `POST /hr/roster/:id/extend`, `GET|POST /hr/attendance`, `GET /hr/my-shift`, `POST /hr/my-shift/extend`, `GET /hr/leave` (all 6 roles), `POST /hr/leave`, `POST /hr/leave/:id/decide`, `GET /reports/dashboard`

</details>

<details>
<summary><strong>Reports, Media Library, Email Outbox, Settings & Audit (28 routes)</strong></summary>

- **Reports (`manager`)**: `GET /reports`, `GET /reports/:report`, `GET /reports/:report/export/pdf`, `GET /reports/:report/export/xlsx`
- **Media (`auth` / `manager`)**: `GET /media/upload-auth`, `POST /media/{register,upload,assignments}`, `GET /media`, `GET /media/:id`, `DELETE /media/assignments/:id`; Manager: `GET /media/upload-diagnostics`, `DELETE /media/:id`
- **Email (`manager` / webhook)**: `GET /emails`, `GET /emails/metrics`, `GET /emails/:id`, `GET /emails/:id/attempts`, `POST /emails/:id/retry`, `POST /webhooks/brevo`
- **Settings & Audit (`manager`)**: `GET /settings`, `POST /settings/request-confirmation`, `GET /settings/history`, `POST /settings/history/:historyId/restore`, `GET|PATCH /settings/:category`, `GET /audit-logs`, `GET /audit-logs/:id`, `GET /audit`

</details>

Expanded catalog & sanitized payload examples: [docs/api/endpoint-catalog.md](docs/api/endpoint-catalog.md).

---

## Key Architecture Flows

```mermaid
sequenceDiagram
    actor Guest
    participant SPA as React 19 SPA
    participant API as Express API
    participant DB as Neon PostgreSQL
    participant Chapa as Chapa API v1
    participant WS as WebSocket (/ws)

    Guest->>SPA: Submit cart (Chapa)
    SPA->>API: POST /orders/chapa/checkout
    API->>DB: Save OrderCheckout draft
    API->>Chapa: POST /v1/transaction/initialize
    Chapa-->>API: Verified https://checkout.chapa.co URL
    Guest->>Chapa: Pay in ETB
    Chapa->>API: Raw-body HMAC webhook + return poll
    API->>Chapa: GET /v1/transaction/verify/:tx_ref
    API->>DB: Atomic convert -> GuestOrder + KitchenTicket + Receipt
    API->>WS: Post-commit realtime broadcasts
```

More diagrams (Use Case, QR Table Session, Auth/MFA State Machine, Order Activity, Deployment Topology): [docs/architecture/diagrams.md](docs/architecture/diagrams.md).

---

## Engineering Decisions & Technical Highlights

- **Pure JavaScript full-stack discipline**: Automated CI check (`verify-js.js`) ensures zero `.ts`/`.tsx` drift inside `backend/src` and `frontend/src`.
- **PostgreSQL-enforced invariants**: Advisory locks, `SELECT ... FOR UPDATE`, partial unique index on active table sessions, and `btree_gist` exclusion constraints guarantee integrity under concurrent requests — not just in app code.
- **No silent empty states on error**: `DataState.jsx` enforces strict separation between loading skeletons, blocking error cards (with correlation `requestId` + Retry), and verified empty states.
- **Strict cache isolation**: React Query `clearStaffSessionCache()` purges all staff-scoped query caches immediately on logout or 401 expiration.
- **Zero-dependency binary exports**: Deterministic PDF 1.4 receipts/reports and two-sheet OOXML `.xlsx` workbooks built directly with Node's `zlib` (including formula-injection escaping).
- **Safe AI integration**: Menu copy generation validates strict JSON, blocks forbidden allergen-free claims, appends omitted declared allergens, and maps upstream gateway 401/402/403 codes cleanly to actionable 503 diagnostics.
- **Deploy-resilient SPA**: `RouteErrorBoundary` recovers automatically from stale hashed chunk imports after frontend redeploys.

---

## Project Structure

Summarized structure of the real MESOB monorepo (frontend & database folders show directory hierarchy without listing individual internal source files; backend shows domain folders and main entry points).

```text
mesob/
├── .github/
│   └── workflows/               # CI pipeline (compliance, secret audit, tests, build)
├── backend/
│   ├── prisma/                  # Prisma schema, seed, and custom PostgreSQL SQL
│   │   └── sql/                 # Exclusion constraint, performance indexes, cleanup SQL
│   ├── scripts/                 # Build, schema drift, push check & phase scripts
│   ├── src/
│   │   ├── app.js               # Express app, middleware pipeline, raw webhook mount
│   │   ├── server.js            # HTTP server, WebSocket gateway & background workers
│   │   ├── config/              # Env validation & system constants
│   │   ├── database/            # Prisma client, transactions & health check
│   │   ├── middleware/          # Request context, security, rate limit, validation, errors
│   │   ├── modules/             # 16 modular domain packages
│   │   ├── routes/              # API router aggregator & Neon status endpoint
│   │   ├── services/            # Neon 6-service helpers & email wrapper
│   │   ├── test/                # 41 Vitest unit & integration suites
│   │   ├── utils/               # Money/time/Ethiopian clock, redaction, TTL cache
│   │   └── websocket/           # Authenticated role/order-scoped WebSocket server
│   ├── .env.example
│   ├── package.json
│   └── vitest.config.js
├── frontend/
│   ├── public/
│   │   ├── brand/               # Brand emblem, wordmark & section photography
│   │   ├── food/                # Bundled menu photography
│   │   ├── lang/                # Public locale fallback
│   │   └── sounds/              # Alert audio chimes
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── media/
│   │   │   ├── notifications/
│   │   │   ├── reactbits/
│   │   │   ├── receipts/
│   │   │   ├── reservations/
│   │   │   ├── staff/
│   │   │   ├── tables/
│   │   │   └── ui/
│   │   ├── features/
│   │   │   └── auth/
│   │   │       ├── components/
│   │   │       ├── hooks/
│   │   │       └── services/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   └── lang/
│   │   ├── locales/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   └── staff/
│   │   │       ├── cashier/
│   │   │       ├── chef/
│   │   │       ├── delivery/
│   │   │       ├── emails/
│   │   │       ├── manager/
│   │   │       ├── media/
│   │   │       ├── receptionist/
│   │   │       ├── settings/
│   │   │       └── waiter/
│   │   ├── services/
│   │   │   ├── api/
│   │   │   └── media/
│   │   ├── test/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   └── vitest.config.js
├── scripts/                     # verify-js.js & scan-secrets.js
├── neon.js                      # Neon platform declaration
├── package.json                 # npm workspaces manifest
├── render.yaml                  # Render backend blueprint
└── vercel.json                  # Vercel frontend blueprint & headers
```

---

## Code Samples

This showcase includes sanitized, standalone examples adapted directly from the production codebase.

| File | Demonstrates |
| :--- | :--- |
| [examples/frontend/login-page.example.jsx](examples/frontend/login-page.example.jsx) | Multi-step staff auth branching (`NEW_DEVICE_CHALLENGE`, `MFA_REQUIRED`, `DEVICE_LIMIT_REACHED`, `AUTHENTICATED`) and post-auth role routing. |
| [examples/frontend/dish-card.example.jsx](examples/frontend/dish-card.example.jsx) | Bilingual English/Amharic dish card, safe gallery fallback, and inline cart quantity controls. |
| [examples/frontend/data-state.example.jsx](examples/frontend/data-state.example.jsx) | Strict loading / error (with `requestId` + Retry) / empty state separation. |
| [examples/backend/validation.example.js](examples/backend/validation.example.js) | Allow-listed body validation blocking unexpected mass-assignment fields. |
| [examples/backend/api-route.example.js](examples/backend/api-route.example.js) | Static-above-dynamic route ordering, role guards, and timing-safe HMAC-SHA256 Chapa webhook verification. |
| [examples/database/schema.example.prisma](examples/database/schema.example.prisma) | Prisma excerpts for `TableSession`, payment-first `OrderCheckout`, and interval-locked `Reservation`. |
| [examples/configuration/.env.example](examples/configuration/.env.example) | Complete placeholder-only environment variable template covering all integrations. |
| [tests/authentication/chapa-signature.test.example.js](tests/authentication/chapa-signature.test.example.js) | Vitest unit tests verifying both Chapa HMAC signature schemes and rejecting forged headers. |
| [tests/api/ethiopian-clock.test.example.js](tests/api/ethiopian-clock.test.example.js) | Pure unit tests covering canonical Ethiopian 12-hour clock conversions. |
| [tests/frontend/error-states.test.example.jsx](tests/frontend/error-states.test.example.jsx) | React Testing Library check confirming errors never flash an empty state. |

**Snippet — Timing-Safe Chapa Webhook Verification** (from [examples/backend/api-route.example.js](examples/backend/api-route.example.js)):

```js
export function timingSafeHexEqual(actual, expected) {
  const left = String(actual || '').trim().toLowerCase();
  const right = String(expected || '').trim().toLowerCase();
  if (!left || !right || left.length !== right.length) return false;
  return crypto.timingSafeEqual(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8'));
}
```

---

## Live Demo

- **Public Customer App**: [https://mesob-nu.vercel.app](https://mesob-nu.vercel.app)
- **Staff Portal Login**: [https://mesob-nu.vercel.app/system/login](https://mesob-nu.vercel.app/system/login)

*(Staff accounts are manager-provisioned with MFA and trusted-device protection. Demo credentials are not published in this repository; reach out via email or LinkedIn for a guided walkthrough.)*

---

## Demo Video

- **Walkthrough Video**: *[Add demo video URL when available]*

---

## Using the Showcase Examples

This repository does **not** contain the complete production application source code, database migrations, or live credentials, so it is not meant to be booted as the full restaurant system. It is structured for code review, architecture evaluation, and portfolio browsing. You can review all docs directly on GitHub or inspect individual examples inside `examples/` and `tests/`.

---

## Security and Intellectual Property

- **All Rights Reserved**: See [LICENSE.txt](LICENSE.txt). Public visibility does not grant permission to copy, redistribute, or commercially exploit the materials or underlying software without written authorization.
- **Zero Secrets Exposed**: No API keys, database URLs with credentials, JWT/session secrets, SMTP passwords, VAPID private keys, or real customer records appear in this repository.
- **Screenshot Screening**: Screenshots exposing personal emails, phone numbers, session IPs, or scannable live table QR codes were excluded from `screenshots/`.

---

## Contact

**Developer:** Hailemichael Shitaye Tewachew

**GitHub:** https://github.com/hailemichael-dev

**LinkedIn:** https://www.linkedin.com/in/haile-michael-dev

**Email:** haielmichaelshitaye2@gmail.com

**Portfolio:** [Add portfolio URL when available]
