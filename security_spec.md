# Ustoz AI Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Unique Immutable 12-Digit Public ID**: Every `/users/{uid}` document must reference an existing `/publicIds/{publicId}` document whose `uid == request.auth.uid`. `publicId` must match `^[1-9][0-9]{11}$` and cannot be changed once created.
2. **No Self-Granted Admin or Arbitrary Pro**: On `/users/{uid}` creation, `role` must be `'user'`, and `plan` may only be `'pro'` if `registrationNumber <= 500` matching `/counters/registration.count` via `getAfter()` and `planSource` is `'promo_top100'` or `'promo_top500'`. Regular users can never update `role`, `plan`, `planSource`, `registrationNumber`, `planStartedAt`, or `planExpiresAt`.
3. **Strict Owner Isolation**: `/books/{bookId}`, `/lessons/{lessonId}`, `/notes/{noteId}`, and `/contactRequests/{requestId}` must enforce `ownerId == request.auth.uid` on create, read, list (`resource.data.ownerId == request.auth.uid`), update, and delete (with `isAdmin()` override where appropriate for admin support).
4. **Immutable Ownership & Timestamps**: `ownerId`, `createdAt`, and `bookId` cannot be mutated after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Bounded Payloads**: Every string and array field enforces strict `.size()` bounds to prevent resource exhaustion.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1` or `/books/b1`.
2. **Self-promotion to Admin** on `/users/u1` create (`role: 'admin'`).
3. **Self-granting Pro** on `/users/u1` create after slot 500 (`plan: 'pro'`, `registrationNumber: 501`).
4. **Updating own plan to Pro** on `/users/u1` update (`plan: 'pro'`, `planSource: 'admin_grant'`).
5. **Mutating immutable 12-digit publicId** on `/users/u1` update.
6. **Shadow/Ghost field injection** on `/books/b1` create (`isOfficialVerified: true`).
7. **ID Poisoning** on `/books/{1.5KB string}` create (`!isValidId(bookId)`).
8. **Cross-user book read/list** (`list /books` without `where('ownerId', '==', uid)` or `get /books/otherUsersBook`).
9. **Spoofing another ownerId** on `/lessons/l1` create (`ownerId: 'victim_uid'`).
10. **Non-admin editing `/settings/platform`** (`proMonthlyPriceUsd: 0`).
11. **Non-admin reading `/subscriptionLogs`** or **forging `/subscriptionLogs`**.
12. **Client-forged timestamp** (`createdAt` != `request.time` on create).
