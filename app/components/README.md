# Components Directory

This directory contains reusable UI components organized by feature.

## Subdirectories

### `auth/`
- **`AuthForm.tsx`**
  - **Purpose**: Login and Signup form.
  - **Contribution**: Handles user input for email/password and OAuth login.
  - **Dependencies**: `useAuthFormHook`.

### `dashboard/`
- **`RoomCell.tsx`**
  - **Purpose**: Displays a room card in the dashboard grid.
  - **Contribution**: Shows room metadata, handles drag-and-drop uploads, and provides context menu actions (rename, delete).
  - **Dependencies**: `useRoomCellHook`.
- **`CreateRoomButton.tsx`**
  - **Purpose**: Button to create a new room.
  - **Contribution**: Triggers room creation via `supabaseService`.
- **`CellInfoModal.tsx`**
  - **Purpose**: Displays detailed statistics for a room (size, file types).

### `room/`
- **`FileExplorer.tsx`**
  - **Purpose**: Tree view navigation of files and folders.
  - **Dependencies**: `useFileExplorerHook`.
- **`FilePreview.tsx`**
  - **Purpose**: Displays and edits selected files. Supports code editing (Monaco) and media preview.
  - **Dependencies**: `useFilePreviewHook`.
- **`RoomContent.tsx`**
  - **Purpose**: Layout container for Explorer and Preview.
- **`RoomHeader.tsx`**
  - **Purpose**: Top navigation bar for a room, displaying title and user status.
- **`RoomToolbar.tsx`**
  - **Purpose**: Toolbar for actions like upload, new folder, and zoom controls.
- **`ShareModal.tsx`**
  - **Purpose**: UI for managing access and invitations.
  - **Dependencies**: `useShareModalHook`.
- **`AccessCodesModal.tsx`**
  - **Purpose**: Manages generated access codes for a room.
- **`AccessRequestModal.tsx`**
  - **Purpose**: Prompt for users entering a protected room to input an access code.
- **`HiddenPatternsModal.tsx`**
  - **Purpose**: UI to manage glob patterns for hiding files.
- **`RoomInfoModal.tsx`**
  - **Purpose**: Displays static metadata about the room.

