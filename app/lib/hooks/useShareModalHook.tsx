import { useEffect, useState } from "react"
import supabaseService from "@/app/lib/supabase/supabase.service"

interface UseShareModalProps {
  roomId: string
  onClose: () => void
}

export const useShareModalHook = ({ roomId }: UseShareModalProps) => {
  const [state, setState] = useState<{
    email: string
    emailStatus: "idle" | "success" | "not_found" | "invited"
    users: string[]
    codes: any[]
    loading: boolean
    status: "idle" | "copied" | "revoked"
  }>({
    email: "",
    emailStatus: "idle",
    users: [],
    codes: [],
    loading: false,
    status: "idle",
  })

  const updateState = (updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }))
  }

  const fetchAccess = async () => {
    const response = await supabaseService.getRoomAccess(roomId)
    if (response.success && response.data) {
      updateState({
        users: response.data.users,
        codes: response.data.codes,
      })
    }
  }

  useEffect(() => {
    fetchAccess()
  }, [roomId])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!state.email) return

    const res = await fetch("/api/invite", {
      method: "POST",
      body: JSON.stringify({ email: state.email, roomId }),
    })
    const data = await res.json()

    if (res.ok) {
      if (data.status === "granted") {
        updateState({ emailStatus: "success" })
        fetchAccess()
      } else if (data.status === "invited") {
        updateState({ emailStatus: "invited" })
        fetchAccess()
      }
      updateState({ email: "" })
    } else {
      alert(data.error || "Failed to invite")
    }

    setTimeout(() => updateState({ emailStatus: "idle" }), 3000)
  }

  const handleRemoveUser = async (emailToRemove: string) => {
    if (!confirm(`Remove access for ${emailToRemove}?`)) return

    const response = await supabaseService.removeUserAccess(
      roomId,
      emailToRemove
    )
    if (response.success) {
      updateState({
        users: state.users.filter((u) => u !== emailToRemove),
      })
    } else {
      alert("Failed to remove user: " + response.error)
    }
  }

  const generateCode = async () => {
    updateState({ loading: true })
    const response = await supabaseService.generateCode(roomId)
    if (response.success) {
      fetchAccess()
    }
    updateState({ loading: false })
  }

  const handleRevoke = async (codeId: string) => {
    if (
      !confirm("Are you sure you want to revoke this code? It will no longer work.")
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

  return {
    state,
    updateState,
    handleInvite,
    handleRemoveUser,
    generateCode,
    handleRevoke,
    handleCopy,
    truncateCode,
  }
}

