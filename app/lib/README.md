# Lib Directory

This directory contains core utilities, hooks, and service layers for the application.

## Subdirectories

### `hooks/`
Contains custom React hooks for logic abstraction.
- **`useAuthFormHook.tsx`**: Manages state and handlers for authentication forms.
- **`useDashboardHook.tsx`**: Handles dashboard data fetching (rooms, favorites) and interactions.
- **`useRoomCellHook.tsx`**: Manages room card interactions (rename, delete, drag-and-drop).
- **`useFileExplorerHook.tsx`**: Logic for file tree navigation and drag events.
- **`useFilePreviewHook.tsx`**: Logic for file editing, saving, and previewing.
- **`useShareModalHook.tsx`**: Manages room sharing and access control logic.

### `presets/`
- **`email-template.tsx`**: React component template for Resend email invitations.

### `store/`
- **`roomStore.ts`**: Zustand store for managing global room state (e.g., save status).

### `supabase/`
Contains Supabase client configuration and service layer.
- **`client.ts`**: Browser-side Supabase client.
- **`server.ts`**: Server-side Supabase client helper.
- **`proxy.ts`**: Middleware helper for session management.
- **`supabase.service.ts`**: Centralized service class abstracting all Supabase database/storage interactions.
  - **Key Methods**: `fetchRoomContent`, `uploadFile`, `updateRoom`, `grantAccessByEmail`.

### `utils/`
- **`date.ts`**: Date formatting helpers.
- **`file-helper.tsx`**: Utilities for file extension mapping and icon rendering.
- **`generator.ts`**: Helpers for generating random codes/IDs.
- **`upload-helper.ts`**: Logic for handling recursive folder uploads.

