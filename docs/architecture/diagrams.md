# Architecture & Engineering Diagrams

All Mermaid diagrams reflect the actual MESOB production implementation.

## 1. Use Case Diagram

```mermaid
flowchart LR
    Guest(("Customer / Guest"))
    Manager(("Manager"))
    Cashier(("Cashier"))
    Waiter(("Waiter"))
    Chef(("Chef"))
    Delivery(("Delivery Courier"))
    Receptionist(("Receptionist"))

    subgraph CustomerUC["Customer Workflows"]
        UC1["Browse Bilingual Menu (EN / AM)"]
        UC2["Scan Table QR & Order Dine-In"]
        UC3["Takeaway & Map-Pinned Delivery"]
        UC4["Pay via Chapa (ETB) or Cash"]
        UC5["Track Order & Opt In to Web Push"]
        UC6["Reserve Table (3D Picker) & Deposit"]
        UC7["Pre-Kitchen Edit / Cancel Request"]
        UC8["Rate Meal & Leave Tip"]
    end

    subgraph StaffUC["Staff Workspaces"]
        UC9["Menu, AI Copy, 3D Floor & QR Studio"]
        UC10["Staff Invites, Roles, Devices & Audit"]
        UC11["Reports (PDF/XLSX), Settings & Emails"]
        UC12["Bills, PDF Receipts, Refunds & Shifts"]
        UC13["Serve Tables, Guest Calls & Cashier Call"]
        UC14["Kitchen Queue, Line Prep & 86 Toggle"]
        UC15["Accept Jobs, Deliver & Proof Upload"]
        UC16["Reservations, Walk-Ins & QR Check-In"]
    end

    Guest --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7 & UC8
    Manager --> UC9 & UC10 & UC11 & UC12 & UC13 & UC14 & UC15 & UC16
    Cashier --> UC12
    Waiter --> UC13
    Chef --> UC14
    Delivery --> UC15
    Receptionist --> UC16
```

## 2. Payment-First Chapa Checkout Sequence

```mermaid
sequenceDiagram
    actor Guest
    participant SPA as React 19 SPA
    participant API as Express API (/api/v1)
    participant DB as Neon PostgreSQL
    participant Chapa as Chapa API v1
    participant WS as WebSocket (/ws)

    Guest->>SPA: Submit cart + choose Chapa
    SPA->>API: POST /orders/chapa/checkout
    API->>DB: Validate server prices & create OrderCheckout draft
    API->>Chapa: POST /v1/transaction/initialize
    Chapa-->>API: checkout_url (verified https://checkout.chapa.co)
    API->>DB: Record PENDING PaymentTransaction
    API-->>SPA: checkoutUrl + paymentRef
    SPA->>Chapa: Redirect guest to hosted checkout
    Guest->>Chapa: Complete ETB payment

    par Webhook
        Chapa->>API: POST /payments/chapa/webhook (raw bytes + HMAC)
        API->>API: Timing-safe HMAC-SHA256 check
        API->>DB: Persist PaymentWebhookEvent
    and Return Poll
        Chapa-->>SPA: Redirect to /pay/chapa
        SPA->>API: POST /payments/:paymentRef/confirm
    end

    API->>Chapa: GET /v1/transaction/verify/:tx_ref
    Chapa-->>API: Verified success + amount
    API->>DB: Tx: mark COMPLETED, create GuestOrder + KitchenTicket + Receipt
    API->>WS: Publish post-commit events
    WS-->>SPA: Live order & staff notifications
```

## 3. QR Table Session Sequence

```mermaid
sequenceDiagram
    actor Guest
    participant Browser
    participant API as Express API
    participant DB as Neon PostgreSQL

    Guest->>Browser: Scan printed table QR card
    Browser->>API: GET /api/v1/public/table/scan/:qrToken
    API->>DB: Lookup TableQR by SHA-256(codeHash)
    API->>DB: Log QRScanEvent
    API->>API: Sign 1h HS256 JWT (mesob_qr_session)
    API-->>Browser: Redirect -> /menu-<jwt>
    Browser->>API: POST /api/v1/public/table/session
    API->>DB: Single-device claim + SELECT ... FOR UPDATE
    API->>DB: Open/Join single OPEN TableSession
    API-->>Browser: Session context + public table summary
```

## 4. Staff Authentication, MFA & Trusted Devices

```mermaid
stateDiagram-v2
    [*] --> Login: POST /auth/login
    Login --> PasswordCheck: bcrypt (12 rounds)
    PasswordCheck --> Rejected: Invalid / Banned
    PasswordCheck --> DeviceCheck: Valid Password
    DeviceCheck --> DeviceLimit: Trusted Devices >= 2
    DeviceLimit --> RemoveSlot: Revoke Old Slot
    RemoveSlot --> DeviceCheck
    DeviceCheck --> VerifyDevice: Unrecognized Browser
    VerifyDevice --> MFACheck: Code Verified (Brevo Email)
    DeviceCheck --> MFACheck: Valid Trusted Cookie
    MFACheck --> VerifyMFA: 2FA Enabled
    VerifyMFA --> ActiveSession: SHA-256 Token in DB
    MFACheck --> ActiveSession: 2FA Not Required
    ActiveSession --> [*]: Logout / Revoke / Idle > 48h
```

## 5. Order Lifecycle Activity

```mermaid
flowchart TD
    Start["Order Submitted"] --> Pay{"Payment Method"}
    Pay -- "Chapa (Payment-First)" --> Draft["OrderCheckout Draft -> Verify"]
    Draft -- "Verified" --> Kitchen["GuestOrder + KitchenTicket QUEUED"]
    Draft -- "Expired/Failed" --> Drop["Expired (No Ticket)"]
    Pay -- "Cash / POS" --> Kitchen
    Kitchen --> Amend{"Pre-Kitchen Edit / Cancel?"}
    Amend -- "Edit" --> Kitchen
    Amend -- "Cancel Request" --> Approve["Manager Decision"]
    Approve -- "Approved" --> Cancelled["CANCELLED"]
    Approve -- "Rejected" --> Prep["ACCEPTED -> PREPARING -> READY"]
    Amend -- "Proceed" --> Prep
    Prep --> Ch{"Channel"}
    Ch -- "Dine-In" --> Serve["Waiter SERVED -> Cashier Settle"]
    Ch -- "Takeaway" --> Pickup["Pickup -> Cashier Settle"]
    Ch -- "Delivery" --> Deliv["PICKED_UP -> EN_ROUTE -> DELIVERED"]
    Serve & Pickup & Deliv --> Done["Receipt + Close Session + COMPLETED"]
```

## 6. Deployment Topology

```mermaid
flowchart TB
    Users["Guests & Staff (HTTPS / WSS)"] --> Vercel["Vercel Hosting<br/>React 19 SPA + Security Headers + /sw.js"]
    Vercel -- "/api/v1/* rewrite" --> Render["Render Web Service (Node.js, Frankfurt)<br/>Express API + WebSocket + 4 Workers"]
    Users -. "WSS /ws" .-> Render
    Render -- "Pooled DATABASE_URL" --> Neon["Neon PostgreSQL<br/>(86 Models, 19 Enums)"]
    Render --> Ext["Chapa v1 · ImageKit CDN ·<br/>Brevo v3 · Web Push VAPID · Neon AI Gateway"]
    GH["GitHub Actions CI<br/>verify-js · scan-secrets · tests · build"] -. "autoDeploy" .-> Vercel & Render
```
