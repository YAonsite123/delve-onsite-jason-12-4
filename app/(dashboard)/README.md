# Dashboard Directory

This directory contains the main application views for authenticated users.

## Files

### `page.tsx`
- **Purpose**: Main dashboard view displaying a grid of user's rooms and shared rooms.
- **Contribution**: Allows users to create, delete, rename, and access rooms. Handles Google Drive imports.
- **Dependencies**: `useDashboardHook`, `RoomCell`, `CreateRoomButton`, `supabaseService`.
- **Functions**: Uses `useDashboardHook` to manage state and interactions.

### `rooms/[id]/page.tsx`
- **Purpose**: Individual room interface.
- **Contribution**: Provides a full file explorer and editor environment for a specific room.
- **Dependencies**: 
  - `supabaseService`: For fetching room content, metadata, and access control.
  - `RoomContent`, `RoomHeader`, `RoomToolbar`: UI layout components.
  - `ShareModal`, `AccessRequestModal`, `RoomInfoModal`: Interaction modals.
- **Functions**:
  - `load()`: Checks access permissions and fetches metadata.
  - `refresh()`: Reloads room content.
  - `handleUpload()`, `handleFolderUpload()`: Manages file ingestion.

