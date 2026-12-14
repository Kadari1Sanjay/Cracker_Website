# Security Specification: Diwali Crackers Store

## 1. Data Invariants

1. **User Profile Invariant**: A user document `/users/{userId}` can only be read or written by the authenticated owner (`request.auth.uid == userId`) or an admin. Users cannot modify their own administrative status or assign themselves admin privileges.
2. **Admin Role Invariant**: Administrative authority is determined strictly by document presence in `/admins/$(request.auth.uid)`. Client tokens or self-asserted claims are never trusted.
3. **Product Catalog Invariant**: Active products are publicly readable so that customers can browse, search, and view crackers. Product mutations (create, update, delete, price changes, inventory adjustments) are restricted to verified admins.
4. **Order Integrity Invariant**: Customers can create their own order with `customerId == request.auth.uid` (or guest order with matching authenticated session/valid schema). Once created, only admins can alter `orderStatus`, `paymentStatus`, and price calculations. Normal customers can only query/read their own orders (`resource.data.customerId == request.auth.uid`).
5. **No Blanket Reads**: Collection listing on orders enforces `resource.data.customerId == request.auth.uid` or admin privilege. No user can list other customers' personal details or addresses.
6. **Store Settings Invariant**: Settings are publicly readable so all visitors can see store name, contact numbers, minimum orders, and announcements. Modifications are strictly restricted to administrators.

## 2. The "Dirty Dozen" Threat Vectors & Payloads

1. **Spoofed Admin Privilege Creation**: An unauthenticated or standard customer tries to write to `/admins/{anyUid}`. -> REJECTED.
2. **Customer Price Manipulation**: A customer attempts to update `/products/{productId}` to alter `price: 1`. -> REJECTED.
3. **Orphaned Order Creation**: A malicious user submits an order under someone else's UID (`customerId: "victim_123"` while authenticated as `"attacker_456"`). -> REJECTED.
4. **Cross-Customer Order Snooping**: Customer A attempts to read `/orders/{orderB}` belonging to Customer B. -> REJECTED.
5. **Customer Order Status Self-Fulfillment**: A customer tries to update their own order from `Pending` to `Delivered`. -> REJECTED.
6. **Shadow Update on User Profile**: A user payload injects an unauthorized `role: "admin"` into `/users/{uid}`. -> REJECTED / Ignored.
7. **Negative or Malicious Inventory Write**: A non-admin writes to product stock directly. -> REJECTED.
8. **Settings Tampering**: An unauthenticated user attempts to update `/settings/store` to redirect WhatsApp number or bank details. -> REJECTED.
9. **Blanket Order Extraction**: A non-admin attempts a general `getDocs(collection(db, 'orders'))` without filtering by their own UID. -> REJECTED.
10. **ID Poisoning Attack**: An attacker passes an oversized or malicious ID containing path traversal characters into `/products`. -> REJECTED.
11. **PII Exfiltration**: An unauthenticated user attempts to read `/users` or customer address records. -> REJECTED.
12. **Denial-of-Wallet Payload**: An attacker tries to write massive megabyte payloads into the product or order collections. -> REJECTED.
