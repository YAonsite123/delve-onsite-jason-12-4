import { useEffect, useRef, useState } from "react"
import supabaseService from "@/app/lib/services/supabase.service"
import { uploadEntries } from "@/app/lib/utils/upload-helper"
import supabase_client from "@/app/lib/supabase/client"

export interface Room {
  id: string
  title: string
  description?: string
  updated_at: string
  owner_id: string
  files: { extension: string; size_bytes?: number }[]
}

interface DashboardState {
  rooms: Room[]
  sharedRooms: Room[]
  favoriteIds: Set<string>
  user: any | null
  googleAuth: boolean
}

export const useDashboardHook = () => {
  const [state, setState] = useState<DashboardState>({
    rooms: [],
    sharedRooms: [],
    favoriteIds: new Set(),
    user: null,
    googleAuth: false,
  })

  const folderInputRef = useRef<HTMLInputElement>(null)

  const updateState = (updates: Partial<DashboardState>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const fetchRooms = async () => {
    // 0. Fetch Favorites
    const favResp = await supabaseService.fetchFavoriteRoomIds()
    let favs = new Set<string>()
    if (favResp.success && favResp.data) {
      favs = new Set(favResp.data)
      updateState({ favoriteIds: favs })
    }

    // 1. Owned Rooms
    const response = await supabaseService.fetchRoomsOwnedByUser()
    let ownedRooms: Room[] = []
    if (response.success && response.data) {
      ownedRooms = response.data
      // Sort favorites first
      ownedRooms.sort((a, b) => {
        const aFav = favs.has(a.id) ? 1 : 0
        const bFav = favs.has(b.id) ? 1 : 0
        if (aFav !== bFav) return bFav - aFav
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        )
      })
      updateState({ rooms: ownedRooms })
    }

    // 2. Shared Rooms (DB)
    const sharedResponse = await supabaseService.fetchRoomsSharedWithUser()
    let dbSharedRooms: Room[] = []
    if (sharedResponse.success && sharedResponse.data) {
      dbSharedRooms = sharedResponse.data
    }

    // 3. Cookie Rooms
    const cookieRoomIds: string[] = []
    if (typeof document !== "undefined") {
      const cookies = document.cookie.split("; ")
      cookies.forEach((row) => {
        const trimmed = row.trim()
        if (trimmed.startsWith("room_access_")) {
          const parts = trimmed.split("=")
          const key = parts[0]
          const id = key.replace("room_access_", "")
          if (id.length === 36) cookieRoomIds.push(id)
        }
      })
    }

    let cookieRooms: Room[] = []
    if (cookieRoomIds.length > 0) {
      const cookieResp = await supabaseService.fetchRoomsByIds(cookieRoomIds)
      if (cookieResp.success && cookieResp.data) {
        cookieRooms = cookieResp.data
      }
    }

    // 4. Merge and Dedup
    const allShared = [...dbSharedRooms, ...cookieRooms]
    const uniqueShared = Array.from(
      new Map(allShared.map((r) => [r.id, r])).values()
    )

    const ownedIds = new Set(ownedRooms.map((r) => r.id))
    const finalShared = uniqueShared.filter((r) => !ownedIds.has(r.id))

    // Sort shared: favorites first
    finalShared.sort((a, b) => {
      const aFav = favs.has(a.id) ? 1 : 0
      const bFav = favs.has(b.id) ? 1 : 0
      if (aFav !== bFav) return bFav - aFav
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })

    updateState({ sharedRooms: finalShared })
  }

  const fetchUser = async () => {
    const user = await supabaseService.getCurrentUser()
    if (user) {
      updateState({
        user,
        googleAuth: user.app_metadata?.provider === "google",
      })
    }
  }

  // Load Google API script
  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://apis.google.com/js/api.js"
    script.async = true
    script.defer = true
    document.body.appendChild(script)
    return () => {
      document.body.removeChild(script)
    }
  }, [])

  useEffect(() => {
    fetchRooms()
    fetchUser()
  }, [])

  const handleDeleteRoom = async (id: string) => {
    const response = await supabaseService.deleteRoom(id)
    if (response.success) {
      updateState({
        rooms: state.rooms.filter((r) => r.id !== id),
      })
    } else {
      alert("Failed to delete room")
    }
  }

  const handleRenameRoom = async (id: string, newName: string) => {
    const response = await supabaseService.updateRoom(id, { title: newName })
    if (response.success) {
      updateState({
        rooms: state.rooms.map((r) =>
          r.id === id ? { ...r, title: newName } : r
        ),
      })
    } else {
      alert("Failed to rename room")
    }
  }

  const handleUpdateDescription = async (id: string, description: string) => {
    const response = await supabaseService.updateRoom(id, { description })
    if (response.success) {
      updateState({
        rooms: state.rooms.map((r) =>
          r.id === id ? { ...r, description } : r
        ),
      })
    } else {
      alert("Failed to update description")
    }
  }

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    const newFavs = new Set(state.favoriteIds)
    if (isFavorite) {
      newFavs.delete(id)
    } else {
      newFavs.add(id)
    }
    updateState({ favoriteIds: newFavs })

    const response = await supabaseService.toggleFavorite(id, isFavorite)

    if (!response.success) {
      // Revert
      const revertedFavs = new Set(newFavs)
      if (isFavorite) revertedFavs.add(id)
      else revertedFavs.delete(id)
      
      updateState({ favoriteIds: revertedFavs })
      alert("Failed to update favorite")
    } else {
      fetchRooms()
    }
  }

  const handleImportClick = () => folderInputRef.current?.click()

  const handleImportRoom = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const firstPath = files[0].webkitRelativePath
    const folderName = firstPath.split("/")[0] || "Imported Room"

    const createResp = await supabaseService.createNewRoom()
    if (!createResp.success || !createResp.data) {
      alert("Failed to create room")
      return
    }
    const newRoomId = createResp.data.id

    await supabaseService.updateRoom(newRoomId, { title: folderName })

    const entries = Array.from(files).map((f) => ({
      path: f.webkitRelativePath || f.name,
      file: f,
    }))

    await uploadEntries(entries, newRoomId, null)
    fetchRooms()
    if (folderInputRef.current) folderInputRef.current.value = ""
  }

  const handleGoogleDriveImport = async () => {
    if (!state.googleAuth) {
      const { error } = await supabase_client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          scopes: "https://www.googleapis.com/auth/drive.readonly",
        },
      })
      if (error) alert(error.message)
      return
    }

    const {
      data: { session },
    } = await supabase_client.auth.getSession()
    const token = session?.provider_token

    if (!token) {
      const { error } = await supabase_client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          scopes: "https://www.googleapis.com/auth/drive.readonly",
        },
      })
      if (error) alert(error.message)
      return
    }

    if (!(window as any).gapi) {
      alert("Google API not loaded yet. Please try again.")
      return
    }

    ;(window as any).gapi.load("picker", {
      callback: () => {
        const google = (window as any).google
        const view = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
          .setIncludeFolders(true)
          .setSelectFolderEnabled(true)

        const picker = new google.picker.PickerBuilder()
          .addView(view)
          .setOAuthToken(token)
          .setCallback(async (data: any) => {
            if (
              data[google.picker.Response.ACTION] ===
              google.picker.Action.PICKED
            ) {
              const doc = data[google.picker.Response.DOCUMENTS][0]
              const folderId = doc[google.picker.Document.ID]
              const name = doc[google.picker.Document.NAME]

              const createResp = await supabaseService.createNewRoom()
              if (!createResp.success || !createResp.data) {
                alert("Failed to create room")
                return
              }
              const newRoomId = createResp.data.id
              await supabaseService.updateRoom(newRoomId, { title: name })

              alert(
                `Selected folder: ${name} (ID: ${folderId}). \nRecursive import from Drive requires backend integration or complex client logic. Room created.`
              )
              fetchRooms()
            }
          })
          .build()
        picker.setVisible(true)
      },
    })
  }

  return {
    state,
    folderInputRef,
    handleDeleteRoom,
    handleRenameRoom,
    handleUpdateDescription,
    handleToggleFavorite,
    handleImportClick,
    handleImportRoom,
    handleGoogleDriveImport,
  }
}

