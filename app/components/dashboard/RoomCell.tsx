"use client"
import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SlOptionsVertical } from "react-icons/sl"
import { MdDelete, MdEdit } from "react-icons/md"
import { FaRegStar, FaStar } from "react-icons/fa";
import { formatSmartDate } from "@/app/lib/utils/date"

interface Props {
  name: string;
  id: string;
  modified_datetime: string;
  type?: "owner" | "viewer";
  onDelete?: (id: string) => void;
  onRename?: (id: string, newName: string) => void;
  fileExtensions?: string[];
  isFavorited?: boolean;
  onToggleFavorite?: (id: string, isFavorite: boolean) => void;
}

const RoomCell: React.FC<Props> = ({
  name,
  id,
  modified_datetime,
  type = "owner",
  onDelete,
  onRename,
  fileExtensions = [],
  isFavorited = false,
  onToggleFavorite,
}) => {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [tempName, setTempName] = useState(name)

  useEffect(() => {
    setTempName(name)
  }, [name])

  const redirect = () => {
    if (!isRenaming) {
      router.push(`/rooms/${id}`)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this room?")) {
      onDelete?.(id)
    }
    setShowMenu(false)
  }

  const handleRenameClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsRenaming(true)
    setShowMenu(false)
  }

  const handleRenameSubmit = () => {
    if (tempName !== name && tempName.trim()) {
      onRename?.(id, tempName)
    }
    setIsRenaming(false)
  }

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleFavorite?.(id, isFavorited)
  }

  const uniqueExtensions = Array.from(new Set(fileExtensions))

  return (
    <div className="relative w-full">
      <main onClick={redirect} 
        className="w-full h-32 bg-gray-100 rounded-sm flex flex-row justify-between text-black p-4 hover:cursor-pointer hover:bg-gray-200 transition-colors border border-transparent hover:border-gray-300">
        <div className="flex flex-col justify-between h-full max-w-[80%]">
          <div className="flex flex-col w-full">
            {isRenaming ? (
              <input 
                autoFocus
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={() => handleRenameSubmit()}
                onKeyDown={(e) => {
                  if(e.key === 'Enter') handleRenameSubmit()
                  if(e.key === 'Escape') setIsRenaming(false)
                }}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-lg bg-white border border-blue-500 rounded px-1 outline-none w-full text-black"
              />
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleFavoriteClick}
                  className="hover:scale-110 transition-transform cursor-pointer"
                >
                   {isFavorited ? (
                     <FaStar className="w-4 h-4 text-yellow-500" />
                   ) : (
                     <FaRegStar className="w-4 h-4 text-gray-400 hover:text-yellow-500 transition-colors" />
                   )}
                </button>
                <h1 className="font-medium text-lg truncate">{name}</h1>
              </div>
            )}
                
            {!isRenaming && uniqueExtensions.length > 0 && (
              <span className="text-xs opacity-60 truncate mt-1">
                        contains ({uniqueExtensions.join(", ")})
              </span>
            )}
          </div>
          <span className="uppercase text-xs opacity-40">
            {type === "owner" ? "Last modified" : "Last viewed"} · {formatSmartDate(modified_datetime)}
          </span>
        </div>
        <div className="flex flex-col justify-start">
          <button 
            className="p-1 hover:bg-gray-300 rounded-md transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
          >
            <SlOptionsVertical className="w-4 h-4 opacity-60" />
          </button>
        </div>
      </main>
        
      {showMenu && (
        <div className="absolute right-2 top-10 bg-white shadow-xl border border-gray-200 z-20 py-1 w-32 rounded-md">
          <button 
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-gray-700"
            onClick={handleRenameClick}
          >
            <MdEdit className="mr-2" /> Rename
          </button>
          <button 
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-red-600"
            onClick={handleDelete}
          >
            <MdDelete className="mr-2" /> Delete
          </button>
        </div>
      )}
        
      {showMenu && (
        <div 
          className="fixed inset-0 z-10 cursor-default" 
          onClick={(e) => {
            e.stopPropagation() 
            setShowMenu(false)
          }} 
        />
      )}
    </div>
  )
}

export { RoomCell }
