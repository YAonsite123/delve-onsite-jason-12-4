"use client"

import {
  ActivityLogIcon,
  ArrowRightIcon,
} from "@radix-ui/react-icons"
import { motion } from "framer-motion"
import {
  FaCheckCircle,
  FaCloudUploadAlt,
  FaInfoCircle,
  FaKey,
  FaRegStar,
  FaStar,
  FaTimesCircle,
} from "react-icons/fa"
import { MdDelete, MdEdit } from "react-icons/md"
import { SlOptionsVertical } from "react-icons/sl"

import { AccessCodesModal } from "../room/AccessCodesModal"
import { CellInfoModal } from "./CellInfoModal"

import {
  useRoomCellHook,
  UseRoomCellProps,
} from "@/app/lib/hooks/useRoomCellHook"
import { formatSmartDate } from "@/app/lib/utils/date"
import { renderFileIcon } from "@/app/lib/utils/file-helper"

interface RoomCellProps extends UseRoomCellProps {
  type?: "owner" | "viewer"
  ownerEmail?: string
  modified_datetime: string
}

const RoomCell: React.FC<RoomCellProps> = ({
    name,
    id,
    modified_datetime,
    type = "owner",
    onDelete,
    onRename,
    onUpdateDescription,
    description,
    fileExtensions = [],
    files = [],
    isFavorited = false,
    onToggleFavorite,
    ownerEmail,
}) => {
  const {
    state,
    updateState,
    effectiveFiles,
    uniqueExtensions,
    mostFrequentExt,
    languageName,
    redirect,
    handleDelete,
    handleRenameClick,
    handleRenameSubmit,
    handleDescriptionSubmit,
    handleFavoriteClick,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
  } = useRoomCellHook({
    name,
    id,
    description,
    files,
    fileExtensions,
    isFavorited,
    onRename,
    onUpdateDescription,
    onDelete,
    onToggleFavorite,
  })

  const {
    showMenu,
    renaming,
    editingDescription,
    tempName,
    tempDescription,
    showAccessCodes,
    showInfo,
    dragState,
    isHovered,
  } = state

    return (
        <div 
            className="relative w-full"
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
      {dragState !== "idle" && (
        <div
          className={`absolute inset-0 z-50 rounded-xs backdrop-blur-sm flex 
          flex-col items-center justify-center transition-colors duration-200 
          pointer-events-none
          ${
            dragState === "dragging"
              ? "bg-blue-50/90 border-2 border-blue-500 border-dashed"
              : ""
          }
          ${dragState === "uploading" ? "bg-blue-50/90" : ""}
          ${
            dragState === "success"
              ? "bg-green-50/90 border-2 border-green-500"
              : ""
          }
          ${
            dragState === "error"
              ? "bg-red-50/90 border-2 border-red-500"
              : ""
          }
        `}
        >
          {dragState === "dragging" && (
                        <>
                            <FaCloudUploadAlt className="w-12 h-12 text-blue-500 mb-2" />
                            <p className="text-blue-600 font-medium">Drop to upload</p>
                        </>
                    )}
          {dragState === "uploading" && (
                        <>
              <div
                className="animate-spin rounded-full h-12 w-12 border-b-2 
                border-blue-500 mb-2"
              />
                            <p className="text-blue-600 font-medium">Uploading...</p>
                        </>
                    )}
          {dragState === "success" && (
                        <>
                            <FaCheckCircle className="w-12 h-12 text-green-500 mb-2" />
                            <p className="text-green-600 font-medium">Uploaded!</p>
                        </>
                    )}
          {dragState === "error" && (
                        <>
                            <FaTimesCircle className="w-12 h-12 text-red-500 mb-2" />
                            <p className="text-red-600 font-medium">Upload failed</p>
                        </>
                    )}
                </div>
            )}
      <main
        onClick={redirect}
        onMouseEnter={() => updateState({ isHovered: true })}
        onMouseLeave={() => updateState({ isHovered: false })}
        className="w-full h-32 rounded-xs flex flex-col border-[0.1px] 
        border-black/20 justify-between text-black p-4 hover:cursor-pointer 
        hover:bg-gray-200 transition-colors hover:border-gray-300 relative 
        overflow-hidden"
      >
                <div className="flex flex-row justify-between w-full">
          {renaming ? (
                        <input
                            autoFocus
                            value={tempName}
              onChange={(e) => updateState({ tempName: e.target.value })}
              onBlur={handleRenameSubmit}
                            onKeyDown={(e) => {
                if (e.key === "Enter") handleRenameSubmit()
                if (e.key === "Escape") updateState({ renaming: false })
                            }}
                            onClick={(e) => e.stopPropagation()}
              className="font-medium text-lg bg-white border border-blue-500 
              rounded px-1 outline-none w-full text-black"
                        />
                    ) : (
            <h1
              className="font-medium text-lg truncate max-w-[85%] flex 
              items-center relative"
            >
                            <motion.div
                                className="text-gray-400 inline-flex flex-shrink-0"
                                initial={{ opacity: 0, x: -10, width: 0, marginRight: 0 }}
                                animate={{ 
                                    opacity: isHovered ? 1 : 0, 
                                    x: isHovered ? 0 : -10,
                                    width: isHovered ? 16 : 0,
                  marginRight: isHovered ? 8 : 0,
                                }}
                                transition={{ 
                                    opacity: { duration: 0.2 },
                                    x: { duration: 0.2 },
                                    width: { duration: 0.2 },
                  marginRight: { duration: 0.2 },
                                }}
                            >
                                <ArrowRightIcon className="w-4 h-4 font-bold mt-1 min-w-[16px]" />
                            </motion.div>
              <span className="" title={name}>
                {name}
              </span>
                        </h1>
                    )}
                    
                    <div className="flex flex-row items-start space-x-2">
                         <button
                            onClick={handleFavoriteClick}
                            className="hover:scale-110 transition-transform cursor-pointer"
                        >
                            {isFavorited ? (
                                <FaStar className="w-4 h-4 text-yellow-500" />
                            ) : (
                <FaRegStar
                  className="w-4 h-4 text-gray-400 hover:text-yellow-500 
                  transition-colors"
                />
                            )}
                        </button>
                        <button
                            className="hover:bg-gray-300 rounded-md transition-colors"
                            onClick={(e) => {
                                e.stopPropagation()
                updateState({ showMenu: !showMenu })
                            }}
                        >
                            <SlOptionsVertical className="w-4 h-4 opacity-60" />
                        </button>
                    </div>
                </div>

        {!renaming && (
                    <div className="w-full mt-1 min-h-[1.5em]">
            {editingDescription ? (
                            <input
                                autoFocus
                                value={tempDescription}
                onChange={(e) => updateState({ tempDescription: e.target.value })}
                                onBlur={handleDescriptionSubmit}
                                onKeyDown={(e) => {
                  if (e.key === "Enter") handleDescriptionSubmit()
                  if (e.key === "Escape")
                    updateState({ editingDescription: false })
                                }}
                                onClick={(e) => e.stopPropagation()}
                className="text-xs opacity-60 w-full bg-transparent border-b 
                border-black/20 outline-none p-0 text-black pointer-events-auto"
                                placeholder="Add a description..."
                            />
                        ) : description ? (
              <span
                className="text-xs opacity-60 truncate block"
                title={description}
              >
                                {description}
                            </span>
                        ) : (
                            <div className="flex flex-col">
                                {uniqueExtensions.length > 0 && (
                                    <span className="text-xs opacity-60 truncate block">
                                        contains ({uniqueExtensions.join(", ")})
                                    </span>
                                )}
                                {type === "viewer" && ownerEmail && (
                                    <span className="text-xs text-black/60 truncate block mt-0.5">
                                        Owned by {ownerEmail}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                )}

                <div className="flex flex-row justify-between items-end mt-auto w-full">
                    <span className="uppercase text-xs opacity-40">
            {type === "owner" ? "Last modified" : "Last viewed"} ·{" "}
            {formatSmartDate(modified_datetime)}
                    </span>
                    <div className="opacity-80" title={languageName}>
                        {renderFileIcon(mostFrequentExt)}
                    </div>
                </div>
            </main>

            {showMenu && (
        <div
          className="absolute right-2 top-10 bg-white shadow-xl border 
          border-gray-200 z-20 py-1 w-48 rounded-md"
        >
                    <button
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 
            flex items-center text-gray-700"
                        onClick={(e) => {
              e.stopPropagation()
              updateState({ showAccessCodes: true, showMenu: false })
                        }}
                    >
                        <FaKey className="mr-2 opacity-60" /> Manage access
                    </button>
                    <button
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 
            flex items-center text-gray-700"
                        onClick={(e) => {
              e.stopPropagation()
              updateState({ showInfo: true, showMenu: false })
                        }}
                    >
                        <FaInfoCircle className="mr-2 opacity-60" /> More information
                    </button>
                    {type === "owner" && (
                        <button
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 
              flex items-center text-gray-700"
                            onClick={(e) => {
                e.stopPropagation()
                updateState({ editingDescription: true, showMenu: false })
                            }}
                        >
              <ActivityLogIcon className="mr-2 opacity-60 w-3.5 h-3.5" /> Edit
              description
                        </button>
                    )}
          <div className="border-t border-gray-100 my-1" />
                    <button
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 
            flex items-center text-gray-700"
                        onClick={handleRenameClick}
                    >
                        <MdEdit className="mr-2 opacity-60" /> Rename
                    </button>
                    <button
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 
            flex items-center text-red-600"
                        onClick={handleDelete}
                    >
                        <MdDelete className="mr-2 opacity-80" /> Delete
                    </button>
                </div>
            )}

            {showMenu && (
                <div
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={(e) => {
                        e.stopPropagation()
            updateState({ showMenu: false })
                    }}
                />
            )}

      {showAccessCodes && (
        <AccessCodesModal
          roomId={id}
          onClose={() => updateState({ showAccessCodes: false })}
        />
      )}
      {showInfo && (
        <CellInfoModal
          roomName={name}
          files={effectiveFiles}
          onClose={() => updateState({ showInfo: false })}
        />
      )}
        </div>
    )
}

export { RoomCell }
