# Complete API Endpoint Catalog (Public Showcase)

- **Base Path**: `/api/v1`
- **Total Route Definitions**: **301** (300 router entries across 16 mounted route modules + 1 raw Chapa webhook route mounted prior to JSON body parsing)
- **WebSocket Gateway**: `/ws` (cookie or short-lived HMAC `wsTicket`)
- **Standard Error Envelope**: `{ success: false, message, error: { code, status, message, details }, meta: { requestId, timestamp, path } }`

## Sanitized Request / Response Example

**Request (`POST /api/v1/orders`)**
```json
{
  "channel": "DELIVERY",
  "guestName": "Sample Guest",
  "guestPhone": "+251900000000",
  "deliveryAddress": "Bahir Dar Center",
  "deliveryLatitude": 11.581852,
  "deliveryLongitude": 37.29802,
  "paymentMethod": "CASH",
  "items": [
    { "menuItemId": "00000000-0000-0000-0000-000000000000", "quantity": 2, "modifiers": [] }
  ]
}
```

**Error Example (`409 RESERVATION_OVERLAP`)**
```json
{
  "success": false,
  "message": "That table is already reserved or held during the selected interval.",
  "error": {
    "code": "RESERVATION_OVERLAP",
    "status": 409,
    "message": "That table is already reserved or held during the selected interval.",
    "details": []
  },
  "meta": {
    "requestId": "req_example_001",
    "timestamp": "2026-12-23T12:00:00.000Z",
    "path": "/api/v1/reservations"
  }
}
```

## Module Endpoint Inventory (301 Routes)

