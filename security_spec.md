# Security Specification: Arunoday Digital Platform

## Data Invariants
1. A User profile must be linked to an authenticated Firebase Auth UID.
2. Only verified students or coordinators can register for events or scan QR passes.
3. Only Administrators (including bootstrapped runtime admin `mdw090874@gmail.com`) can create, edit, or delete Events, Magazines, Notices, and Team Members.
4. Attendance marking requires Coordinator or Admin privileges.

## Dirty Dozen Payloads
1. Anonymous write to `events` collection.
2. Modifying `role` field in own user document without admin rights.
3. Registering for an event with another student's UID.
4. Scanning a pass without coordinator/admin rights.
5. Deleting an audit log record.
6. Injecting a 1MB string into an event title.
7. Uploading executable scripts disguised as Rashmi Patrika magazine PDFs.
8. Accessing private student contact details without admin/owner permission.
9. Modifying immortal fields (`createdAt`, `userId`) during an update.
10. Creating duplicate event passes for the same event.
11. Spoofing admin email without email verification token.
12. Scraping entire user database via unconstrained queries.
