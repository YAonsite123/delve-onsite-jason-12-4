"use client"

import React from "react"

import { AccessRequestModal } from "@/app/components/room/AccessRequestModal"
import { RoomContent } from "@/app/components/room/RoomContent"
import { RoomHeader } from "@/app/components/room/RoomHeader"
import { RoomInfoModal } from "@/app/components/room/RoomInfoModal"
import { RoomToolbar } from "@/app/components/room/RoomToolbar"
import { ShareModal } from "@/app/components/room/ShareModal"
import { useRoomPageHook } from "@/app/lib/hooks/useRoomPageHook"

const RoomPage = () => {
  const {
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
  } = useRoomPageHook()

  const {
    hasAccess,
    showShare,
    showInfo,
    zoomLevel,
    pan,
    name,
    files,
    folders,
    selectedFile,
    selectedFiles,
    ownerId,
    currentUser,
    ownerEmail,
    roomMetadata,
  } = state

  const isOwner = currentUser?.id === ownerId

  if (hasAccess === false) {
    return <AccessRequestModal roomId={roomId} onSuccess={() => load()} />
  }

  if (hasAccess === null) {
    return (
      <div
        className="flex items-center justify-center h-screen bg-white 
        bg-opacity-20 text-black"
      >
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
        multiple
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFolderUpload}
        className="hidden"
        {...({ webkitdirectory: "", directory: "" } as any)}
      />

      <RoomHeader
        roomName={name}
        onRename={handleRename}
        isOwner={isOwner}
        ownerEmail={ownerEmail}
        onShare={() => updateState({ showShare: true })}
        onInfo={() => updateState({ showInfo: true })}
        roomId={roomId}
      />

      <RoomContent
        files={files}
        folders={folders}
        selectedFile={selectedFile}
        selectedFiles={selectedFiles}
        onSelectFile={handleSelectFile}
        onSelectFiles={handleSelectFiles}
        onFolderExpand={handleFolderExpand}
        zoomLevel={zoomLevel}
        pan={pan}
        onPanChange={(newPan) => updateState({ pan: newPan })}
        onFilesDrop={handleFilesDrop}
        onRefresh={refresh}
        onUpload={handleUpload}
        onFolderUpload={handleImport}
        isOwner={isOwner}
        controlPanel={
          <RoomToolbar
            isOwner={isOwner}
            roomId={roomId}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetZoom={handleResetZoom}
            onDownload={handleDownload}
            onOpenNewTab={handleOpenNewTab}
            zoomEnabled={isMedia}
          />
        }
      />

      {showShare && (
        <ShareModal
          roomId={roomId}
          onClose={() => updateState({ showShare: false })}
        />
      )}
      {showInfo && (
        <RoomInfoModal
          room={roomMetadata}
          ownerEmail={ownerEmail}
          onClose={() => updateState({ showInfo: false })}
        />
      )}
    </main>
  )
}

export default RoomPage
