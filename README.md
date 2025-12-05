# 12/3 - Delve On-site

A secure file-sharing platform for creating and managing data rooms with granular access control.

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black.svg)](https://nextjs.org/)

## Overview

This application provides a modern solution for secure file sharing through data rooms, which allows you to:

- Create and manage private data rooms for organizing files
- Share rooms via access codes or direct email invitations
- Control file access with owner and viewer permissions
- Preview files in-browser with zoom controls and code editing
- Organize files using hierarchical folder structures
- Track previously accessed rooms across sessions
- Manage file visibility with glob patterns
- Import folder structures recursively (experimental)

Built with enterprise-level security in mind, this platform uses Supabase authentication and storage with cookie-based access tracking for seamless permission management.

## Features

### Room Management

Create unlimited private rooms, each serving as an isolated workspace for file storage and sharing. Owners maintain full control over room metadata, including renaming and deletion. Rooms can be marked as favorites for quick access.

### Access Control

Grant access through two methods: generate shareable access codes for quick distribution, or invite specific users by email for managed permissions. The system tracks access through both database records (`room_access`) and secure cookies for guest users. Owners can also revoke access codes and remove users.

### File Operations

Upload files directly to rooms with automatic metadata extraction. Files are stored securely in Supabase Storage with public URL generation for controlled access. The platform supports hierarchical folder structures and recursive folder uploads.

### User Experience

Authenticated users can view all owned rooms and previously accessed shared rooms from a unified dashboard. Room viewers get an in-browser preview system with zoom controls for supported file types and a Monaco editor for code files. Drag-and-drop file upload is supported in both the dashboard (to specific rooms) and within room content.

### Advanced Features

- **Hidden Patterns**: Room owners can define glob patterns (e.g., `*.env`) to hide specific files from viewers.
- **Email Invitations**: Integrated with Resend to send email invites to users.
- **Google Drive Import**: Import folders directly from Google Drive (requires Google OAuth).
- **File Editing**: Edit code and text files directly in the browser and save changes back to storage.

## Usage

### Authentication

Sign in using email and password or Google OAuth:

```typescript
// Available auth methods:
- Email/password signup with confirmation
- Email/password signin
- Google OAuth integration
```

### Creating a Room

From the dashboard, click the create button to generate a new room. Rooms are created with default "Untitled" names and can be renamed inline by owners.

### Sharing Access

Room owners can share access through the share modal:

```typescript
// Generate an access code
const code = await supabaseService.generateCode(roomId);

// Grant access by email (sends invite via Resend)
await supabaseService.grantAccessByEmail(roomId, "user@example.com");
```

### File Upload

Upload files directly from the room interface or via drag-and-drop:

```typescript
await supabaseService.uploadFile(roomId, folderId, file);
```

### Accessing Shared Rooms

Enter a room URL and provide an access code when prompted. Valid codes are stored as cookies for seamless re-access within the expiration window.

## Installation

Clone the repository and install dependencies:

```bash
bun i
```

Configure environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
RESEND_API_KEY=your_resend_key
```

Run the development server:

```bash
bun dev
```

## Architecture

### Tech Stack

- Next.js 16.1 with App Router for server-side rendering and routing
- React 19 for component architecture
- Supabase for authentication, database, and storage
- TypeScript for type safety
- Tailwind CSS for styling
- Radix UI and React Icons for UI components
- Zustand for global state management
- Monaco Editor for code editing
- Resend for transactional emails

### Database Schema

The application uses primary tables including:

- `rooms`: Stores room metadata, ownership, and visibility settings
- `files`: Tracks file metadata with references to storage URLs
- `folders`: Manages hierarchical folder structures within rooms
- `codes`: Manages generated access codes for room sharing
- `room_access`: Tracks explicit user permissions for rooms
- `room_metadata`: Stores extended configuration like hidden file patterns
- `favorites`: Tracks user-favorited rooms

### Authentication Flow

The app uses Supabase Auth with SSR support. `proxy.ts` (middleware helper) checks authentication state on each request and redirects unauthenticated users to the signin page. OAuth callbacks are handled through the `/auth/callback` route.

### Access Control Strategy

Access verification follows a priority chain: owner status is checked first, then explicit database permissions, and finally cookie-based access codes. This hybrid approach balances security with user convenience.

## Development

### Project Structure

```
app/
  (auth)/          # Authentication routes
  (dashboard)/     # Dashboard and room pages
  api/             # API routes (invite, rooms)
  components/      # Reusable UI components (dashboard, room, auth)
  lib/             # Core libraries
    hooks/         # Custom React hooks
    presets/       # UI presets (email templates)
    store/         # Zustand stores
    supabase/      # Supabase client & service layer
    utils/         # Utility functions
  proxy.ts         # Middleware logic
```

### Service Layer

All Supabase interactions are abstracted through `supabase.service.ts` (in `app/lib/supabase/`), providing a clean interface for all backend operations.

### State Management

Room state is managed locally with React hooks for specific views (`useRoomCellHook`, `useFileExplorerHook`, etc.) and globally via Zustand (`roomStore`) for cross-component concerns like save status.

## Contributions

Contributions are welcome. Please follow these conventions when contributing:

- Use kebab-case for file names
- Maintain TypeScript strict mode compliance
- Follow the existing component structure patterns
- Keep service methods focused and single-purpose
- Write descriptive commit messages

## Disclaimer

This application uses Supabase as its backend infrastructure. Ensure proper RLS policies are configured in your Supabase project before deploying to production.
