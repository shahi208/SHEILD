# SHEILD Security Specification

## 1. Data Invariants
*   **User Profiles (`/users/{userId}`)**: 
    1. A profile can only be created or modified by the user whose authenticated UID exactly matches `{userId}`.
    2. Users cannot modify their `role` (must remain "member") or alter their `createdAt` timestamp post-creation.
    3. User email must match their actual authenticated Gmail address.
    4. Optional fields `homeAddress` (max 200 chars), `locationName` (max 100 chars), and `bio` (max 500 chars) are validated under update parameters.
*   **Community Poise Alerts (`/alerts/{alertId}`)**:
    1. Only signed-in, email-verified members can trigger community alerts.
    2. The `authorId` property must exactly match the authenticated user UID to prevent profile spoofing.
    3. The `createdAt` must exactly match the server transaction timestamp to preserve historical integrity.
    4. Text fields are strictly validated (location size <= 128 characters, note size <= 500 characters) to defend against Wallet Exhaustion attacks.
*   **Safe Walk Journeys (`/safewalks/{walkId}`)**:
    1. Only signed-in, email-verified members can create a safe walk journey.
    2. The `userId` must exactly match the authenticated user's UID to prevent spoofing.
    3. Creation parameters (`originLat`, `originLng`, `destLat`, `destLng`, `startAddress`, `endAddress`, `createdAt`) are completely immutable to preserve route integrity.
    4. Continuous GPS updates (`currentLat`, `currentLng`, `status`, `updatedAt`) can only be cast by the owner who created the walk, verified against the server transaction timestamp.
    5. The document key `{walkId}` must be a secure valid alphanumeric string of safe length (<= 128 chars).

---

## 2. The "Dirty Dozen" Payloads (Zero-Trust Baseline)
Our security rules strictly block other interactions with `PERMISSION_DENIED`:

1.  **Impersonation Create**: Creating a user profile or walk for a different UID.
2.  **Impersonation Update**: Modifying another user's existing profile.
3.  **Privilege Escalation**: Attempting to alter `role: 'member'` to `role: 'admin'`.
4.  **Improper Email Binding**: Creating a profile where the email is different from the Google Auth email.
5.  **Malicious ID Poisoning**: Registering an alert or safe walk carrying a large non-alphanumeric document ID.
6.  **Alert Identity Spoofing**: Posting an alert where `authorId` is set to someone else's UID.
7.  **Unverified Alert Trigger**: Posting an alert or safe walk with an unverified or null email state (`email_verified == false`).
8.  **Temporal Spoofing**: Supplying a client-side offline timestamp for `createdAt` instead of a true server timestamp.
9.  **Junk Field Injection**: Appending a ghost field (e.g. `isVerified: true`) to bypass strict collection schemas.
10. **Payload Flooding**: Uploading a safe walk document where the description or addresses exceed limits.
11. **Orphaned Update Injection**: Modifying immutable fields like `startAddress` or `userId` after a walk is initialized.
12. **Blind Collection Harvesting**: Unauthenticated users trying to crawl and scrape the `/safewalks` paths.

---

## 3. The Firebase Security Rules

Below is our production-ready zero-trust security rules design conforming to the **Eight Pillars** guidelines.
