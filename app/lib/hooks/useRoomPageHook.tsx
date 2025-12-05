import { useEffect, useRef, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import supabaseService from "@/app/lib/supabase/supabase.service"
import { uploadEntries } from "@/app/lib/utils/upload-helper"
import { FileNode, FolderNode } from "@/app/lib/hooks/useFileExplorerHook"

export const useRoomPageHook = () => {
  const params = useParams()
  const roomId = params.id as string
  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const [state, setState] = useState<{
    hasAccess: boolean | null
    showShare: boolean
    showInfo: boolean
    zoomLevel: number
    pan: { x: number; y: number }
    name: string
    files: FileNode[]
    folders: FolderNode[]
    selectedFile: FileNode | null
    selectedFiles: FileNode[]
    ownerId: string | null
    currentUser: any | null
    ownerEmail: string | undefined
    roomMetadata: any | null
  }>({
    hasAccess: null,
    showShare: false,
    showInfo: false,
    zoomLevel: 100,
    pan: { x: 0, y: 0 },
    name: "",
    files: [],
    folders: [],
    selectedFile: null,
    selectedFiles: [],
    ownerId: null,
    currentUser: null,
    ownerEmail: undefined,
    roomMetadata: null,
  })

  const updateState = useCallback((updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }, [])

  const refresh = useCallback(async () => {
    if (!roomId) return
    const response = await supabaseService.fetchRoomContent(roomId)
    if (response.success && response.data) {
      updateState({
        files: response.data.files,
        folders: response.data.folders,
      })
    }
  }, [roomId, updateState])

  const load = useCallback(async () => {
    if (!roomId) return

    let access = await supabaseService.checkUserAccess(roomId)

    if (!access) {
      const cookies = document.cookie.split("; ")
      const accessCookie = cookies.find((row) =>
        row.startsWith(`room_access_${roomId}=`)
      )
      if (accessCookie) {
        const code = accessCookie.split("=")[1]
        const verify = await supabaseService.verifyCode(roomId, code)
        if (verify.success) access = true
      }
    }

    updateState({ hasAccess: access })

    if (access) {
      const user = await supabaseService.getCurrentUser()
      const response = await supabaseService.fetchRoomMetadata(roomId)

      if (response.success && response.data) {
        updateState({
          name: response.data.title || "Untitled",
          ownerId: response.data.owner_id,
          currentUser: user,
          ownerEmail: response.data.users?.email,
          roomMetadata: response.data,
        })
      }
      refresh()
    }
  }, [roomId, updateState, refresh])

  useEffect(() => {
    load()
  }, [roomId, load])

  const handleFolderExpand = useCallback(async (folderId: string) => {
    const response = await supabaseService.fetchFolderContent(roomId, folderId)
    if (response.success && response.data) {
      setState((prev) => {
        const newFiles = response.data.files.filter(
          (f: FileNode) => !prev.files.some((pf) => pf.id === f.id)
        )
        const newFolders = response.data.folders.filter(
          (f: FolderNode) => !prev.folders.some((pf) => pf.id === f.id)
        )

        return {
          ...prev,
          files: [...prev.files, ...newFiles],
          folders: [...prev.folders, ...newFolders],
        }
      })
    }
  }, [roomId])

  const handleRename = useCallback(async (newName: string) => {
    const response = await supabaseService.updateRoom(roomId, {
      title: newName,
    })
    if (response.success) {
      updateState({ name: newName })
    } else {
      alert("Failed to rename room")
    }
  }, [roomId, updateState])

  const handleUpload = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleImport = useCallback(() => {
    folderInputRef.current?.click()
  }, [])

  const handleFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const response = await supabaseService.uploadFile(roomId, null, file)
    if (response.success) {
      await refresh()
    } else {
      alert(`Upload failed: ${response.error}`)
    }

    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [roomId, refresh])

  const handleFolderUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const entries = Array.from(files).map((f) => ({
      path: f.webkitRelativePath || f.name,
      file: f,
    }))

    await uploadEntries(entries, roomId, null)
    await refresh()

    if (folderInputRef.current) folderInputRef.current.value = ""
  }, [roomId, refresh])

  const handleFilesDrop = useCallback(async (files: FileList) => {
    const entries = Array.from(files).map((f) => ({
      path: f.webkitRelativePath || f.name,
      file: f,
    }))
    await uploadEntries(entries, roomId, null)
    await refresh()
  }, [roomId, refresh])

  const handleZoomIn = useCallback(() =>
    setState(prev => ({ ...prev, zoomLevel: Math.min(prev.zoomLevel + 10, 200) })), [])
  
  const handleZoomOut = useCallback(() =>
    setState(prev => ({ ...prev, zoomLevel: Math.max(prev.zoomLevel - 10, 10) })), [])
  
  const handleResetZoom = useCallback(() => {
    updateState({ zoomLevel: 100, pan: { x: 0, y: 0 } })
  }, [updateState])

  const handleDownload = useCallback(async () => {
    if (!state.selectedFile) return
    const { data, error } = await supabaseService.downloadFile(
      state.selectedFile.storage_url
    )
    if (data) {
      const url = window.URL.createObjectURL(data)
      const a = document.createElement("a")
      a.href = url
      a.download = state.selectedFile.filename
      a.click()
      window.URL.revokeObjectURL(url)
    } else {
      alert("Failed to download: " + error)
    }
  }, [state.selectedFile])

  const handleOpenNewTab = useCallback(() => {
    if (state.selectedFile) {
      window.open(state.selectedFile.storage_url, "_blank")
    }
  }, [state.selectedFile])

  const handleSelectFiles = useCallback((files: FileNode[]) => {
    updateState({ selectedFiles: files })
    if (files.length === 1) {
      updateState({ selectedFile: files[0] })
      handleResetZoom()
    }
  }, [updateState, handleResetZoom])

  const handleSelectFile = useCallback((file: FileNode) => {
    updateState({ selectedFile: file, selectedFiles: [file] })
    handleResetZoom()
  }, [updateState, handleResetZoom])

  const isMedia = state.selectedFile?.mime_type?.startsWith("image/") || state.selectedFile?.mime_type === "application/pdf"

  return {
    state,
    updateState,
    roomId,
    fileInputRef,
    folderInputRef,
    load,
    refresh,
    handleFolderExpand,
    handleRename,
    handleUpload,
    handleImport,
    handleFile,
    handleFolderUpload,
    handleFilesDrop,
    handleZoomIn,
    handleZoomOut,
    handleResetZoom,
    handleDownload,
    handleOpenNewTab,
    handleSelectFiles,
    handleSelectFile,
    isMedia,
  }
}
