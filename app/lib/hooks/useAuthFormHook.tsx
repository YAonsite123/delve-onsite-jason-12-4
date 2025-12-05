import { useState } from "react"
import { useRouter } from "next/navigation"
import supabase_client from "@/app/lib/supabase/client"

export const useAuthFormHook = () => {
  const [state, setState] = useState({
    email: "",
    password: "",
    loading: false,
    signedUp: false
  })
  
  const router = useRouter()

  const updateState = (updates: Partial<typeof state>) => {
    setState(prev => ({ ...prev, ...updates }))
  }

  const handleGoogleLogin = async () => {
    updateState({ loading: true })
    const { error } = await supabase_client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    })
    
    if (error) {
      alert(error.message)
      updateState({ loading: false })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    updateState({ loading: true })
      
    let error
      
    if (state.signedUp) {
      const res = await supabase_client.auth.signUp({ 
        email: state.email, 
        password: state.password,
        options: {
          emailRedirectTo: `${window.location.origin}/callback`
        }
      })
      error = res.error
      if (!error) {
        alert("Check your email to confirm your account!")
      }
    } else {
      const res = await supabase_client.auth.signInWithPassword({ 
        email: state.email, 
        password: state.password 
      })
      error = res.error
      if (!error) {
        router.push("/")
        router.refresh()
      }
    }

    if (error) alert(error.message)
    updateState({ loading: false })
  }

  return {
    state,
    updateState,
    handleGoogleLogin,
    handleSubmit
  }
}

