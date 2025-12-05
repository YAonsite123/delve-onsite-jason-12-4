import { useState } from "react"
import JSZip from "jszip"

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
  files: FileNode[]
  folders: FolderNode[]
}

export const useFileExplorerHook = ({
  onFolderExpand,
  onFilesDrop,
  files,
  folders,
}: UseFileExplorerProps) => {
  const [state, setState] = useState<{
    searchQuery: string
    expandedFolders: Set<string>
    loadedFolders: Set<string>
    isDraggingOver: boolean
    selectedIds: Set<string>
    lastSelectedId: string | null
  }>({
    searchQuery: "",
    expandedFolders: new Set(),
    loadedFolders: new Set(),
    isDraggingOver: false,
    selectedIds: new Set(),
    lastSelectedId: null,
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

  const handleSelect = (
    id: string,
    multi: boolean,
    onSelectFile?: (file: FileNode) => void
  ) => {
    const newSelected = new Set(multi ? state.selectedIds : [])
    
    if (multi && newSelected.has(id)) {
        newSelected.delete(id)
    } else {
        newSelected.add(id)
    }

    updateState({ selectedIds: newSelected, lastSelectedId: id })

    // If it's a file and it's the only one selected (or primary), trigger onSelectFile for preview
    // Logic: if single click, always preview. If multi, maybe don't change preview?
    // Requirement: "selecting a folder will keep it selected"
    // Let's say if it's a file, we try to preview it.
    if (!multi) {
        const file = files.find((f) => f.id === id)
        if (file && onSelectFile) {
            onSelectFile(file)
        }
    }
  }

  const handleDownloadSelected = async () => {
    if (state.selectedIds.size === 0) return

    const zip = new JSZip()
    const folderMap = new Map<string, FolderNode>()
    folders.forEach(f => folderMap.set(f.id, f))

    // Helper to get full path
    const getPath = (folderId: string | null): string => {
        if (!folderId) return ""
        const folder = folderMap.get(folderId)
        if (!folder) return ""
        const parentPath = getPath(folder.parent_id)
        return (parentPath ? parentPath + "/" : "") + folder.name
    }

    const filesToDownload = files.filter(f => state.selectedIds.has(f.id))
    // Also need to include files inside selected folders
    // This recursive logic is tricky if we only have flat list of loaded files.
    // Ideally we download what is selected. If a folder is selected, we should download its content.
    // But we might not have fetched all content of that folder yet. 
    // For MVP, let's just download selected files. 
    // If user wants folder download, we might need to fetch.
    // Requirement: "selecting a folder will keep it selected, and we download as a zip"
    
    // Let's assume we only download currently loaded files that are "inside" selected folders or directly selected.
    // A file is "inside" if its folder_id (or ancestor) is in selectedIds.
    
    const isDescendant = (fileFolderId: string | null): boolean => {
        if (!fileFolderId) return false
        if (state.selectedIds.has(fileFolderId)) return true
        const folder = folderMap.get(fileFolderId)
        return folder ? isDescendant(folder.parent_id) : false
    }

    const relevantFiles = files.filter(f => 
        state.selectedIds.has(f.id) || isDescendant(f.folder_id)
    )

    if (relevantFiles.length === 0) {
        alert("No files to download (folders might be empty or not loaded)")
        return
    }

    await Promise.all(relevantFiles.map(async (file) => {
        const response = await fetch(file.storage_url)
        const blob = await response.blob()
        const folderPath = getPath(file.folder_id)
        const fullPath = folderPath ? `${folderPath}/${file.filename}` : file.filename
        zip.file(fullPath, blob)
    }))

    const content = await zip.generateAsync({ type: "blob" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(content)
    a.download = "download.zip"
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const getSelectionStats = () => {
      const relevantFiles = files.filter(f => state.selectedIds.has(f.id))
      // Note: stats only for directly selected files for now to keep it simple and accurate to what's visual
      // Or should it include folder contents? 
      // "show what files are selected" -> likely direct selection.
      
      const counts: Record<string, number> = {}
      relevantFiles.forEach(f => {
          const ext = f.extension ? `.${f.extension}` : 'no-ext'
          counts[ext] = (counts[ext] || 0) + 1
      })
      
      return Object.entries(counts)
        .map(([ext, count]) => `(${count}) ${ext}`)
        .join(", ")
  }

  return {
    state,
    updateState,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    toggle,
    handleSelect,
    handleDownloadSelected,
    getSelectionStats
  }
}
