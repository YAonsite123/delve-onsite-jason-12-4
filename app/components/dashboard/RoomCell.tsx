/**
 * @deprecated / @messy
 * TODO: This component handles too many responsibilities (display, navigation, editing, context menu, drag-and-drop).
 * Consider extracting:
 * - Context Menu logic
 * - Inline Editing logic
 * - Drag and Drop logic (into a hook or wrapper)
 */
"use client"
import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SlOptionsVertical } from "react-icons/sl"
import { MdDelete, MdEdit } from "react-icons/md"
import { FaRegStar, FaStar, FaKey, FaInfoCircle } from "react-icons/fa";
import { ActivityLogIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import { IoDocumentTextSharp } from "react-icons/io5";
import { formatSmartDate } from "@/app/lib/utils/date"
import { AccessCodesModal } from "../room/AccessCodesModal";
import { CellInfoModal } from "./CellInfoModal";
import { motion } from "framer-motion";
import { getMostFrequentExtension, getLanguageName, renderFileIcon } from "@/app/lib/utils/file-helper";
import supabaseService from "@/app/lib/services/supabase.service";
import { FaCheckCircle, FaTimesCircle, FaCloudUploadAlt } from "react-icons/fa";

interface Props {
    name: string;
    id: string;
    modified_datetime: string;
    type?: "owner" | "viewer";
    onDelete?: (id: string) => void;
    onRename?: (id: string, newName: string) => void;
    onUpdateDescription?: (id: string, description: string) => void;
    description?: string;
    fileExtensions?: string[];
    files?: { extension: string; size_bytes?: number }[];
    isFavorited?: boolean;
    onToggleFavorite?: (id: string, isFavorite: boolean) => void;
    ownerEmail?: string;
}

const RoomCell: React.FC<Props> = ({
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
    const router = useRouter()
    const [showMenu, setShowMenu] = useState(false)
    const [isRenaming, setIsRenaming] = useState(false)
    const [isEditingDescription, setIsEditingDescription] = useState(false)
    const [tempName, setTempName] = useState(name)
    const [tempDescription, setTempDescription] = useState("")
    const [showAccessCodes, setShowAccessCodes] = useState(false)
    const [showInfo, setShowInfo] = useState(false)
    const [dragState, setDragState] = useState<'idle' | 'dragging' | 'uploading' | 'success' | 'error'>('idle')

    useEffect(() => {
        setTempName(name)
    }, [name])

    useEffect(() => {
        setTempDescription(description || "")
    }, [description])

    const redirect = () => {
        if (!isRenaming && !isEditingDescription) {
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

    const handleDescriptionSubmit = () => {
        if (tempDescription !== description) {
            onUpdateDescription?.(id, tempDescription)
        }
        setIsEditingDescription(false)
    }

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        onToggleFavorite?.(id, isFavorited)
    }

    // Use provided files array if available, otherwise fall back to fileExtensions prop
    const effectiveFiles = files.length > 0 
        ? files 
        : fileExtensions.map(ext => ({ extension: ext }));
        
    const effectiveExtensions = effectiveFiles.map(f => f.extension);

    const uniqueExtensions = Array.from(new Set(effectiveExtensions))
    const mostFrequentExt = getMostFrequentExtension(effectiveExtensions);
    const languageName = getLanguageName(mostFrequentExt);

    const [isHovered, setIsHovered] = useState(false)

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (dragState === 'idle' || dragState === 'error' || dragState === 'success') {
            setDragState('dragging')
        }
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        // Only reset if we're leaving the main container and not entering a child
        if (e.currentTarget.contains(e.relatedTarget as Node)) return
        
        if (dragState === 'dragging') {
            setDragState('idle')
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
    }

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        
        if (dragState !== 'dragging') return
        
        const files = Array.from(e.dataTransfer.files)
        if (files.length === 0) {
            setDragState('idle')
            return
        }

        setDragState('uploading')

        try {
            // Upload all files
            const uploads = files.map(file => supabaseService.uploadFile(id, null, file))
            const results = await Promise.all(uploads)
            
            // Check if any failed
            const hasError = results.some(r => !r.success)
            
            if (hasError) {
                setDragState('error')
            } else {
                setDragState('success')
            }
        } catch (err) {
            console.error(err)
            setDragState('error')
        }

        // Reset after delay
        setTimeout(() => {
            setDragState('idle')
        }, 2000)
    }

    return (
        <div 
            className="relative w-full"
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {dragState !== 'idle' && (
                <div className={`absolute inset-0 z-50 rounded-xs backdrop-blur-sm flex flex-col items-center justify-center transition-colors duration-200 pointer-events-none
                    ${dragState === 'dragging' ? 'bg-blue-50/90 border-2 border-blue-500 border-dashed' : ''}
                    ${dragState === 'uploading' ? 'bg-blue-50/90' : ''}
                    ${dragState === 'success' ? 'bg-green-50/90 border-2 border-green-500' : ''}
                    ${dragState === 'error' ? 'bg-red-50/90 border-2 border-red-500' : ''}
                `}>
                    {dragState === 'dragging' && (
                        <>
                            <FaCloudUploadAlt className="w-12 h-12 text-blue-500 mb-2" />
                            <p className="text-blue-600 font-medium">Drop to upload</p>
                        </>
                    )}
                    {dragState === 'uploading' && (
                        <>
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-2"></div>
                            <p className="text-blue-600 font-medium">Uploading...</p>
                        </>
                    )}
                    {dragState === 'success' && (
                        <>
                            <FaCheckCircle className="w-12 h-12 text-green-500 mb-2" />
                            <p className="text-green-600 font-medium">Uploaded!</p>
                        </>
                    )}
                    {dragState === 'error' && (
                        <>
                            <FaTimesCircle className="w-12 h-12 text-red-500 mb-2" />
                            <p className="text-red-600 font-medium">Upload failed</p>
                        </>
                    )}
                </div>
            )}
            <main onClick={redirect}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="w-full h-32 rounded-xs flex flex-col border-[0.1px] border-black/20 justify-between text-black p-4 hover:cursor-pointer hover:bg-gray-200 transition-colors  hover:border-gray-300 relative overflow-hidden">

                <div className="flex flex-row justify-between w-full">
                    {isRenaming ? (
                        <input
                            autoFocus
                            value={tempName}
                            onChange={(e) => setTempName(e.target.value)}
                            onBlur={() => handleRenameSubmit()}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleRenameSubmit()
                                if (e.key === 'Escape') setIsRenaming(false)
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="font-medium text-lg bg-white border border-blue-500 rounded px-1 outline-none w-full text-black"
                        />
                    ) : (
                        <h1 className="font-medium text-lg truncate max-w-[85%] flex items-center relative">
                            <motion.div
                                className="text-gray-400 inline-flex flex-shrink-0"
                                initial={{ opacity: 0, x: -10, width: 0, marginRight: 0 }}
                                animate={{ 
                                    opacity: isHovered ? 1 : 0, 
                                    x: isHovered ? 0 : -10,
                                    width: isHovered ? 16 : 0,
                                    marginRight: isHovered ? 8 : 0
                                }}
                                transition={{ 
                                    opacity: { duration: 0.2 },
                                    x: { duration: 0.2 },
                                    width: { duration: 0.2 },
                                    marginRight: { duration: 0.2 }
                                }}
                            >
                                <ArrowRightIcon className="w-4 h-4 font-bold mt-1 min-w-[16px]" />
                            </motion.div>
                            <span className="" title={name}>{name}</span>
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
                                <FaRegStar className="w-4 h-4 text-gray-400 hover:text-yellow-500 transition-colors" />
                            )}
                        </button>
                        <button
                            className="hover:bg-gray-300 rounded-md transition-colors"
                            onClick={(e) => {
                                e.stopPropagation()
                                setShowMenu(!showMenu)
                            }}
                        >
                            <SlOptionsVertical className="w-4 h-4 opacity-60" />
                        </button>
                    </div>
                </div>

                {!isRenaming && (
                    <div className="w-full mt-1 min-h-[1.5em]">
                        {isEditingDescription ? (
                            <input
                                autoFocus
                                value={tempDescription}
                                onChange={(e) => setTempDescription(e.target.value)}
                                onBlur={handleDescriptionSubmit}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleDescriptionSubmit()
                                    if (e.key === 'Escape') setIsEditingDescription(false)
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs opacity-60 w-full bg-transparent border-b border-black/20 outline-none p-0 text-black pointer-events-auto"
                                placeholder="Add a description..."
                            />
                        ) : description ? (
                            <span className="text-xs opacity-60 truncate block" title={description}>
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
                        {type === "owner" ? "Last modified" : "Last viewed"} · {formatSmartDate(modified_datetime)}
                    </span>
                    <div className="opacity-80" title={languageName}>
                        {renderFileIcon(mostFrequentExt)}
                    </div>
                </div>
            </main>

            {showMenu && (
                <div className="absolute right-2 top-10 bg-white shadow-xl border border-gray-200 z-20 py-1 w-48 rounded-md">
                    <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-gray-700"
                        onClick={(e) => {
                             e.stopPropagation();
                             setShowAccessCodes(true);
                             setShowMenu(false);
                        }}
                    >
                        <FaKey className="mr-2 opacity-60" /> Manage access
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-gray-700"
                        onClick={(e) => {
                             e.stopPropagation();
                             setShowInfo(true);
                             setShowMenu(false);
                        }}
                    >
                        <FaInfoCircle className="mr-2 opacity-60" /> More information
                    </button>
                    {type === "owner" && (
                        <button
                            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-gray-700"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsEditingDescription(true);
                                setShowMenu(false);
                            }}
                        >
                            <ActivityLogIcon className="mr-2 opacity-60 w-3.5 h-3.5" /> Edit description
                        </button>
                    )}
                     <div className="border-t border-gray-100 my-1"></div>
                    <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-gray-700"
                        onClick={handleRenameClick}
                    >
                        <MdEdit className="mr-2 opacity-60" /> Rename
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center text-red-600"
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
                        setShowMenu(false)
                    }}
                />
            )}

            {showAccessCodes && <AccessCodesModal roomId={id} onClose={() => setShowAccessCodes(false)} />}
            {showInfo && <CellInfoModal roomName={name} files={effectiveFiles} onClose={() => setShowInfo(false)} />}
        </div>
    )
}


export { RoomCell }
