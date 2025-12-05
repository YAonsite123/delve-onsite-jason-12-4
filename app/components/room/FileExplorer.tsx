"use client"
import React from "react"
import { 
  FaFolder, 
  FaFolderOpen, 
  FaRegFilePdf, 
  FaRegFileImage, 
  FaRegFileAlt,
  FaRegFile,
  FaChevronRight,
  FaChevronDown
} from "react-icons/fa"
import { CiFileOff } from "react-icons/ci"
import { HiMiniMagnifyingGlass } from "react-icons/hi2"
import { ReloadIcon } from "@radix-ui/react-icons"

export type FileNode = {
  id: string;
  room_id: string;
  filename: string;
  extension: string;
  mime_type: string;
  size_bytes: number;
  storage_url: string;
  folder_id: string | null;
  created_at: string;
  hidden?: boolean;
};

export type FolderNode = {
  id: string;
  room_id: string;
  parent_id: string | null;
  name: string;
  created_at: string;
  children?: (FolderNode | FileNode)[];
  hidden?: boolean;
};

interface Props {
  files: FileNode[];
  folders: FolderNode[];
  onFileSelect: (file: FileNode) => void;
  onFolderExpand: (folderId: string) => Promise<void>;
  onFilesDrop?: (files: FileList) => void;
  onRefresh?: () => void;
}

const FileIcon: React.FC<{ mimeType: string }> = ({ mimeType }) => {
  if (mimeType.startsWith("image/")) return <FaRegFileImage className="w-4 h-4 text-purple-600" />
  if (mimeType === "application/pdf") return <FaRegFilePdf className="w-4 h-4 text-red-600" />
  if (mimeType.includes("text")) return <FaRegFileAlt className="w-4 h-4 text-gray-600" />
  return <FaRegFile className="w-4 h-4 text-gray-600" />
}

const FileExplorer: React.FC<Props> = ({ files, folders, onFileSelect, onFolderExpand, onFilesDrop, onRefresh }) => {
  const [state, setState] = React.useState<{
    searchQuery: string;
    expandedFolders: Set<string>;
    loadedFolders: Set<string>;
  }>({
    searchQuery: "",
    expandedFolders: new Set(),
    loadedFolders: new Set(),
  })

  const [isDraggingOver, setIsDraggingOver] = React.useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onFilesDrop?.(e.dataTransfer.files);
    }
  };

  const toggle = async (folderId: string) => {
    const newExpanded = new Set(state.expandedFolders)
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId)
      setState(prev => ({ ...prev, expandedFolders: newExpanded }))
    } else {
      newExpanded.add(folderId)
      setState(prev => ({ ...prev, expandedFolders: newExpanded }))
      
      if (!state.loadedFolders.has(folderId)) {
        await onFolderExpand(folderId)
        setState(prev => ({ 
          ...prev, 
          loadedFolders: new Set(prev.loadedFolders).add(folderId) 
        }))
      }
    }
  }

  const renderTree = (parentId: string | null, depth: number = 0) => {
    const currentFolders = folders
      .filter(f => f.parent_id === parentId)
      .sort((a, b) => a.name.localeCompare(b.name))

    const currentFiles = files
      .filter(f => f.folder_id === parentId)
      .filter(f => f.filename.toLowerCase().includes(state.searchQuery.toLowerCase()))
      .sort((a, b) => a.filename.localeCompare(b.filename))
    
    if (currentFolders.length === 0 && currentFiles.length === 0) {
      if (depth === 0 && !state.searchQuery) 
        return (
          <div className="h-full w-full flex flex-col items-center space-y-4 justify-center text-gray-400 mt-10">
            <CiFileOff className="w-12 h-12" />
            <span className="text-xl tracking-tight">No files found</span>
          </div>
        )
      return null
    }

    return (
      <div className="flex flex-col">
        {currentFolders.map(folder => (
          <div key={folder.id} className={folder.hidden ? "opacity-60" : ""}>
            <div 
              className={`
                flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 text-gray-700 select-none
                ${state.expandedFolders.has(folder.id) ? 'text-black font-medium' : ''}
              `}
              style={{ paddingLeft: `${depth * 12 + 8}px` }}
              onClick={() => toggle(folder.id)}
            >
              <span className="mr-2 text-xs text-gray-400">
                {state.expandedFolders.has(folder.id) ? <FaChevronDown /> : <FaChevronRight />}
              </span>
              <span className="mr-2 text-yellow-500">
                {state.expandedFolders.has(folder.id) ? <FaFolderOpen /> : <FaFolder />}
              </span>
              <span className="text-sm truncate">{folder.name}</span>
            </div>
            
            {state.expandedFolders.has(folder.id) && renderTree(folder.id, depth + 1)}
          </div>
        ))}

        {currentFiles.map(file => (
          <div 
            key={file.id}
            className={`flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 text-gray-600 hover:text-black transition-colors ${file.hidden ? "opacity-60" : ""}`}
            style={{ paddingLeft: `${depth * 12 + 24}px` }}
            onClick={() => onFileSelect(file)}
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
        className="flex flex-col h-full bg-white text-black border-r border-gray-200 relative"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
    >
      {isDraggingOver && (
          <div className="absolute inset-0 bg-blue-50/90 z-50 flex flex-col items-center justify-center border-2 border-blue-500 border-dashed m-2 rounded-lg backdrop-blur-sm pointer-events-none">
              <FaFolderOpen className="w-12 h-12 text-blue-500 mb-2" />
              <p className="text-blue-600 font-medium text-lg">Drop files here</p>
          </div>
      )}

      <div className="p-3 border-b border-gray-200 flex items-center space-x-2">
        <div className="relative flex-1 flex items-center bg-gray-50 rounded px-2 py-1 border border-gray-200 focus-within:border-blue-500">
          <HiMiniMagnifyingGlass className="w-4 h-4 text-gray-400 mr-2" />
          <input 
            type="text"
            placeholder="Search files..."
            className="bg-transparent border-none outline-none text-sm w-full text-black placeholder-gray-400"
            value={state.searchQuery}
            onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
          />
        </div>
        <button 
            onClick={onRefresh} 
            title="Refresh" 
            className="p-1.5 hover:bg-gray-100 rounded text-gray-500 border border-gray-200 bg-white transition-colors"
        >
            <ReloadIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 tracking-tight text-sm">
        {renderTree(null)}
      </div>
    </div>
  )
}

export { FileExplorer }
