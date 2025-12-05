import { useEffect, useRef, useState } from "react"
import supabaseService from "@/app/lib/supabase/supabase.service"
import { useRoomStore } from "@/app/lib/store/roomStore"
import { isFileEditable } from "@/app/lib/utils/file-helper"
import { FileNode } from "@/app/lib/hooks/useFileExplorerHook"

interface UseFilePreviewProps {
  file: any | null
  zoomLevel?: number
  pan?: { x: number; y: number }
  onPanChange?: (pan: { x: number; y: number }) => void
  selectedFiles?: FileNode[]
}

export const useFilePreviewHook = ({
  file,
  zoomLevel = 100,
  pan = { x: 0, y: 0 },
  onPanChange,
  selectedFiles,
}: UseFilePreviewProps) => {
  const [state, setState] = useState<{
    textContent: string
    loading: boolean
    isDragging: boolean
    startPan: { x: number; y: number }
    dimensions: { width: number; height: number } | null
  }>({
    textContent: "",
    loading: false,
    isDragging: false,
    startPan: { x: 0, y: 0 },
    dimensions: null,
  })

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const { setSaveStatus } = useRoomStore()

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  useEffect(() => {
    updateState({ dimensions: null })
  }, [file])

  const isEditable = file && isFileEditable(file.extension, file.mime_type)

  useEffect(() => {
    if (file && isEditable) {
      updateState({ loading: true })
      fetch(`${file.storage_url}?t=${Date.now()}`)
        .then((res) => res.text())
        .then((text) => {
          updateState({ textContent: text, loading: false })
        })
        .catch((err) => {
          console.error(err)
          updateState({ loading: false })
        })
    }
  }, [file, isEditable])

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined) return
    updateState({ textContent: value })

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)

    setSaveStatus("saving")

    saveTimeoutRef.current = setTimeout(async () => {
      const blob = new Blob([value], { type: file.mime_type || "text/plain" })
      const newFile = new File([blob], file.filename, {
        type: file.mime_type || "text/plain",
      })

      await supabaseService.updateFile(file.id, newFile)
      setSaveStatus("saved")

      setTimeout(() => {
        setSaveStatus("idle")
      }, 2000)
    }, 2000)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    updateState({
      isDragging: true,
      startPan: { x: e.clientX - pan.x, y: e.clientY - pan.y },
    })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!state.isDragging) return
    e.preventDefault()
    onPanChange?.({
      x: e.clientX - state.startPan.x,
      y: e.clientY - state.startPan.y,
    })
  }

  const handleMouseUp = () => {
    updateState({ isDragging: false })
  }

  return {
    state,
    updateState,
    isEditable,
    handleEditorChange,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  }
}
