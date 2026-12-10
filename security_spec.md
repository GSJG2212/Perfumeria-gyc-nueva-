# GyC Perfumes Árabes — Security Specification

## 1. Data Invariants
1. **Owner-Only Admin & Inquiry Visibility**: No unauthenticated visitor or regular customer may ever `get`, `list`, `update`, or `delete` any document in `/inquiries/{inquiryId}`, nor list all `/orders/{orderId}`. Only the verified GyC owner (`gabrieljiron22@gmail.com` with `email_verified == true` and registered in `/admins/{uid}`) can read all orders, read/manage inquiries, or update order statuses.
2. **Scoped Customer Order Access**: Authenticated customers with verified email may read only their own orders (`existing().userId == request.auth.uid`), while regular customer profiles in `/users/{uid}` are strictly isolated to `request.auth.uid == uid` (plus owner read-only oversight) and contain zero admin/role fields.
3. **Database-Enforced Exclusive Admin Record**: Only the verified owner account (`gabrieljiron22@gmail.com` with `email_verified == true`) may create or refresh their own `/admins/{uid}` record with `role == "owner"` and `exclusiveAccess == true`. No other registered customer can write to `/admins/{uid}` or escalate privileges.
4. **Public Order Submission Integrity**: Storefront visitors (guest or signed-in) may `create` an order in `/orders/{orderId}` only with `status == "pendiente"`, optional `userId` equal to `""` or `request.auth.uid`, valid phone format (`^[+]?[0-9\\s\\-().]{8,30}$`), valid optional email format, valid server timestamps (`createdAt == request.time`, `updatedAt == request.time`), strictly bounded line items (`1 <= items.size() <= 10`), positive numeric totals, and exact schema keys.
5. **Immutable Order Core & Owner Config**: Once created, `orderCode`, `userId`, `items`, `subtotal`, `shippingCost`, `total`, and `createdAt` cannot be modified even during status transitions. `/adminSettings/store_config` contains only non-PII shipping thresholds and delivery notices writable exclusively by the verified owner.

## 2. Adversarial Payloads Covered
1. Unauthenticated `list` on `/orders` -> `PERMISSION_DENIED`
2. Regular registered customer attempting to `list` another user's `/orders/{orderId}` or `/users/{otherUid}` -> `PERMISSION_DENIED`
3. Unverified email spoof (`email: "gabrieljiron22@gmail.com"`, `email_verified: false`) `list` on `/orders` -> `PERMISSION_DENIED`
4. Order creation with forged `userId` belonging to another user -> `PERMISSION_DENIED`
5. Order creation with forged status (`status: "entregado"`) or shadow field (`isPaid: true` / `role: "admin"`) -> `PERMISSION_DENIED`
6. Order creation with forged client timestamp (`createdAt` != `request.time`) -> `PERMISSION_DENIED`
7. Order creation with invalid phone format (`customerPhone: "abc123"`) -> `PERMISSION_DENIED`
8. Order creation with empty or oversized `items` array (`items: []` or `items.size() > 10`) -> `PERMISSION_DENIED`
9. Order creation with negative or zero `total` (`total: -50`) -> `PERMISSION_DENIED`
10. Order update by non-owner attempting to change `status` -> `PERMISSION_DENIED`
11. Regular registered customer attempting to write `/admins/{uid}` or inject `role`/`exclusiveAccess` into `/users/{uid}` -> `PERMISSION_DENIED`
12. Non-owner attempt to modify `/adminSettings/store_config` -> `PERMISSION_DENIED`
