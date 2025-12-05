"use client"
import React from "react"
import Link from "next/link"
import { InfoCircledIcon } from "@radix-ui/react-icons"
import { GiDoor, GiExitDoor } from "react-icons/gi"
import { FaRegEye } from "react-icons/fa6"
import { FaUserEdit } from "react-icons/fa"
import { IoMdShare } from "react-icons/io"

interface RoomHeaderProps {
  roomName: string;
  onRename?: (newName: string) => void;
  isOwner?: boolean;
  ownerEmail?: string;
  onShare?: () => void;
  onInfo?: () => void;
}

const RoomHeader: React.FC<RoomHeaderProps> = ({ roomName, onRename, isOwner, ownerEmail, onShare, onInfo }) => {
  const [isEditing, setIsEditing] = React.useState(false)
  const [isExiting, setIsExiting] = React.useState(false)
  const [name, setName] = React.useState(roomName)

  React.useEffect(() => {
    setName(roomName)
  }, [roomName])

  const handleSubmit = () => {
    if (name !== roomName && name.trim() !== "") {
      onRename?.(name)
    } else {
      setName(roomName)
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit()
    }
  }
  return (
    <main className="h-auto border-t-[0.25px] border-opacity-10 flex flex-row px-4 py-2 justify-between align-baseline">
      <div className="flex flex-row items-center">
        {/* ExitOnHover rewritten to icon-switch on hover (not touch) */}
        <Link
          href="/"
          className="hover:opacity-60 cursor-pointer group"
          onMouseEnter={() => setIsExiting(true)}
          onMouseLeave={() => setIsExiting(false)}
        >
          {!isExiting ? (
            <GiDoor className="w-5 h-5 mr-2 text-gray-900 transition-all" />
          ) : (
            <GiExitDoor className="w-5 h-5 mr-2 text-gray-900 transition-all" />
          )}
        </Link>
        <div className="flex flex-row items-center">
          <div className="flex flex-col">
            {isEditing ? (
              <input
                autoFocus
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleSubmit}
                onKeyDown={handleKeyDown}
                className="text-lg bg-transparent border-b border-gray-400 focus:outline-none text-gray-900"
              />
            ) : (
              <h1
                className="text-lg cursor-pointer hover:opacity-80 text-gray-900 select-none"
                onDoubleClick={() => isOwner && setIsEditing(true)}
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
          className="opacity-40 hover:opacity-100 cursor-help ml-3 flex items-center"
          title={isOwner ? "You are the owner of this room" : `You are viewing ${ownerEmail || "another user"}'s room`}
        >
          {isOwner ? (
            <FaUserEdit className="w-4 h-4  text-gray-900" />
          ) : (
            <FaRegEye className="w-4 h-4 text-gray-900" />
          )}
        </div>
        <button
          onClick={onShare}
          className="text-gray-900 hover:opacity-60 transition-opacity cursor-pointer"
          title="Share"
        >
          <IoMdShare className="w-5 h-5" />
        </button>

        <button
          onClick={onInfo}
          className="text-gray-900 hover:opacity-60 transition-opacity cursor-pointer"
          title="Room Info"
        >
          <InfoCircledIcon className="w-4 h-4" />
        </button>
      </div>
    </main>
  )
}

export { RoomHeader }
