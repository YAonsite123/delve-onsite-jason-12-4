"use client"

import React, { useState } from "react"
import { OpenInNewWindowIcon } from "@radix-ui/react-icons"
import {
  AiOutlineFileAdd,
  AiOutlineFileExclamation,
  AiOutlineMinus,
} from "react-icons/ai"
import { FaCheck } from "react-icons/fa6"
import { GoFileZip, GoPlus } from "react-icons/go"
import { GrInProgress } from "react-icons/gr"
import { HiMiniMagnifyingGlass } from "react-icons/hi2"
import { IoMdDownload } from "react-icons/io"

import { HiddenPatternsModal } from "./HiddenPatternsModal"

import { useRoomStore } from "@/app/lib/store/roomStore"

interface AdministrativeControlsProps {
  isOwner: boolean
  onUpload?: () => void
  onImport?: () => void
  roomId?: string
}

const AdministrativeControls: React.FC<AdministrativeControlsProps> = ({
  isOwner,
  onUpload,
  onImport,
  roomId,
}) => {
  const [showHiddenPatterns, setShowHiddenPatterns] = useState(false)

  if (!isOwner) return null
  return (
    <>
      <button
        onClick={onUpload}
        title="Upload"
        className="hover:opacity-60 cursor-pointer"
      >
        <AiOutlineFileAdd className="w-5 h-5" />
      </button>
      <button
        onClick={onImport}
        title="Import"
        className="hover:opacity-60 cursor-pointer"
      >
        <GoFileZip className="w-5 h-5" />
      </button>
      <button
        onClick={() => setShowHiddenPatterns(true)}
        title="Hidden File Patterns"
        className="hover:opacity-60 cursor-pointer"
      >
        <AiOutlineFileExclamation className="w-5 h-5" />
      </button>
      {showHiddenPatterns && roomId && (
        <HiddenPatternsModal
          roomId={roomId}
          onClose={() => setShowHiddenPatterns(false)}
        />
      )}
    </>
  )
}

interface RoomToolbarProps {
  onUpload?: () => void
  onImport?: () => void
  onAddFolder?: () => void
  isOwner?: boolean
  roomId?: string
  onZoomIn?: () => void
  onZoomOut?: () => void
  onResetZoom?: () => void
  onDownload?: () => void
  onOpenNewTab?: () => void
}

const RoomToolbar: React.FC<RoomToolbarProps> = ({
  onUpload,
  onImport,
  onAddFolder,
  isOwner = false,
  roomId,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onDownload,
  onOpenNewTab,
}) => {
  const { saveStatus } = useRoomStore()

  return (
    <main
      className="w-full h-10 bg-gray-50 border-b border-gray-200 flex flex-row 
      items-center px-4 justify-between"
    >
      <div
        className="flex flex-row items-center space-x-6 text-gray-900 h-full 
        w-full justify-between"
      >
        <div className="flex flex-row items-center space-x-4">
          <div
            className="flex flex-row p-2.5 pl-0 items-center space-x-4 border-r 
            border-gray-200 pr-4 h-full"
          >
            <button
              onClick={onZoomIn || onAddFolder}
              title={onZoomIn ? "Zoom In" : "New Folder"}
              className="hover:opacity-60 cursor-pointer"
            >
              <GoPlus className="w-5 h-5" />
            </button>
            <button
              onClick={onResetZoom}
              title="Reset Zoom"
              className="hover:opacity-60 cursor-pointer"
            >
              <HiMiniMagnifyingGlass className="w-5 h-5" />
            </button>
            <button
              onClick={onZoomOut}
              title="Zoom Out"
              className="hover:opacity-60 cursor-pointer"
            >
              <AiOutlineMinus className="w-5 h-5" />
            </button>
          </div>
          {(saveStatus === "saving" || saveStatus === "idle") && (
            <GrInProgress
              className={`w-4 h-4 ${
                saveStatus === "saving" ? "text-yellow-500" : "text-gray-400"
              }`}
              title={saveStatus === "saving" ? "Saving" : "Idle"}
            />
          )}
          {saveStatus === "saved" && (
            <FaCheck className="w-4 h-4 text-green-500" title="Saved" />
          )}
        </div>

        <div className="flex flex-row items-center space-x-4">
          <button
            onClick={onDownload}
            title="Download File"
            className="hover:opacity-60 cursor-pointer"
          >
            <IoMdDownload className="w-5 h-5" />
          </button>
          <button
            onClick={onOpenNewTab}
            title="Open in New Tab"
            className="hover:opacity-60 cursor-pointer"
          >
            <OpenInNewWindowIcon className="w-5 h-5" />
          </button>
          <AdministrativeControls
            isOwner={isOwner}
            onUpload={onUpload}
            onImport={onImport}
            roomId={roomId}
          />
        </div>
      </div>
    </main>
  )
}

export { RoomToolbar }
