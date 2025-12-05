"use client"

import React from "react"
import Editor from "@monaco-editor/react"
import { AiOutlineFileUnknown } from "react-icons/ai"

import { useFilePreviewHook } from "@/app/lib/hooks/useFilePreviewHook"
import { formatBytes, getLanguageName } from "@/app/lib/utils/file-helper"
import { FileNode } from "@/app/lib/hooks/useFileExplorerHook"

interface FilePreviewProps {
  file: any | null
  toolbar?: React.ReactNode
  zoomLevel?: number
  pan?: { x: number; y: number }
  onPanChange?: (pan: { x: number; y: number }) => void
  selectedFiles?: FileNode[]
}

const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  toolbar,
  zoomLevel = 100,
  pan = { x: 0, y: 0 },
  onPanChange,
  selectedFiles = [],
}) => {
  const {
    state,
    updateState,
    isEditable,
    handleEditorChange,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  } = useFilePreviewHook({
    file,
    zoomLevel,
    pan,
    onPanChange,
    selectedFiles,
  })

  const { textContent, loading, isDragging, dimensions } = state

  const getTotalSize = () => {
    const total = selectedFiles.reduce((acc, f) => acc + f.size_bytes, 0)
    return formatBytes(total)
  }

  const getStats = () => {
    const counts: Record<string, number> = {}
    selectedFiles.forEach((f) => {
      const ext = f.extension ? `.${f.extension}` : "no-ext"
      counts[ext] = (counts[ext] || 0) + 1
    })

    return Object.entries(counts)
      .map(([ext, count]) => `(${count}) ${ext}`)
      .join(", ")
  }

  const getFileNames = () => {
    return selectedFiles.map((f) => f.filename).join(", ")
  }

  const renderPreview = () => {
    if (selectedFiles.length > 1) {
      return (
        <div
          className="flex-1 flex flex-col items-center min-h-full 
          justify-center text-gray-400 bg-white space-y-4 p-8 text-center"
        >
          <span className="text-8xl text-gray-900 font-semibold font-mono">
            ({selectedFiles.length})
          </span>
          <span className="text-lg text-gray-600 font-mono">
            {getTotalSize()}
          </span>
          <span className="text-lg text-gray-500 font-mono">{getStats()}</span>
          <span
            className="text-sm text-gray-400 font-mono max-w-md truncate 
            opacity-70"
            title={getFileNames()}
          >
            {getFileNames()}
          </span>
        </div>
      )
    }

    if (!file) {
      return (
        <div
          className="flex-1 flex flex-col items-center min-h-full 
          justify-center text-gray-400 bg-white"
        >
          <p className="tracking-tight">No file selected</p>
        </div>
      )
    }

    if (isEditable) {
      if (loading)
        return (
          <div
            className="flex-1 flex items-center justify-center text-gray-500"
          />
        )

      return (
        <div className="h-full w-full relative pt-0.5">
          <Editor
            height="100%"
            defaultLanguage={
              file.extension === "js"
                ? "javascript"
                : file.extension === "ts"
                ? "typescript"
                : file.extension === "py"
                ? "python"
                : file.extension === "md"
                ? "markdown"
                : file.extension
            }
            value={textContent}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 14,
              wordWrap: "on",
              automaticLayout: true,
            }}
          />
        </div>
      )
    }

    if (file.mime_type?.startsWith("image/")) {
      return (
        <div
          className="flex-1 flex flex-col items-center justify-center h-full 
          p-10 bg-white overflow-hidden"
        >
          <div
            className={`transition-transform duration-75 border border-black/20 
            shadow-lg inline-block 
            ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${
                zoomLevel / 100
              })`,
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              src={file.storage_url}
              alt={file.filename}
              className="max-h-full max-w-full object-contain"
              draggable={false}
              onLoad={(e) =>
                updateState({
                  dimensions: {
                    width: e.currentTarget.naturalWidth,
                    height: e.currentTarget.naturalHeight,
                  },
                })
              }
            />
          </div>
        </div>
      )
    }

    if (file.mime_type === "application/pdf") {
      return (
        <div
          className="flex-1 w-full h-full bg-white overflow-hidden flex 
          items-center justify-center"
        >
          <div
            className="w-full h-full transition-transform duration-200 border 
            border-black/20"
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: "top center",
            }}
          >
            <iframe
              src={`${file.storage_url}#toolbar=0`}
              className="w-full h-full border-none"
              title={file.filename}
            />
          </div>
        </div>
      )
    }

    return (
      <div
        className="flex-1 flex flex-col items-center justify-center h-full 
        space-y-4 bg-white"
      >
        <AiOutlineFileUnknown className="w-24 h-24 text-gray-300" />
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900">{file.filename}</h3>
          <p className="text-sm text-gray-500 mt-2">Preview not available</p>
        </div>
      </div>
    )
  }

  const renderFooter = () => {
    if (selectedFiles.length > 1) return null
    if (!file) return null

    let linesCount = null
    if (isEditable && textContent) {
      linesCount = textContent.split(/\r\n|\r|\n/).length
    }

    return (
      <div
        className="h-8 border-t border-gray-200 bg-white flex items-center 
        justify-between px-4 text-xs font-mono text-gray-500 opacity-60 
        select-none"
      >
        <div className="flex space-x-4">
          <span>{formatBytes(file.size_bytes)}</span>
          <span>{new Date(file.created_at).toLocaleString()}</span>
        </div>
        <div className="flex space-x-4">
          {dimensions && (
            <span>
              {dimensions.width}x{dimensions.height}
            </span>
          )}
          {linesCount !== null && <span>{linesCount} lines</span>}
          <span>{getLanguageName(file.extension, file.mime_type)}</span>
        </div>
      </div>
    )
  }

  return (
    <div
      className="h-full w-full bg-white overflow-hidden flex flex-col 
      border-l border-gray-200"
    >
      {toolbar && (
        <div className="w-full z-10 border-b border-gray-200">{toolbar}</div>
      )}
      <div className="flex-1 overflow-hidden flex flex-col">
        {renderPreview()}
      </div>
      {renderFooter()}
    </div>
  )
}

export { FilePreview }
