"use client"
import React from "react"
import { useParams } from "next/navigation"
import { RoomToolbar } from "@/app/components/room/RoomToolbar"
import { RoomContent } from "@/app/components/room/RoomContent"
import { RoomHeader } from "@/app/components/room/RoomHeader"
import supabaseService from "@/app/lib/services/supabase.service"
import { FileNode, FolderNode } from "@/app/components/room/FileExplorer"
import { ShareModal } from "@/app/components/room/ShareModal"
import { AccessRequestModal } from "@/app/components/room/AccessRequestModal"
import { RoomInfoModal } from "@/app/components/room/RoomInfoModal"
import { uploadEntries } from "@/app/lib/utils/upload-helper"

import { minimatch } from 'minimatch';

const RoomPage = () => {
  const params = useParams()
  const roomId = params.id as string
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const folderInputRef = React.useRef<HTMLInputElement>(null)

  const [hasAccess, setHasAccess] = React.useState<boolean | null>(null)
  const [showShare, setShowShare] = React.useState(false)
  const [showInfo, setShowInfo] = React.useState(false)
  const [zoomLevel, setZoomLevel] = React.useState(100)
  const [pan, setPan] = React.useState({ x: 0, y: 0 })

  const [state, setState] = React.useState<{
      name: string;
      files: FileNode[];
      folders: FolderNode[];
      selectedFile: FileNode | null;
      ownerId: string | null;
      currentUser: any | null;
      ownerEmail: string | undefined;
      roomMetadata: any | null;
    }>({
      name: "",
      files: [],
      folders: [],
      selectedFile: null,
      ownerId: null,
      currentUser: null,
      ownerEmail: undefined,
      roomMetadata: null,
    })

  const refresh = async () => {
    if (!roomId) return
    const response = await supabaseService.fetchRoomContent(roomId)
    if (response.success && response.data) {
      setState(prev => ({ 
        ...prev, 
        files: response.data.files, 
        folders: response.data.folders 
      }))
    }
  }

  const load = async () => {
    if (!roomId) return
      
    let access = await supabaseService.checkUserAccess(roomId)
      
    if (!access) {
      const cookies = document.cookie.split('; ')
      const accessCookie = cookies.find(row => row.startsWith(`room_access_${roomId}=`))
      if (accessCookie) {
        const code = accessCookie.split('=')[1]
        const verify = await supabaseService.verifyCode(roomId, code)
        if (verify.success) access = true
      }
    }

    setHasAccess(access)

    if (access) {
      const user = await supabaseService.getCurrentUser()
      const response = await supabaseService.fetchRoomMetadata(roomId)
        
      if (response.success && response.data) {
        setState(prev => ({ 
          ...prev, 
          name: response.data.title || "Untitled",
          ownerId: response.data.owner_id,
          currentUser: user,
          ownerEmail: response.data.users?.email,
          roomMetadata: response.data
        }))
      }
      refresh()
    }
  }

  React.useEffect(() => {
    load()
  }, [roomId])

  const handleFolderExpand = async (folderId: string) => {
    const response = await supabaseService.fetchFolderContent(roomId, folderId)
    if (response.success && response.data) {
      setState(prev => {
        const newFiles = response.data.files.filter((f: FileNode) => !prev.files.some(pf => pf.id === f.id))
        const newFolders = response.data.folders.filter((f: FolderNode) => !prev.folders.some(pf => pf.id === f.id))
          
        return {
          ...prev,
          files: [...prev.files, ...newFiles],
          folders: [...prev.folders, ...newFolders]
        }
      })
    }
  }

  const handleRename = async (newName: string) => {
    const response = await supabaseService.updateRoom(roomId, { title: newName })
    if (response.success) {
      setState(prev => ({ ...prev, name: newName }))
    } else {
      alert("Failed to rename room")
    }
  }

  const handleUpload = () => {
    fileInputRef.current?.click()
  }

  const handleImport = () => {
    folderInputRef.current?.click()
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const response = await supabaseService.uploadFile(roomId, null, file)
    if (response.success) {
      await refresh()
    } else {
      alert(`Upload failed: ${response.error}`)
    }
      
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleFolderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const entries = Array.from(files).map(f => ({
        path: f.webkitRelativePath || f.name,
        file: f
    }))

    await uploadEntries(entries, roomId, null)
    await refresh()
    
    if (folderInputRef.current) folderInputRef.current.value = ""
  }

  const handleFilesDrop = async (files: FileList) => {
    const entries = Array.from(files).map(f => ({
        path: f.webkitRelativePath || f.name, // webkitRelativePath works for folders dropped
        file: f
    }));
    await uploadEntries(entries, roomId, null);
    await refresh();
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 10, 200))
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 10, 10))
  const handleResetZoom = () => {
    setZoomLevel(100)
    setPan({ x: 0, y: 0 })
  }

  const handleDownload = async () => {
    if (!state.selectedFile) return
    const { data, error } = await supabaseService.downloadFile(state.selectedFile.storage_url)
    if (data) {
      const url = window.URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = state.selectedFile.filename
      a.click()
      window.URL.revokeObjectURL(url)
    } else {
      alert("Failed to download: " + error)
    }
  }

  const handleOpenNewTab = () => {
    if (state.selectedFile) {
      window.open(state.selectedFile.storage_url, '_blank')
    }
  }

  if (hasAccess === false) {
    return <AccessRequestModal roomId={roomId} onSuccess={() => load()} />
  }

  if (hasAccess === null) {
    return (
      <div className="flex items-center justify-center h-screen bg-white bg-opacity-20 text-black">
        <span className="text-4xl tracking-tight">...</span>
      </div>
    )
  }

  return (
    <main className="flex flex-col h-screen bg-white">  
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFile} 
        className="hidden" 
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFolderUpload}
        className="hidden"
        {...{ webkitdirectory: "", directory: "" } as any}
      />
        
      <RoomHeader 
        roomName={state.name} 
        onRename={handleRename} 
        isOwner={state.currentUser?.id === state.ownerId}
        ownerEmail={state.ownerEmail}
        onShare={() => setShowShare(true)}
        onInfo={() => setShowInfo(true)}
      />
        
      <RoomContent 
        files={state.files} 
        folders={state.folders} 
        selectedFile={state.selectedFile} 
        onSelectFile={(file) => {
          setState(prev => ({ ...prev, selectedFile: file }))
          handleResetZoom()
        }} 
        onFolderExpand={handleFolderExpand}
        zoomLevel={zoomLevel}
        pan={pan}
        onPanChange={setPan}
        onFilesDrop={handleFilesDrop}
        onRefresh={refresh}
        controlPanel={
          <RoomToolbar 
            onUpload={handleUpload} 
            onImport={handleImport}
            isOwner={state.currentUser?.id === state.ownerId}
            roomId={roomId}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetZoom={handleResetZoom}
            onDownload={handleDownload}
            onOpenNewTab={handleOpenNewTab}
          />
        }
      />

      {showShare && <ShareModal roomId={roomId} onClose={() => setShowShare(false)} />}
      {showInfo && <RoomInfoModal room={state.roomMetadata} ownerEmail={state.ownerEmail} onClose={() => setShowInfo(false)} />}
    </main>
  )
}   

export default RoomPage
