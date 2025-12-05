/**
 * @messy
 * TODO: API call is hardcoded in the component.
 * Move this logic to `supabase.service.ts` or a dedicated hook.
 */
"use client"
import React from "react"
import { PlusIcon } from "@radix-ui/react-icons"
import { useRouter } from "next/navigation"

const CreateRoomButton = () => {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  const create = async () => {
    setLoading(true)
    const response = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },  
    })
    const result = await response.json()

    if (!result.success) { 
      setLoading(false) 
      return 
    }
        
    router.push(`/rooms/${result.data.id}`)
  }

  return (
    <button 
      className="px-4 py-1.5 bg-blue-600 gap-x-1 text-white border-gray-100 border-[0.75px] border-opacity-10 rounded-sm items-center justify-center flex flex-row space-x-1 border hover:bg-blue-700 cursor-pointer"
      onClick={create}
      disabled={loading}
    >
      <PlusIcon className="w-4 h-4" />
      <span className={loading ? "opacity-60" : "text-md font-medium"}>Create new</span>
    </button>
  )
}

export { CreateRoomButton }

