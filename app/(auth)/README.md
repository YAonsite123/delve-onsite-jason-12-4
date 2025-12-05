# Auth Directory

This directory contains routes and pages related to user authentication.

## Subdirectories

### `signin/`
Contains the sign-in page for the application.

- **`page.tsx`**
  - **Purpose**: Renders the authentication interface.
  - **Contribution**: Entry point for users to log in or sign up.
  - **Dependencies**: `AuthForm` component.

### `callback/`
Contains the OAuth callback route handler.

- **`route.ts`**
  - **Purpose**: Handles the callback from OAuth providers (e.g., Google).
  - **Contribution**: Exchanges the authorization code for a user session and redirects to the intended page.
  - **Functions**:
    - `GET(request)`: Parses the code and next URL, calls `supabase.auth.exchangeCodeForSession(code)`.

