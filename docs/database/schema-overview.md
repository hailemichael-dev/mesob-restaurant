# Database Schema Overview (Public Showcase)

MESOB runs on **Neon PostgreSQL** with **Prisma ORM 6.4.1**. The schema defines **86 relational models**, **19 enums**, and custom PostgreSQL constraints/indexes for concurrency safety.

No real database credentials, connection strings, or customer rows are included in this showcase.

## Key Concurrency & Integrity Constraints

- **Single Open Session per Physical Table**: Partial unique index `uq_table_sessions_one_open_per_table` on `table_sessions` guarantees at most one `OPEN` session per `table_id`, backed by `SELECT ... FOR UPDATE` row locks.
- **No Overlapping Reservations**: PostgreSQL `btree_gist` exclusion constraint `uq_reservation_no_table_overlap` prevents overlapping `[start_at, block_end_at)` intervals on the same table for `PENDING_DEPOSIT`, `CONFIRMED`, and `SEATED` bookings.
- **Payment-First Isolation**: `order_checkouts` holds draft payloads with unique `token_hash`, `payment_id`, and `order_id` constraints so one checkout can never create duplicate orders or capture two payments.
- **Deposit-Credit Separation**: Reservation deposit payments remain linked to `reservations`; `bill_adjustments` rows apply deposit credits to final bills without mutating payment history.
- **Hashed Credentials Everywhere**: Sessions, device credentials, MFA codes, staff invitations, table QR tokens, guest access tokens, and checkout tokens are stored exclusively as SHA-256 digests.

## Enums (19)

`OrderChannel` · `OrderStatus` · `PaymentMethod` · `PaymentStatus` · `BillAdjustmentType` · `BillAdjustmentStatus` · `TipStatus` · `ReservationStatus` · `KitchenStatus` · `DeliveryStatus` · `StockMovementType` · `EmailStatus` · `OutboxStatus` · `TableSessionStatus` · `DeliveryChannel` · `NotificationDeliveryStatus` · `ScheduleStatus` · `NotificationSeverity` · `NotificationStatus`

## Model Inventory by Domain (86 Models)

| Domain | Count | Models |
| :--- | :---: | :--- |
| **Restaurant & Config** | 4 | `Restaurant`, `RestaurantSettings`, `BusinessHours`, `ServiceAvailability` |
| **Staff, RBAC & Auth** | 10 | `StaffUser`, `StaffInvitation`, `Role`, `Permission`, `RoleAssignment`, `RolePermission`, `StaffSession`, `TrustedDevice`, `VerificationCode`, `LoginSecurityEvent` |
| **Customers & Guest Tokens** | 4 | `CustomerContact`, `GuestAccessToken`, `CustomerOrderReference`, `CustomerDevice` |
| **Menu, Modifiers & Pricing** | 7 | `MenuCategory`, `MenuItem`, `MenuItemImage`, `MenuModifierGroup`, `MenuModifierOption`, `MenuItemModifierGroup`, `PriceHistory` |
| **Floor Plans, Tables & QR** | 6 | `FloorPlan`, `RestaurantTable`, `TableQR`, `TableSession`, `WaiterAssignment`, `QRScanEvent` |
| **Orders** | 5 | `GuestOrder`, `OrderLine`, `OrderLineModifier`, `OrderStatusHistory`, `OrderAssignment` |
| **Payments, Receipts & Tips** | 9 | `PaymentTransaction`, `PaymentWebhookEvent`, `PaymentStatusHistory`, `OrderCheckout`, `BillAdjustment`, `Receipt`, `RefundRecord`, `CashCollection`, `Tip` |
| **Reservations** | 2 | `Reservation`, `ReservationStatusHistory` |
| **Kitchen (KDS)** | 3 | `KitchenTicket`, `KitchenTicketLine`, `KitchenStatusHistory` |
| **Delivery** | 2 | `Delivery`, `DeliveryStatusHistory` |
| **Inventory, Recipes & Expenses** | 7 | `IngredientCategory`, `Ingredient`, `Recipe`, `RecipeIngredient`, `StockMovement`, `ExpenseCategory`, `Expense` |
| **Audit Logging** | 1 | `StaffAuditLog` |
| **Notifications, Push, Email & Outbox** | 14 | `StaffNotification`, `NotificationRead`, `CustomerNotification`, `NotificationRule`, `NotificationPreference`, `PushSubscription`, `StaffPushSubscription`, `GuestPushSubscription`, `NotificationDelivery`, `NotificationSchedule`, `EmailOutbox`, `EmailDeliveryAttempt`, `EmailEvent`, `EventOutbox` |
| **Settings & History** | 3 | `SystemSetting`, `RestaurantSetting`, `SettingChangeHistory` |
| **Media Library** | 2 | `MediaAsset`, `MediaAssignment` |
| **Operations, HR & Catering** | 7 | `WaiterRequest`, `DiscountCoupon`, `ApprovalRequest`, `ShiftRoster`, `StaffAttendance`, `LeaveRequest`, `CateringRequest` |

See the sanitized Prisma excerpt in [../../examples/database/schema.example.prisma](../../examples/database/schema.example.prisma).
