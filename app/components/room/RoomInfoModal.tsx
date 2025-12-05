"use client"

import React from "react"
import { IoMdClose } from "react-icons/io"

interface RoomInfoModalProps {
  room: any
  onClose: () => void
  ownerEmail?: string
}

const RoomInfoModal: React.FC<RoomInfoModalProps> = ({
  room,
  onClose,
  ownerEmail,
}) => {
  if (!room) return null

  const metadata = [
    { label: "Room name", value: room.title },
    { label: "Room ID", value: room.id },
    { label: "Owner", value: ownerEmail || "Unknown" },
    {
      label: "Creation date",
      value: new Date(room.created_at).toLocaleString(),
    },
    {
      label: "Last modification",
      value: new Date(room.updated_at).toLocaleString(),
    },
    { label: "Visibility", value: room.visibility },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-in 
      fade-in duration-200"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative bg-white rounded-xs shadow-xl w-full max-w-md 
        overflow-hidden p-6 m-4"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Metadata</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>
        <div className="flex flex-col border border-gray-200 rounded-xs ">
          {metadata.map((item, index) => (
            <div
              key={item.label}
              className={`flex justify-between items-center p-3 ${
                index !== metadata.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <span className="text-gray-500 text-sm font-medium">
                {item.label}
              </span>
              <span
                className="text-gray-900 text-sm text-right truncate ml-4 
                select-all"
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export { RoomInfoModal }