| Module | Routes | Endpoints & Authorization |
| :--- | :---: | :--- |
| **Raw Webhook** | 1 | `POST /payments/chapa/webhook` (HMAC raw body, 300/min) |
| **Health** | 4 | `GET /health`, `/health/ready`, `/health/db`, `/health/notifications` (Public) |
| **Neon Diagnostics** | 1 | `GET /neon/status` (Public probe) |
| **Auth & Invitations** | 35 | Public: `GET /auth/session`, `POST /auth/login`, `POST /auth/mfa/verify`, `POST\|GET /auth/mfa/resend`, `GET /auth/verification/status`, `GET /auth/email/status`, `POST /auth/verify-device`, `POST /auth/device/verify`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/invitations/{verify,accept,request-new}` · Auth: `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all`, `GET /auth/me`, `PATCH /auth/me/preferences`, `GET /auth/ws-ticket`, `POST /auth/change-password`, `GET /auth/devices`, `GET /auth/sessions`, `DELETE /auth/sessions/:sessionId`, `DELETE /auth/devices/:deviceId`, `POST /auth/devices/:deviceId/revoke`, `POST /auth/devices/remove`, `GET /auth/notifications`, `PATCH /auth/notifications/:id/read`, `POST /auth/notifications/read-all` · Manager: `POST\|GET /auth/staff`, `PATCH /auth/staff/:id/{status,roles}`, `GET /auth/audit` |
| **Staff & Moderation** | 22 | Manager: `POST /manager/staff/invitations`, `POST /manager/staff/:id/invitations/resend`, `POST /manager/staff/:id/{ban,unban}`, `GET /manager/customers`, `PATCH /manager/customers/:id`, `POST /manager/customers/:id/{ban,unban,anonymize}`, `GET\|POST /staff`, `PATCH\|DELETE /staff/:id`, `POST /staff/:id/{deactivate,reactivate}`, `POST\|DELETE /staff/:id/devices/:deviceId(/revoke)`, `GET /staff/:id/sessions`, `POST /staff/:id/sessions/terminate-all`, `DELETE /staff/:id/sessions/:sessionId` · Auth: `GET /staff/:id`, `GET /staff/:id/devices` |
| **Roles & Permissions** | 3 | Auth: `GET /roles`, `GET /roles/:id` · Manager: `GET /permissions` |
| **Menu & AI Copy** | 12 | Optional: `GET /menu/categories`, `GET /menu`, `GET /menu/:id` · Manager/Chef: `PATCH /menu/:id/availability` · Manager: `POST /menu/categories`, `PATCH /menu/categories/reorder`, `PATCH\|DELETE /menu/categories/:id`, `POST /manager/menu/describe`, `POST /menu`, `PATCH\|DELETE /menu/:id` |
| **Tables, 3D & QR** | 33 | Public: `GET /tables/public`, `GET /public/table/scan/:qrToken`, `GET /public/table/:qrToken`, `GET /tables/qr/:token`, `POST /public/table/session` · Staff (`manager/waiter/receptionist/cashier`): `GET /manager/floors`, `GET /manager/floor-plan`, `GET /tables/floor-plan`, `GET /manager/tables`, `GET\|PATCH /tables/:id`, `GET /tables` · Manager: floor CRUD (`/manager/floors`, `/manager/floors/:id`), `PATCH /manager/floor-plan/layout`, `GET /tables/qr`, `GET /manager/qr/history`, `POST /manager/qr/batch-replace`, `GET\|POST /manager/tables/:id/qr`, `POST /tables/:id/qr(/revoke)`, `POST /manager/qr/:id/{revoke,replace}`, `GET /manager/qr/:id/print`, `DELETE /manager/qr/:id`, `POST /manager/tables`, `PATCH\|DELETE /manager/tables/:id`, `PATCH /manager/tables/:id/position`, `POST /manager/tables/:id/assign-waiter`, `POST /tables` |
| **Orders & Checkout** | 18 | Token-gated: `GET /public/orders/:token`, `GET /public/receipts/:token`, `GET /public/receipts/:token/pdf` · Public: `GET /orders/lookup`, `GET /orders/chapa/checkout` (405) · Optional: `GET\|POST /orders`, `POST /orders/chapa/checkout`, `GET /orders/:id`, `GET /orders/:id/receipt(/pdf)`, `POST /orders/:id/ws-ticket`, `PATCH /orders/:id/edit`, `POST /orders/:id/{cancellation-requests,cancel-request,rate}` · Staff: `PATCH /orders/:id/status` (`manager/cashier/waiter/chef/delivery`), `POST /orders/:id/assign` (`manager/cashier`) |
| **Chapa Payments** | 4 | Optional: `POST /payments/chapa/initialize`, `GET /payments/:paymentRef/status`, `POST /payments/:paymentRef/confirm` · Manager/Cashier: `POST /payments/:paymentRef/reverify` |
| **Notifications & Push** | 38 | Public: `GET /notifications/push-config`, `GET /notifications/push/public-key`, `POST /public/customer-device/register`, `GET /public/customer-device/orders` · Auth: `GET /notifications`, `GET /notifications/sync`, `PATCH /notifications/:id/read`, `POST /notifications/{read-all,ack}`, `POST /notifications/:id/{ack,dismiss}`, `DELETE /notifications/:id`, `GET\|PUT\|PATCH /notifications/preferences`, `GET /notifications/push/{subscriptions,status}`, `POST /notifications/push/{subscriptions,subscribe,unsubscribe,test}`, `DELETE /notifications/push/subscribe`, `DELETE /notifications/push/subscriptions/:id` · Manager: `GET /notifications/rules`, `PATCH /notifications/rules/:id`, `POST /notifications/test`, `GET /notifications/{deliveries,worker/metrics}` · Guest Token: `GET /orders/:id/notifications`, `GET\|PUT\|PATCH /orders/:id/notifications/preferences`, `POST /orders/:id/notifications/:notificationId/{ack,dismiss}`, `PATCH /orders/:id/notifications/:notificationId/read`, `POST /orders/:id/push-subscriptions`, `POST /orders/:id/push-unsubscribe`, `DELETE /orders/:id/push-subscriptions/:subId` |
| **Operations** | 102 | Public/Optional: `/restaurant/public`, `/discounts/validate/:code`, `/public/waiter-requests`, `/waiter-requests`, `/catering`, `/tips`, `/reservations/{availability,time-slots}`, `/reservations/checkouts/:draftId(/pay)`, `/reservations/:ref(/receipt|/receipt/pdf|/reschedule)` · Reservations Staff: `POST /reservations/qr/scan`, `POST /reservations/:ref/send-payment-link`, `DELETE /reservations/:ref`, `GET /reservations` · Kitchen (`chef/manager`): `/kitchen/{queue,tickets}`, `/kitchen/tickets/:id/{accept,start,complete,priority}`, `/kitchen/items/:itemId/{status,unavailable}` (+ `dispatch` for waiter/delivery/manager) · Waiter (`waiter/manager`): `/waiter/{dashboard,tables,orders,history,requests}`, `/waiter/orders/:orderId/served`, `/waiter/requests/:id/{acknowledge,progress,complete}`, `/waiter/tables/:tableId/call-cashier`, `/waiter-requests/:id/resolve` · Delivery (`delivery/manager`): `/deliveries`, `/deliveries/couriers`, `/deliveries/availability`, `/deliveries/:id/{accept,status}`, `DELETE /deliveries/:id/proof` (manager) · Finance & Cashier (`cashier/manager`): `/payments`, `/payments/reconcile`, `/refunds`, `/cash-collections`, `/tips`, `/cashier/{dashboard,to-pay,requests,shift,receipts}`, `/cashier/tables/sessions/:sessionId/bill`, `/cashier/orders/:id/bill`, `/cashier/bills/settle`, `/cashier/chapa/:paymentId/status`, `/cashier/receipts/:id(/pdf)` · Approvals/Backoffice/HR: `/approvals`, `/manager/cancellation-requests/*`, `/discounts`, `/catering`, `/ingredients`, `/stock-movements`, `/recipes`, `/expenses`, `/hr/{roster,attendance,my-shift,leave}`, `/reports/dashboard` |
| **Reports & Exports** | 4 | Manager: `GET /reports`, `GET /reports/:report`, `GET /reports/:report/export/pdf`, `GET /reports/:report/export/xlsx` |
| **Media Library** | 9 | Auth: `GET /media/upload-auth`, `POST /media/{register,upload,assignments}`, `GET /media`, `GET /media/:id`, `DELETE /media/assignments/:id` · Manager: `GET /media/upload-diagnostics`, `DELETE /media/:id` |
| **Email Outbox** | 6 | Manager: `GET /emails`, `/emails/metrics`, `/emails/:id`, `/emails/:id/attempts`, `POST /emails/:id/retry` · Public Webhook: `POST /webhooks/brevo` |
| **Settings & Audit** | 9 | Manager: `GET /settings`, `POST /settings/request-confirmation`, `GET /settings/history`, `POST /settings/history/:historyId/restore`, `GET\|PATCH /settings/:category`, `GET /audit-logs`, `GET /audit-logs/:id`, `GET /audit` |
