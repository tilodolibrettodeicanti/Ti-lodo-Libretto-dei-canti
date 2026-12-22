# Security Spec — Ti lodo! (Libretto dei canti)

## 1. Data Invariants
1. **Public Catalog, Privileged Writes**: `/songs`, `/settings/app`, and `/liveSetlist/current` are publicly readable (parishioners can browse without login), but strictly writable only by verified admins (and authorized editors for `/liveSetlist/current`).
2. **Verified Admin Identity**: Only `tilodo.librettodeicanti@gmail.com` with `email_verified == true` or a trusted document in `/admins/{uid}` grants admin privileges.
3. **Zero Self-Assigned Editor Privilege**: `/editorAccess/{uid}` creation requires an existing, active `/editorCodes/{codeId}` document created by the admin, and `/editorCodes` cannot be listed by non-admins.
4. **PII Isolation**: Raw `email` and `phone` live exclusively under `/users/{uid}/private/info` and are accessible only by `uid == request.auth.uid` or admin.
5. **Owner-Only Favorites**: `/users/{uid}/favorites/{songId}` can only be read, created, or deleted by the owning verified user or admin.
6. **Server-Authoritative Timestamps & Bounds**: Every `createdAt`, `updatedAt`, `grantedAt`, and `savedAt` must equal `request.time`. All strings and arrays have strict max sizes.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated user attempts to create `/songs/evil`. -> **DENIED**
2. Normal user attempts to update `/settings/app` with `primaryColor: "#000000"`. -> **DENIED**
3. Spoofed token `{ email: "tilodo.librettodeicanti@gmail.com", email_verified: false }` writes to `/songs/spoof`. -> **DENIED**
4. Non-admin runs `list` on `/editorCodes` to scrape authorization codes. -> **DENIED**
5. Normal user creates `/editorAccess/{uid}` with `codeId: "FAKE-CODE"` (does not exist). -> **DENIED**
6. Normal user creates `/editorAccess/{uid}` with `codeId: "REVOKED"` (`active: false`). -> **DENIED**
7. Normal user tries to update `/liveSetlist/current` without `/editorAccess/{uid}`. -> **DENIED**
8. Editor adds a shadow field `isAdmin: true` in `/liveSetlist/current`. -> **DENIED**
9. Normal user tries to read `/users/otherUid/private/info`. -> **DENIED**
10. Normal user creates `/users/self/favorites/s1` with `songId` spoofed or 10KB title string. -> **DENIED**
11. Admin/editor sets `updatedAt` to a forged client timestamp (`2020-01-01`). -> **DENIED**
12. Normal user attempts to create `/admins/{self}` to escalate privileges. -> **DENIED**
