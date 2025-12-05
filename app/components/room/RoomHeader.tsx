"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { InfoCircledIcon } from "@radix-ui/react-icons"
import { FaRegEye, FaUserEdit } from "react-icons/fa"
import { GiDoor, GiExitDoor } from "react-icons/gi"
import { IoMdShare } from "react-icons/io"
import { AiOutlineFileExclamation } from "react-icons/ai"

import { HiddenPatternsModal } from "./HiddenPatternsModal"

interface RoomHeaderProps {
  roomName: string
  onRename?: (newName: string) => void
  isOwner?: boolean
  ownerEmail?: string
  onShare?: () => void
  onInfo?: () => void
  roomId?: string
}

const RoomHeader: React.FC<RoomHeaderProps> = ({
  roomName,
  onRename,
  isOwner,
  ownerEmail,
  onShare,
  onInfo,
  roomId,
}) => {
  const [state, setState] = useState({
    isEditing: false,
    isExiting: false,
    name: roomName,
    showHiddenPatterns: false,
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  useEffect(() => {
    updateState({ name: roomName })
  }, [roomName])

  const handleSubmit = () => {
    if (state.name !== roomName && state.name.trim() !== "") {
      onRename?.(state.name)
    } else {
      updateState({ name: roomName })
    }
    updateState({ isEditing: false })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit()
    }
  }
  return (
    <main
      className="h-auto border-t-[0.25px] border-opacity-10 flex flex-row px-4 
      py-2 justify-between align-baseline"
    >
      <div className="flex flex-row items-center">
        <Link
          href="/"
          className="hover:opacity-60 cursor-pointer group"
          onMouseEnter={() => updateState({ isExiting: true })}
          onMouseLeave={() => updateState({ isExiting: false })}
        >
          {!state.isExiting ? (
            <GiDoor className="w-5 h-5 mr-2 text-gray-900 transition-all" />
          ) : (
            <GiExitDoor className="w-5 h-5 mr-2 text-gray-900 transition-all" />
          )}
        </Link>
        <div className="flex flex-row items-center">
          <div className="flex flex-col">
            {state.isEditing ? (
              <input
                autoFocus
                type="text"
                value={state.name}
                onChange={(e) => updateState({ name: e.target.value })}
                onBlur={handleSubmit}
                onKeyDown={handleKeyDown}
                className="text-lg bg-transparent border-b border-gray-400 
                focus:outline-none text-gray-900"
              />
            ) : (
              <h1
                className="text-lg cursor-pointer hover:opacity-80 
                text-gray-900 select-none"
                onDoubleClick={() => isOwner && updateState({ isEditing: true })}
                title={isOwner ? "Double click to rename" : undefined}
              >
                {roomName || "..."}
              </h1>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-row space-x-4 items-center">
        <div
          className="opacity-40 hover:opacity-100 cursor-help ml-3 flex 
          items-center"
          title={
            isOwner
              ? "You are the owner of this room"
              : `You are viewing ${ownerEmail || "another user"}'s room`
          }
        >
          {isOwner ? (
            <FaUserEdit className="w-4 h-4  text-gray-900" />
          ) : (
            <FaRegEye className="w-4 h-4 text-gray-900" />
          )}
        </div>

        {isOwner && (
          <>
            <button
              onClick={() => updateState({ showHiddenPatterns: true })}
              title="Hidden File Patterns"
              className="text-gray-900 hover:opacity-60 transition-opacity 
              cursor-pointer"
            >
              <AiOutlineFileExclamation className="w-5 h-5" />
            </button>
            {state.showHiddenPatterns && roomId && (
              <HiddenPatternsModal
                roomId={roomId}
                onClose={() => updateState({ showHiddenPatterns: false })}
              />
            )}
          </>
        )}

        <button
          onClick={onShare}
          className="text-gray-900 hover:opacity-60 transition-opacity 
          cursor-pointer"
          title="Share"
        >
          <IoMdShare className="w-5 h-5" />
        </button>

        <button
          onClick={onInfo}
          className="text-gray-900 hover:opacity-60 transition-opacity 
          cursor-pointer"
          title="Room Info"
        >
          <InfoCircledIcon className="w-4 h-4" />
        </button>
      </div>
    </main>
  )
}

export { RoomHeader }
