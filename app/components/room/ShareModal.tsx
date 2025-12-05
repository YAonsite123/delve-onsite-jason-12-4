"use client"
import React, { useState, useEffect } from "react"
import { IoMdClose } from "react-icons/io"
import { FaLink } from "react-icons/fa6";
import supabaseService from "@/app/lib/services/supabase.service"

interface ShareModalProps {
  roomId: string;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ roomId, onClose }) => {
  const [email, setEmail] = useState("")
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "not_found">("idle")
  const [users, setUsers] = useState<string[]>([])
  const [codes, setCodes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchAccess = async () => {
    const response = await supabaseService.getRoomAccess(roomId)
    if (response.success && response.data) {
      setUsers(response.data.users)
      setCodes(response.data.codes)
    }
  }

  useEffect(() => {
    fetchAccess()
  }, [roomId])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    const response = await supabaseService.grantAccessByEmail(roomId, email)
    if (response.success) {
      setEmailStatus("success")
      setEmail("")
      fetchAccess()
    } else if (response.error === "User not found") {
      setEmailStatus("not_found")
    } else {
      alert(response.error)
    }
    
    setTimeout(() => setEmailStatus("idle"), 3000)
  }

  const generateCode = async () => {
    setLoading(true)
    const response = await supabaseService.generateCode(roomId)
    if (response.success) {
      fetchAccess()
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Share</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Email Invite */}
          <form onSubmit={handleInvite}>
            <input
              type="email"
              placeholder="Add people through email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full p-3 border rounded text-black outline-none transition-colors ${
                emailStatus === "success" 
                  ? "border-green-500 ring-1 ring-green-500" 
                  : emailStatus === "not_found" 
                    ? "border-yellow-500 ring-1 ring-yellow-500" 
                    : "border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              }`}
            />
          </form>

          {/* People with access */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">People with access</h3>
            <div className="space-y-3 max-h-40 overflow-y-auto">
              {/* Owner (Placeholder) */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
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
                <div key={userEmail} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 text-xs">
                    {userEmail[0].toUpperCase()}
                  </div>
                  <p className="text-sm text-gray-900">{userEmail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Codes with access */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-medium text-gray-700">Codes with access</h3>
              <button 
                onClick={generateCode}
                disabled={loading}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                + Generate new code
              </button>
            </div>
            
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {codes.length === 0 && <p className="text-sm text-gray-400 italic">No active codes</p>}
              {codes.map((code) => (
                <div key={code.id} className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                  <code className="text-sm font-mono text-gray-800 tracking-wide">{code.code}</code>
                  <button 
                    onClick={() => navigator.clipboard.writeText(code.code)}
                    className="text-gray-400 hover:text-gray-600"
                    title="Copy code"
                  >
                    <FaLink />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-between items-center">
          <button
            onClick={() => {
                const url = window.location.origin + "/share/rooms/" + roomId;
                navigator.clipboard.writeText(url);
            }}
            className="text-blue-600 hover:underline cursor-pointer text-sm font-medium flex items-center"
          >
            <FaLink className="mr-2" /> Copy share link
          </button>

          <button 
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
          >
                Done
          </button>
        </div>
      </div>
    </div>
  )
}

export { ShareModal }
