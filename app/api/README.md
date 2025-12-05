# API Directory

This directory contains Next.js Route Handlers for server-side logic.

## Subdirectories

### `invite/`
- **`route.tsx`**
  - **Purpose**: Handles user invitations to rooms.
  - **Contribution**: Sends email invitations via Resend and manages access rights in Supabase.
  - **Functions**:
    - `POST(request)`: Checks if the target email exists in `users`. If yes, inserts into `room_access`. If no, inserts into `invitations`. Sends email via `resend.emails.send`.

### `rooms/`
- **`route.ts`**
  - **Purpose**: Handles room creation.
  - **Contribution**: Creates a new room record for the authenticated user.
  - **Functions**:
    - `POST()`: Authenticates user and inserts a new row into `rooms` table.

### `email/`
- `send/`: Currently empty directory.

### `supabase/`
Contains server-side Supabase helper logic and organization.

