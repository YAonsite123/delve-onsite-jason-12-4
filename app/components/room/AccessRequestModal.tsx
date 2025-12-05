"use client"

import React, { useState } from "react"
import { IoIosLock } from "react-icons/io"

import supabaseService from "@/app/lib/supabase/supabase.service"

const AccessRequestModal: React.FC<{
  roomId: string
  onSuccess: () => void
}> = ({ roomId, onSuccess }) => {
  const [state, setState] = useState({
    code: "",
    error: false,
    loading: false,
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    updateState({ loading: true, error: false })

    const response = await supabaseService.verifyCode(roomId, state.code)
    if (response.success) {
      document.cookie = `room_access_${roomId}=${state.code}; path=/; max-age=${
        60 * 60 * 24 * 7
      }` // 1 week
      onSuccess()
    } else {
      updateState({ error: true })
    }
    updateState({ loading: false })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white"
    >
      <div className="flex flex-col space-y-6 w-full max-w-md p-8 text-center">
        <IoIosLock className="w-10 h-10 text-gray-900 mx-auto" />
        <h2 className="text-xl font-semibold text-gray-900">Access required</h2>
        <p className="text-gray-600">
          You do not have permission to view this room. Please enter an access
          code.
        </p>
        
        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <input
            placeholder={
              state.error ? "Invalid token, try again" : "Enter access token"
            }
            type="text"
            value={state.code}
            onChange={(e) => {
              updateState({ code: e.target.value })
              if (state.error) updateState({ error: false })
            }}
            className={`p-3 border rounded text-sm outline-none transition-colors 
            text-black ${
              state.error
                ? "border-red-500 ring-1 ring-red-500 placeholder-red-400"
                : "border-gray-300 focus:border-blue-500"
            }`}
          />
          <button 
            type="submit" 
            disabled={state.loading}
            className="p-3 bg-blue-600 text-white rounded font-medium 
            hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {state.loading ? "Verifying your tokens" : "Access room"}
          </button>
        </form>
        
        <div
          className="flex flex-col justify-center items-center text-sm 
          text-gray-500"
        >
          <span>or </span>
          <div
            className="flex flex-row justify-center items-center space-x-2"
          />
          <br />
          <button
            className="text-blue-600 hover:underline ml-1 cursor-pointer"
            onClick={() => alert("Contact the room owner directly.")}
          >
            Request access from the owner
          </button>
          {"-"}
          <button
            className="text-blue-600 hover:underline ml-1 cursor-pointer"
            onClick={() => alert("Contact the room owner directly.")}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  )
}

export { AccessRequestModal }
