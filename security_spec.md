# Security Specification – Shree Vinayak Tour and Travels

## 1. Data Invariants
1. **Admin Authority**: Only verified Google accounts matching the primary owner email (`mayurtailor994@gmail.com`) or an active entry in `/admins/{uid}` with `email_verified == true` may mutate catalog data (`packages`, `destinations`, `upcomingTours`, `blogs`, `offers`, `faqs`, `gallery`, `websiteSettings`, `emailTemplates`), approve reviews, view PII collections (`bookings`, `enquiries`, `customers`, `newsletter`, `auditLogs`), or mark payments as verified.
2. **PII Isolation**: Collections containing customer emails, phone numbers, or booking details (`bookings`, `enquiries`, `customers`, `newsletter`) are strictly blocked from public read/list queries. Authenticated customers may only read bookings/enquiries whose `customerUid` matches their verified `request.auth.uid`; admins may read/manage all.
3. **Public Moderation Gate**: Public visitors may only list/read `packages` with `status == 'Published'`, `destinations`/`blogs`/`faqs`/`gallery` with `published == true`, `offers` with `active == true`, and `reviews` with `approved == true`.
4. **Booking Integrity**: Customer-submitted bookings must start with `paymentVerified == false` and `status` in `['New Booking', 'Advance Pending']`. Customers cannot self-mark bookings as `'Confirmed'` or `'Advance Paid'` or set `paymentVerified: true`.
5. **Review Moderation Integrity**: Newly submitted reviews must enter with `approved == false` and `featured == false` and `rating` between `1` and `5`.
6. **Path & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_-]+$` (`<= 128` chars), every string enforces explicit `.size()` bounds, and every create/update enforces `keys().hasAll(...)` + `keys().hasOnly(...)` to block shadow fields.
7. **Temporal Integrity**: Creation and update timestamps on user-submitted documents use `request.time`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Admin Escalation**: Writing `/admins/{uid}` as a non-admin with `{ role: 'Super Admin', active: true }`.
2. **Self-Approved Review**: Creating `/reviews/rev1` with `{ approved: true, featured: true, rating: 5 }`.
3. **Self-Verified Payment Booking**: Creating `/bookings/bk1` with `{ paymentVerified: true, status: 'Confirmed' }`.
4. **PII Scraping**: Listing `/bookings` or `/enquiries` or `/customers` as an unauthenticated or non-admin user without matching `customerUid`.
5. **Unpublished Draft Leak**: Reading a `packages` document with `status: 'Draft'` as a public user.
6. **Shadow Ghost Field Injection**: Creating `/enquiries/enq1` with extra unexpected key `{ isAdminOverride: true }`.
7. **Email Spoofing**: Attempting admin access with `email_verified: false`.
8. **ID Poisoning**: Writing a document with ID exceeding 128 chars or containing invalid symbols (`../admin`).
9. **Payload Exhaustion**: Submitting a 50KB description string on `/reviews` or `/enquiries`.
10. **Booking Status Shortcutting**: Updating `/bookings/bk1` from `'New Booking'` to `'Confirmed'` as a non-admin.
11. **Terminal State Tampering**: Mutating an immutable `createdAt` or `referenceNumber` field.
12. **Customer Rating Manipulation**: Submitting a review with `rating: 99` or `rating: 0`.
