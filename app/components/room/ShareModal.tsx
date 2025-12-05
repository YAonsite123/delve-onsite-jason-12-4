"use client"

import React from "react"
import { FaLink } from "react-icons/fa6"
import { IoMdClose } from "react-icons/io"
import { IoPersonRemoveSharp } from "react-icons/io5"
import { ShadowNoneIcon } from "@radix-ui/react-icons" 

import { useShareModalHook } from "@/app/lib/hooks/useShareModalHook"

interface ShareModalProps {
  roomId: string
  onClose: () => void
}

const ShareModal: React.FC<ShareModalProps> = ({ roomId, onClose }) => {
  const {
    state,
    updateState,
    handleInvite,
    handleRemoveUser,
    generateCode,
    handleRevoke,
    handleCopy,
    truncateCode,
  } = useShareModalHook({ roomId, onClose })

  const { email, emailStatus, users, codes, loading, status } = state

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div
        className="relative bg-white rounded-lg shadow-xl w-full max-w-md 
        overflow-hidden animate-in fade-in zoom-in duration-200 p-6"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Share</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleInvite}>
            <input
              type="email"
              placeholder="Add people through email"
              value={email}
              onChange={(e) => updateState({ email: e.target.value })}
              className={`w-full p-3 border rounded text-black outline-none 
              transition-colors ${
                emailStatus === "success" 
                  ? "border-green-500 ring-1 ring-green-500" 
                  : emailStatus === "invited"
                    ? "border-blue-500 ring-1 ring-blue-500"
                    : emailStatus === "not_found" 
                      ? "border-yellow-500 ring-1 ring-yellow-500" 
                      : "border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              }`}
            />
          </form>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              People with access
            </h3>
            <div className="space-y-3 max-h-40 overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-8 h-8 bg-purple-600 rounded-full flex 
                    items-center justify-center text-white text-sm font-medium"
                  >
                    ME
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">You</p>
                    <p className="text-xs text-gray-500">Owner</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">Owner</span>
              </div>

              {users.map((userEmail) => (
                <div
                  key={userEmail}
                  className="flex items-center justify-between p-1 
                  hover:bg-gray-50 rounded"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-8 h-8 bg-gray-200 rounded-full flex 
                      items-center justify-center text-gray-600 text-xs"
                    >
                      {userEmail[0].toUpperCase()}
                    </div>
                    <p className="text-sm text-gray-900">{userEmail}</p>
                  </div>
                  <button 
                        onClick={() => handleRemoveUser(userEmail)}
                    className="text-gray-400 hover:text-red-600 
                    transition-colors p-1"
                        title="Remove access"
                    >
                        <IoPersonRemoveSharp className="w-4 h-4" />
                    </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-medium text-gray-700">
                Codes with access
              </h3>
              <button 
                onClick={generateCode}
                disabled={loading}
                className="text-xs text-blue-600 hover:text-blue-700 
                font-medium"
              >
                + Generate new code
              </button>
            </div>
            
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {codes.length === 0 && (
                <p className="text-sm text-gray-400 italic">No active codes</p>
              )}
              {codes.map((code) => (
                <div
                  key={code.id}
                  className="flex justify-between items-center p-2 bg-gray-50 
                  rounded border border-gray-100"
                >
                  <code
                    className="text-sm font-mono text-gray-800 tracking-wide"
                    title={code.code}
                  >
                      {truncateCode(code.code)}
                  </code>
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
          </div>
          
          {status === "copied" && (
            <div
              className="text-xs text-green-600 text-center mt-2 font-medium 
              animate-pulse"
            >
                  Code copied to clipboard!
              </div>
          )}
        </div>
        
        <div className="mt-6 flex justify-between items-center">
          <button
            onClick={() => {
              const url = window.location.origin + "/rooms/" + roomId
              navigator.clipboard.writeText(url)
              updateState({ status: "copied" })
              setTimeout(() => updateState({ status: "idle" }), 2000)
            }}
            className="text-blue-600 hover:underline cursor-pointer text-sm 
            font-medium flex items-center"
          >
            <FaLink className="mr-2" /> Copy share link
          </button>

          <button 
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded 
            hover:bg-blue-700 font-medium"
          >
                Done
          </button>
        </div>
      </div>
    </div>
  )
}

export { ShareModal }
