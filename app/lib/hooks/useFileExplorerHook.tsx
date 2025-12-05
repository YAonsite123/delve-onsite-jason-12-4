import { useState } from "react"

export interface FileNode {
  id: string
  room_id: string
  filename: string
  extension: string
  mime_type: string
  size_bytes: number
  storage_url: string
  folder_id: string | null
  created_at: string
  hidden?: boolean
}

export interface FolderNode {
  id: string
  room_id: string
  parent_id: string | null
  name: string
  created_at: string
  children?: (FolderNode | FileNode)[]
  hidden?: boolean
}

interface UseFileExplorerProps {
  onFolderExpand: (folderId: string) => Promise<void>
  onFilesDrop?: (files: FileList) => void
}

export const useFileExplorerHook = ({
  onFolderExpand,
  onFilesDrop,
}: UseFileExplorerProps) => {
  const [state, setState] = useState<{
    searchQuery: string
    expandedFolders: Set<string>
    loadedFolders: Set<string>
    isDraggingOver: boolean
  }>({
    searchQuery: "",
    expandedFolders: new Set(),
    loadedFolders: new Set(),
    isDraggingOver: false,
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    updateState({ isDraggingOver: true })
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    updateState({ isDraggingOver: false })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    updateState({ isDraggingOver: false })
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDrop?.(e.dataTransfer.files)
    }
  }

  const toggle = async (folderId: string) => {
    const newExpanded = new Set(state.expandedFolders)
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId)
      updateState({ expandedFolders: newExpanded })
    } else {
      newExpanded.add(folderId)
      updateState({ expandedFolders: newExpanded })

      if (!state.loadedFolders.has(folderId)) {
        await onFolderExpand(folderId)
        setState((prev) => ({
          ...prev,
          loadedFolders: new Set(prev.loadedFolders).add(folderId),
        }))
      }
    }
  }

  return {
    state,
    updateState,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    toggle,
  }
}

