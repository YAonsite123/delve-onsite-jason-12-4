"use client"

import { FileExplorer } from "./FileExplorer"
import { FilePreview } from "./FilePreview"

import {
  FileNode,
  FolderNode,
} from "@/app/lib/hooks/useFileExplorerHook"

interface Props {
  files: FileNode[]
  folders: FolderNode[]
  selectedFile: FileNode | null
  selectedFiles?: FileNode[]
  onSelectFile: (file: FileNode) => void
  onSelectFiles?: (files: FileNode[]) => void
  onFolderExpand: (folderId: string) => Promise<void>
  controlPanel: React.ReactNode
  zoomLevel: number
  pan: { x: number; y: number }
  onPanChange: (pan: { x: number; y: number }) => void
  onFilesDrop?: (files: FileList) => void
  onRefresh?: () => void
  onUpload?: () => void
  onFolderUpload?: () => void
  isOwner?: boolean
}

const RoomContent: React.FC<Props> = ({
  files,
  folders,
  selectedFile,
  selectedFiles = [],
  onSelectFile,
  onSelectFiles,
  onFolderExpand,
  controlPanel,
  zoomLevel,
  pan,
  onPanChange,
  onFilesDrop,
  onRefresh,
  onUpload,
  onFolderUpload,
  isOwner = false,
}) => {
  return (
    <main
      className="grid grid-cols-[25%_1fr] min-h-[90vh] bg-white mx-4 border 
      border-gray-200 rounded-xs overflow-hidden shadow-sm"
    >
      <FileExplorer
        files={files}
        folders={folders}
        onFileSelect={onSelectFile}
        onSelectFiles={onSelectFiles}
        onFolderExpand={onFolderExpand}
        onFilesDrop={onFilesDrop}
        onRefresh={onRefresh}
        onUpload={onUpload}
        onFolderUpload={onFolderUpload}
        isOwner={isOwner}
      />
      <FilePreview
        file={selectedFile}
        selectedFiles={selectedFiles}
        toolbar={controlPanel}
        zoomLevel={zoomLevel}
        pan={pan}
        onPanChange={onPanChange}
      />
    </main>
  )
}

export { RoomContent }
