"use client"

import React, { useEffect, useState } from "react"
import { minimatch } from "minimatch"
import { IoMdClose } from "react-icons/io"
import { MdDelete } from "react-icons/md"

import supabaseService from "@/app/lib/supabase/supabase.service"

interface HiddenPatternsModalProps {
  roomId: string
  onClose: () => void
}

export const HiddenPatternsModal: React.FC<HiddenPatternsModalProps> = ({
  roomId,
  onClose,
}) => {
  const [state, setState] = useState<{
    patterns: any[]
    newPattern: string
    loading: boolean
    allFiles: any[]
  }>({
    patterns: [],
    newPattern: "",
    loading: false,
    allFiles: [],
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const fetchPatterns = async () => {
    updateState({ loading: true })
    const response = await supabaseService.fetchHiddenPatterns(roomId)
    if (response.success && response.data) {
      updateState({ patterns: response.data })
    }
    updateState({ loading: false })
  }

  const fetchFiles = async () => {
    const response = await supabaseService.fetchRoomContent(roomId)
      if (response.success && response.data) {
      updateState({
        allFiles: [...(response.data.files || []), ...(response.data.folders || [])],
      })
      }
  }

  useEffect(() => {
    fetchPatterns()
    fetchFiles()
  }, [roomId])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!state.newPattern.trim()) return

    const sanitized = state.newPattern.trim()

    const response = await supabaseService.addHiddenPattern(roomId, sanitized)
    if (response.success) {
      updateState({ newPattern: "" })
      fetchPatterns()
    } else {
      alert(response.error)
    }
  }

  const handleSuggestionClick = (filename: string) => {
    updateState({ newPattern: filename })
  }

  const handleDelete = async (pattern: string) => {
    const response = await supabaseService.deleteHiddenPattern(roomId, pattern)
    if (response.success) {
      updateState({
        patterns: state.patterns.filter((p) => p.id !== pattern),
      })
    } else {
      alert("Failed to delete pattern")
    }
  }

  const getMatchCount = (pattern: string) => {
    return state.allFiles.filter((f) => {
      const name = f.filename || f.name
      return minimatch(name, pattern)
    }).length
  }

  const suggestions = state.allFiles
    .slice(0, 5)
    .map((f) => f.filename || f.name)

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
          <h2 className="text-xl font-semibold text-gray-900">
            Hidden file patterns
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Files matching these glob patterns will be hidden from viewers. Only you
          (the owner) can see them.
        </p>

        <form onSubmit={handleAdd} className="flex flex-col space-y-2 mb-6">
          <div className="flex flex-row space-x-2">
            <input
                type="text"
                placeholder="Enter glob pattern (e.g. *.env)"
              value={state.newPattern}
              onChange={(e) => updateState({ newPattern: e.target.value })}
              className="flex-1 p-2 border border-gray-300 rounded text-sm 
              outline-none focus:border-blue-500 text-black"
            />
            <button 
                type="submit" 
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded 
              hover:bg-blue-700 font-medium disabled:opacity-50"
              disabled={!state.newPattern.trim()}
            >
                Add
            </button>
          </div>
          
          {state.allFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                  {suggestions.map((name, idx) => (
                      <button 
                        key={idx}
                        type="button"
                        onClick={() => handleSuggestionClick(name)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 
                  px-2 py-1 rounded transition-colors"
                      >
                          {name}
                      </button>
                  ))}
              </div>
          )}
        </form>

        <div className="space-y-2 max-h-60 overflow-y-auto">
          {state.loading && state.patterns.length === 0 && (
            <p className="text-center text-sm text-gray-400">Loading...</p>
          )}
          {!state.loading && state.patterns.length === 0 && (
            <p
              className="text-center text-sm text-gray-400 py-4 border border-dashed 
              border-gray-200 rounded"
            >
              No patterns set. All files are visible.
            </p>
          )}
          
          {state.patterns.map((p) => {
            const count = getMatchCount(p.pattern)
            return (
              <div
                key={p.id}
                className="flex justify-between items-center p-3 bg-gray-50 
                rounded border border-gray-100"
              >
                <div className="flex flex-col">
                  <code className="text-sm font-mono text-gray-800">
                    {p.pattern}
                  </code>
                </div>
                <div className="flex items-center space-x-3">
                  <span
                    className="text-xs text-gray-500"
                    title={`${count} files currently match this pattern`}
                  >
                    {count} match{count !== 1 && "es"}
                    </span>
                    <button 
                        onClick={() => handleDelete(p.id)}
                    className="text-gray-400 hover:text-red-600 
                    transition-colors p-1"
                        title="Remove pattern"
                    >
                        <MdDelete className="w-4 h-4" />
                    </button>
                </div>
                </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
