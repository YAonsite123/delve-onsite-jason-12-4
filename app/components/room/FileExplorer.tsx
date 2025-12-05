"use client"

import React, { useState } from "react"
import { CiFileOff } from "react-icons/ci"
import {
  FaChevronDown,
  FaChevronRight,
  FaFolder,
  FaFolderOpen,
  FaRegFile,
  FaRegFileAlt,
  FaRegFileImage,
  FaRegFilePdf,
} from "react-icons/fa"
import { HiMiniMagnifyingGlass } from "react-icons/hi2"
import { ReloadIcon, DownloadIcon, UploadIcon } from "@radix-ui/react-icons"

import {
  FileNode,
  FolderNode,
  useFileExplorerHook,
} from "@/app/lib/hooks/useFileExplorerHook"

interface Props {
  files: FileNode[]
  folders: FolderNode[]
  onFileSelect: (file: FileNode) => void
  onSelectFiles?: (files: FileNode[]) => void
  onFolderExpand: (folderId: string) => Promise<void>
  onFilesDrop?: (files: FileList) => void
  onRefresh?: () => void
  onUpload?: () => void
  onFolderUpload?: () => void
  isOwner?: boolean
}

const FileIcon: React.FC<{ mimeType: string }> = ({ mimeType }) => {
  if (mimeType.startsWith("image/"))
    return <FaRegFileImage className="w-4 h-4 text-purple-600" />
  if (mimeType === "application/pdf")
    return <FaRegFilePdf className="w-4 h-4 text-red-600" />
  if (mimeType.includes("text"))
    return <FaRegFileAlt className="w-4 h-4 text-gray-600" />
  return <FaRegFile className="w-4 h-4 text-gray-600" />
}

