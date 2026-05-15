# Security Specification: Chat App

## Data Invariants
- A user can only edit their own profile (displayName, status, colors).
- A message must have a valid `senderId` matching the current user.
- A message must belong to a valid `roomId`.
- `createdAt` must be set to `request.time` (server timestamp).
- Private messages are only readable/writable by the two participants.
- Wall posts can be liked by any authenticated user, but only edited/deleted by the author.
- Admin role can delete any message or wall post.

## The "Dirty Dozen" Payloads (Deny List)
1. User attempts to change another user's `displayName`.
2. User attempts to elevate their own `role` to `admin`.
3. User attempts to post a message with `senderId` of someone else.
4. User attempts to post a message with a future `createdAt`.
5. User attempts to read a private message subcollection they are not part of.
6. User attempts to delete a message in a room they don't have access to.
7. User attempts to create a room (only admins).
8. User attempts to inject a 2MB string into `status`.
9. User attempts to update `createdAt` of a message.
10. User attempts to like a wall post by directly incrementing the count without a transaction (if we use transaction/rule sync).
11. User attempts to set `isOnline` for another user.
12. User attempts to read all users' PII (if any).

## The Test Runner
I will create `firestore.rules.test.ts` later once I have the rules logic.
