# Security Specification for Firestore Rules

## 1. Data Invariants
1. **User Profiles (`/users/{userId}`)**:
   - Each user profile document ID must strictly match the authenticated user's UID (`request.auth.uid == userId`).
   - Read access is strictly restricted to the profile owner (`request.auth.uid == userId`).
   - Create & update operations must validate that `userId == request.auth.uid`.

2. **Bookings (`/bookings/{bookingId}`)**:
   - Bookings are created by authenticated users.
   - `userId` field must match `request.auth.uid`.
   - Read and List queries are restricted to the owner of the booking (`resource.data.userId == request.auth.uid`).
   - Updates (such as cancelling or updating notes) are restricted to the owner.
   - Deletions are restricted to the booking owner.

---

## 2. The Dirty Dozen Payloads (Rejection Invariants)
1. **Unauthenticated Read**: Attempting to read `/users/user123` or `/bookings/b1` without authentication -> `PERMISSION_DENIED`.
2. **Impersonated Profile Write**: User `uid_A` attempting to write `/users/uid_B` -> `PERMISSION_DENIED`.
3. **Ghost Field in Profile**: Injecting unvalidated administrative fields during profile creation -> `PERMISSION_DENIED`.
4. **Unauthenticated Booking Create**: Booking an appointment without signing in -> `PERMISSION_DENIED`.
5. **Cross-User Booking Read**: User `uid_A` attempting to read `/bookings/uid_B_booking` -> `PERMISSION_DENIED`.
6. **Cross-User Booking List**: User `uid_A` listing all bookings without filtering by `userId == uid_A` -> `PERMISSION_DENIED`.
7. **Identity Spoofing in Booking**: User `uid_A` creating a booking with `userId: "uid_B"` -> `PERMISSION_DENIED`.
8. **Invalid Status Transition**: Setting a status other than `confirmed`, `pending`, or `cancelled` -> `PERMISSION_DENIED`.
9. **Oversized String Payload Attack**: Injecting 50KB string into service or notes -> `PERMISSION_DENIED`.
10. **Corrupted Date Format**: Injecting invalid date string not matching `YYYY-MM-DD` -> `PERMISSION_DENIED`.
11. **Cross-User Booking Delete**: User `uid_A` deleting booking owned by `uid_B` -> `PERMISSION_DENIED`.
12. **Owner ID Tampering on Update**: Mutating `userId` field during booking update -> `PERMISSION_DENIED`.
