"use client"
import React, { useState } from "react"
import { IoIosLock } from "react-icons/io"
import supabaseService from "@/app/lib/services/supabase.service"

const AccessRequestModal: React.FC<{ roomId: string, onSuccess: () => void }> = ({ roomId, onSuccess }) => {
  const [code, setCode] = useState("")
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(false)

    const response = await supabaseService.verifyCode(roomId, code)
    if (response.success) {
      document.cookie = `room_access_${roomId}=${code}; path=/; max-age=${60*60*24*7}` // 1 week
      onSuccess()
    } else {
      setError(true)
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="flex flex-col space-y-6 w-full max-w-md p-8 text-center">
        <IoIosLock className="w-10 h-10 text-gray-900 mx-auto" />
        <h2 className="text-xl font-semibold text-gray-900">Access required</h2>
        <p className="text-gray-600">You do not have permission to view this room. Please enter an access code.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <input
            placeholder={error ? "Invalid token, try again" : "Enter access token"}
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if(error) setError(false)
            }}
            className={`p-3 border rounded text-sm outline-none transition-colors text-black ${
              error ? "border-red-500 ring-1 ring-red-500 placeholder-red-400" : "border-gray-300 focus:border-blue-500"
            }`}
          />
          <button 
            type="submit" 
            disabled={loading}
            className="p-3 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Verifying your tokens" : "Access room"}
          </button>
        </form>
        
        <div className="flex flex-col justify-center items-center text-sm text-gray-500">
          <span>or </span>
          <div className="flex flex-row justify-center items-center space-x-2"></div>
          <br />
          <button className="text-blue-600 hover:underline ml-1 cursor-pointer" onClick={() => alert("Contact the room owner directly.")}>
            Request access from the owner
          </button>
          {"-"}
          <button className="text-blue-600 hover:underline ml-1 cursor-pointer" onClick={() => alert("Contact the room owner directly.")}>
            Sign in
          </button>
        </div>
      </div>
    </div>
  )
}

export { AccessRequestModal }
