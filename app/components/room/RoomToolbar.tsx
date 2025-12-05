"use client"

import React from "react"
import { OpenInNewWindowIcon } from "@radix-ui/react-icons"
import { AiOutlineMinus } from "react-icons/ai"
import { FaCheck } from "react-icons/fa6"
import { GoPlus } from "react-icons/go"
import { GrInProgress } from "react-icons/gr"
import { HiMiniMagnifyingGlass } from "react-icons/hi2"
import { IoMdDownload } from "react-icons/io"

import { useRoomStore } from "@/app/lib/store/roomStore"

interface RoomToolbarProps {
  onAddFolder?: () => void
  isOwner?: boolean
  roomId?: string
  onZoomIn?: () => void
  onZoomOut?: () => void
  onResetZoom?: () => void
  onDownload?: () => void
  onOpenNewTab?: () => void
  zoomEnabled?: boolean
}

const RoomToolbar: React.FC<RoomToolbarProps> = ({
  onAddFolder,
  isOwner = false,
  roomId,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onDownload,
  onOpenNewTab,
  zoomEnabled = true,
}) => {
  const { saveStatus } = useRoomStore()

  return (
    <main
      className="w-full h-10 border-b border-gray-200 flex flex-row 
      items-center px-4 justify-between 
      bg-[repeating-linear-gradient(45deg,_#ffffff_0px,_#ffffff_20px,_rgba(52,144,220,0.05)_20px,_rgba(52,144,220,0.05)_40px)]"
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
              className={`cursor-pointer ${
                !zoomEnabled
                  ? "opacity-30 pointer-events-none"
                  : "hover:opacity-60"
              }`}
              disabled={!zoomEnabled}
            >
              <GoPlus className="w-5 h-5" />
            </button>
            <button
              onClick={onResetZoom}
              title="Reset Zoom"
              className={`cursor-pointer ${
                !zoomEnabled
                  ? "opacity-30 pointer-events-none"
                  : "hover:opacity-60"
              }`}
              disabled={!zoomEnabled}
            >
              <HiMiniMagnifyingGlass className="w-5 h-5" />
            </button>
            <button
              onClick={onZoomOut}
              title="Zoom Out"
              className={`cursor-pointer ${
                !zoomEnabled
                  ? "opacity-30 pointer-events-none"
                  : "hover:opacity-60"
              }`}
              disabled={!zoomEnabled}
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
        </div>
      </div>
    </main>
  )
}

export { RoomToolbar }
