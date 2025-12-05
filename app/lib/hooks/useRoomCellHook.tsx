import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import supabaseService from "@/app/lib/services/supabase.service"
import { getLanguageName, getMostFrequentExtension } from "@/app/lib/utils/file-helper"

export interface UseRoomCellProps {
  name: string
  id: string
  description?: string
  files?: { extension: string; size_bytes?: number }[]
  fileExtensions?: string[]
  isFavorited?: boolean
  onRename?: (id: string, newName: string) => void
  onUpdateDescription?: (id: string, description: string) => void
  onDelete?: (id: string) => void
  onToggleFavorite?: (id: string, isFavorite: boolean) => void
}

export const useRoomCellHook = ({
  name,
  id,
  description,
  files = [],
  fileExtensions = [],
  isFavorited = false,
  onRename,
  onUpdateDescription,
  onDelete,
  onToggleFavorite,
}: UseRoomCellProps) => {
  const router = useRouter()
  
  const [state, setState] = useState({
    showMenu: false,
    renaming: false,
    editingDescription: false,
    tempName: name,
    tempDescription: description || "",
    showAccessCodes: false,
    showInfo: false,
    dragState: "idle" as "idle" | "dragging" | "uploading" | "success" | "error",
    isHovered: false,
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  useEffect(() => {
    updateState({ tempName: name })
  }, [name])

  useEffect(() => {
    updateState({ tempDescription: description || "" })
  }, [description])

  const effectiveFiles =
    files.length > 0 ? files : fileExtensions.map((ext) => ({ extension: ext }))

  const effectiveExtensions = effectiveFiles.map((f) => f.extension)
  const uniqueExtensions = Array.from(new Set(effectiveExtensions))
  const mostFrequentExt = getMostFrequentExtension(effectiveExtensions)
  const languageName = getLanguageName(mostFrequentExt)

  const redirect = () => {
    if (!state.renaming && !state.editingDescription) {
      router.push(`/rooms/${id}`)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this room?")) {
      onDelete?.(id)
    }
    updateState({ showMenu: false })
  }

  const handleRenameClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    updateState({ renaming: true, showMenu: false })
  }

  const handleRenameSubmit = () => {
    if (state.tempName !== name && state.tempName.trim()) {
      onRename?.(id, state.tempName)
    }
    updateState({ renaming: false })
  }

  const handleDescriptionSubmit = () => {
    if (state.tempDescription !== description) {
      onUpdateDescription?.(id, state.tempDescription)
    }
    updateState({ editingDescription: false })
  }

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleFavorite?.(id, isFavorited)
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (
      state.dragState === "idle" ||
      state.dragState === "error" ||
      state.dragState === "success"
    ) {
      updateState({ dragState: "dragging" })
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.currentTarget.contains(e.relatedTarget as Node)) return

    if (state.dragState === "dragging") {
      updateState({ dragState: "idle" })
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (state.dragState !== "dragging") return

    const filesToUpload = Array.from(e.dataTransfer.files)
    if (filesToUpload.length === 0) {
      updateState({ dragState: "idle" })
      return
    }

    updateState({ dragState: "uploading" })

    try {
      const uploads = filesToUpload.map((file) =>
        supabaseService.uploadFile(id, null, file)
      )
      const results = await Promise.all(uploads)
      const hasError = results.some((r) => !r.success)

      updateState({ dragState: hasError ? "error" : "success" })
    } catch (err) {
      console.error(err)
      updateState({ dragState: "error" })
    }

    setTimeout(() => {
      updateState({ dragState: "idle" })
    }, 2000)
  }

  return {
    state,
    updateState,
    effectiveFiles,
    uniqueExtensions,
    mostFrequentExt,
    languageName,
    redirect,
    handleDelete,
    handleRenameClick,
    handleRenameSubmit,
    handleDescriptionSubmit,
    handleFavoriteClick,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
  }
}