const FileExplorer: React.FC<Props> = ({
  files,
  folders,
  onFileSelect,
  onSelectFiles,
  onFolderExpand,
  onFilesDrop,
  onRefresh,
  onUpload,
  onFolderUpload,
  isOwner = false,
}) => {
  const {
    state,
    updateState,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    toggle,
    handleSelect,
    handleDownloadSelected,
    getSelectionStats,
  } = useFileExplorerHook({
    onFolderExpand,
    onFilesDrop: isOwner ? onFilesDrop : undefined,
    files,
    folders,
  })

  const { searchQuery, expandedFolders, isDraggingOver, selectedIds } = state
  const [showUploadMenu, setShowUploadMenu] = useState(false)

  // Effect to propagate selection up to parent
  React.useEffect(() => {
    if (onSelectFiles) {
      const selectedFilesList = files.filter((f) => selectedIds.has(f.id))
      onSelectFiles(selectedFilesList)
    }
  }, [selectedIds, files, onSelectFiles])

  const renderTree = (parentId: string | null, depth: number = 0) => {
    const currentFolders = folders
      .filter((f) => f.parent_id === parentId)
      .sort((a, b) => a.name.localeCompare(b.name))

    const currentFiles = files
      .filter((f) => f.folder_id === parentId)
      .filter((f) =>
        f.filename.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => a.filename.localeCompare(b.filename))

    if (currentFolders.length === 0 && currentFiles.length === 0) {
      if (depth === 0 && !searchQuery)
        return (
          <div
            className="h-full w-full flex flex-col items-center space-y-4 
            justify-center text-gray-400 mt-10"
          >
            <CiFileOff className="w-12 h-12" />
            <span className="text-xl tracking-tight">No files found</span>
          </div>
        )
      return null
    }

    return (
      <div className="flex flex-col">
        {currentFolders.map((folder) => (
          <div key={folder.id} className={folder.hidden ? "opacity-60" : ""}>
            <div
              className={`
                flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 
                text-gray-700 select-none
                ${
                  selectedIds.has(folder.id)
                    ? "bg-gray-100 font-medium text-black"
                    : ""
                }
              `}
              style={{ paddingLeft: `${depth * 12 + 8}px` }}
              onClick={(e) => {
                e.stopPropagation()
                const isMulti = e.metaKey || e.ctrlKey
                handleSelect(folder.id, isMulti)
              }}
            >
              <span
                className="mr-2 text-xs text-gray-400 p-1 hover:bg-gray-200 rounded"
                onClick={(e) => {
                  e.stopPropagation()
                  toggle(folder.id)
                }}
              >
                {expandedFolders.has(folder.id) ? (
                  <FaChevronDown />
                ) : (
                  <FaChevronRight />
                )}
              </span>
              <span
                className="mr-2 text-yellow-500"
                onClick={(e) => {
                  e.stopPropagation()
                  toggle(folder.id)
                }}
              >
                {expandedFolders.has(folder.id) ? (
                  <FaFolderOpen />
                ) : (
                  <FaFolder />
                )}
              </span>
              <span className="text-sm truncate">{folder.name}</span>
            </div>

            {expandedFolders.has(folder.id) &&
              renderTree(folder.id, depth + 1)}
          </div>
        ))}

        {currentFiles.map((file) => (
          <div
            key={file.id}
            className={`flex items-center py-1 px-2 cursor-pointer 
            hover:bg-gray-100 text-gray-600 hover:text-black transition-colors 
            ${file.hidden ? "opacity-60" : ""}
            ${
              selectedIds.has(file.id)
                ? "bg-gray-100 font-medium text-black"
                : ""
            }
            `}
            style={{ paddingLeft: `${depth * 12 + 24}px` }}
            onClick={(e) => {
              e.stopPropagation()
              const isMulti = e.metaKey || e.ctrlKey
              handleSelect(file.id, isMulti, onFileSelect)
            }}
          >
            <span className="mr-2">
              <FileIcon mimeType={file.mime_type} />
            </span>
            <span className="text-sm truncate">{file.filename}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex flex-col h-full bg-white text-black border-r 
      border-gray-200 relative"
      onDragOver={isOwner ? handleDragOver : undefined}
      onDragLeave={isOwner ? handleDragLeave : undefined}
      onDrop={isOwner ? handleDrop : undefined}
    >
      {isDraggingOver && isOwner && (
        <div
          className="absolute inset-0 bg-blue-50/90 z-50 flex flex-col 
          items-center justify-center border-2 border-blue-500 border-dashed m-2 
          rounded-lg backdrop-blur-sm pointer-events-none"
        >
          <FaFolderOpen className="w-12 h-12 text-blue-500 mb-2" />
          <p className="text-blue-600 font-medium text-lg">Drop files here</p>
        </div>
      )}

      <div
        className="p-3 border-b border-gray-200 flex items-center space-x-2"
      >
        <div
          className="relative flex-1 flex items-center bg-gray-50 rounded px-2 
          py-1 border border-gray-200 focus-within:border-blue-500"
        >
          <HiMiniMagnifyingGlass className="w-4 h-4 text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Search files..."
            className="bg-transparent border-none outline-none text-sm w-full 
            text-black placeholder-gray-400"
            value={searchQuery}
            onChange={(e) => updateState({ searchQuery: e.target.value })}
          />
        </div>
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowUploadMenu(!showUploadMenu)}
              title="Upload"
              className="p-1.5 hover:bg-gray-100 rounded text-gray-500 border 
              border-gray-200 bg-white transition-colors"
            >
              <UploadIcon className="w-4 h-4" />
            </button>
            {showUploadMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUploadMenu(false)}
                />
                <div
                  className="absolute right-0 top-full mt-1 bg-white border 
                  border-gray-200 rounded shadow-lg z-20 py-1 w-32"
                >
                  <button
                    className="w-full text-left px-4 py-2 text-sm 
                    hover:bg-gray-100 text-gray-700"
                    onClick={() => {
                      setShowUploadMenu(false)
                      onUpload?.()
                    }}
                  >
                    File Upload
                  </button>
                  <button
                    className="w-full text-left px-4 py-2 text-sm 
                    hover:bg-gray-100 text-gray-700"
                    onClick={() => {
                      setShowUploadMenu(false)
                      onFolderUpload?.()
                    }}
                  >
                    Folder Upload
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        <button
          onClick={handleDownloadSelected}
          title="Download selected"
          className={`p-1.5 hover:bg-gray-100 rounded text-gray-500 border 
          border-gray-200 bg-white transition-colors ${
            selectedIds.size === 0 ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={selectedIds.size === 0}
        >
          <DownloadIcon className="w-4 h-4" />
        </button>
        <button
          onClick={onRefresh}
          title="Refresh"
          className="p-1.5 hover:bg-gray-100 rounded text-gray-500 border 
          border-gray-200 bg-white transition-colors"
        >
          <ReloadIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 tracking-tight text-sm">
        {renderTree(null)}
      </div>

      <div
        className="h-8 border-t border-gray-200 bg-white flex items-center 
        justify-between px-4 text-xs font-mono text-gray-500 opacity-60 
        select-none"
      >
        <span>
          {selectedIds.size > 0
            ? `${selectedIds.size} selected`
            : "No selection"}
        </span>
        <span className="truncate ml-2" title={getSelectionStats()}>
          {getSelectionStats()}
        </span>
      </div>
    </div>
  )
}

export { FileExplorer }
