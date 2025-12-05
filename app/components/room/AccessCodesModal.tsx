"use client"

import React, { useEffect, useState } from "react"
import { FaLink } from "react-icons/fa6"
import { IoMdClose } from "react-icons/io"
import { ShadowNoneIcon } from "@radix-ui/react-icons" 

import supabaseService from "@/app/lib/supabase/supabase.service"

interface AccessCodesModalProps {
  roomId: string
  onClose: () => void
}

export const AccessCodesModal: React.FC<AccessCodesModalProps> = ({
  roomId,
  onClose,
}) => {
  const [state, setState] = useState<{
    codes: any[]
    loading: boolean
    status: "idle" | "copied" | "revoked"
  }>({
    codes: [],
    loading: false,
    status: "idle",
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const fetchCodes = async () => {
    updateState({ loading: true })
    const response = await supabaseService.getRoomAccess(roomId)
    if (response.success && response.data) {
      updateState({ codes: response.data.codes })
    }
    updateState({ loading: false })
  }

  useEffect(() => {
    fetchCodes()
  }, [roomId])

  const handleRevoke = async (codeId: string) => {
    if (
      !confirm(
        "Are you sure you want to revoke this code? It will no longer work."
      )
    )
      return
    
    const response = await supabaseService.revokeCode(codeId)
    if (response.success) {
      updateState({
        codes: state.codes.filter((c) => c.id !== codeId),
        status: "revoked",
      })
      setTimeout(() => updateState({ status: "idle" }), 2000)
    } else {
      alert("Failed to revoke code")
    }
  }

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code)
    updateState({ status: "copied" })
    setTimeout(() => updateState({ status: "idle" }), 2000)
  }

  const truncateCode = (code: string) => {
    if (code.length <= 10) return code
    const mid = Math.floor(code.length / 2)
    const start = code.slice(0, mid - 2)
    const end = code.slice(mid + 2)
    return `${start}....${end}`
  }

  const generateNewCode = async () => {
    const response = await supabaseService.generateCode(roomId)
      if (response.success) {
      fetchCodes()
      }
  }

  const { codes, loading, status } = state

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
        className="relative bg-white rounded-lg shadow-xl w-full max-w-md 
        overflow-hidden p-6 m-4"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Access codes</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center mb-2">
             <span className="text-sm text-gray-500">Active codes</span>
             <button 
                onClick={generateNewCode}
                className="text-xs text-blue-600 hover:underline font-medium"
             >
                + Generate new
             </button>
          </div>

          {loading && codes.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-sm">
              Loading...
            </div>
          ) : codes.length === 0 ? (
            <div
              className="text-center py-8 text-gray-400 text-sm bg-gray-50 
              rounded-md border border-dashed border-gray-200"
            >
                 No active access codes found.
             </div>
          ) : (
             <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {codes.map((code) => (
                <div
                  key={code.id}
                  className="flex justify-between items-center p-3 bg-gray-50 
                  rounded border border-gray-100 hover:border-gray-300 
                  transition-colors"
                >
                    <div className="flex flex-col">
                    <code
                      className="text-sm font-mono text-gray-900 font-semibold 
                      tracking-wide"
                      title={code.code}
                    >
                            {truncateCode(code.code)}
                        </code>
                        <span className="text-[10px] text-gray-400 uppercase">
                            Created {new Date(code.created_at).toLocaleDateString()}
                        </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleCopy(code.code)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 
                      hover:bg-blue-50 rounded-md transition-colors"
                        title="Copy code"
                      >
                        <FaLink className="w-4 h-4 text-blue-500" />
                      </button>
                      <button 
                        onClick={() => handleRevoke(code.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 
                      hover:bg-red-50 rounded-md transition-colors"
                        title="Revoke code"
                      >
                        <ShadowNoneIcon className="w-4 h-4 text-red-500" /> 
                      </button>
                    </div>
                  </div>
                ))}
             </div>
          )}
          
          {status === "copied" && (
            <div
              className="text-xs text-green-600 text-center mt-2 font-medium 
              animate-pulse"
            >
                  Code copied to clipboard!
              </div>
          )}
        </div>
      </div>
    </div>
  )
}
