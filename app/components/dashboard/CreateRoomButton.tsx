"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { PlusIcon } from "@radix-ui/react-icons"
import supabaseService from "@/app/lib/supabase/supabase.service"

const CreateRoomButton = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const create = async () => {
    setLoading(true)
    const response = await supabaseService.createNewRoom()
    const result = response

    if (!result.success || !result.data) {
      setLoading(false) 
      return 
    }
        
    router.push(`/rooms/${result.data.id}`)
  }

  return (
    <button 
      className="px-4 py-1.5 bg-blue-600 gap-x-1 text-white border-gray-100 
      border-[0.75px] border-opacity-10 rounded-sm items-center justify-center 
      flex flex-row space-x-1 border hover:bg-blue-700 cursor-pointer"
      onClick={create}
      disabled={loading}
    >
      <PlusIcon className="w-4 h-4" />
      <span className={loading ? "opacity-60" : "text-md font-medium"}>
        Create new
      </span>
    </button>
  )
}

export { CreateRoomButton }
