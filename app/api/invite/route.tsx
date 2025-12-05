import React from "react"
import { NextResponse } from "next/server"
import { Resend } from "resend"

import { EmailTemplate } from "@/app/lib/presets/email-template"
import { createClient } from "@/app/lib/supabase/server"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  try {
    const { email, roomId } = await request.json()
    const supabase = await createClient()

    // 1. Fetch Room Title
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("title")
      .eq("id", roomId)
      .single()
    
    if (roomError || !room) {
      console.error("Room Fetch Error:", roomError)
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const roomName = room.title
    const accessLink = `${new URL(request.url).origin}/rooms/${roomId}`

    // 2. Check if user exists
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .single()

    if (user) {
        // User exists -> Grant Access
        const { error: insertError } = await supabase
        .from("room_access")
        .insert({ room_id: roomId, user_id: user.id })
        
        if (insertError && !insertError.message.includes("duplicate key")) {
        console.error("Insert Access Error:", insertError)
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        )
        }

        // Send Email
        const { error: resendError } = await resend.emails.send({
        from: "Acme <onboarding@resend.dev>",
            to: [email],
        subject: "You have been invited to a room",
            react: <EmailTemplate roomName={roomName} accessLink={accessLink} />,
      })

        if (resendError) {
        console.error("Resend Error (Granted):", resendError)
        return NextResponse.json(
          { error: "Failed to send email" },
          { status: 500 }
        )
        }

      return NextResponse.json({ status: "granted" })
    } else {
        // User does not exist -> Invite Only
        // Insert into invitations
        const { error: inviteError } = await supabase
        .from("invitations")
        .insert({ room_id: roomId, email: email })
            
        if (inviteError && !inviteError.message.includes("duplicate key")) {
        console.error("Invite Insert Error:", inviteError)
        return NextResponse.json(
          { error: inviteError.message },
          { status: 500 }
        )
        }

        const { error: resendError } = await resend.emails.send({
        from: "Acme <onboarding@resend.dev>",
            to: [email],
        subject: "You have been invited to a room",
            react: <EmailTemplate roomName={roomName} accessLink={accessLink} />,
      })

        if (resendError) {
        console.error("Resend Error (Invited):", resendError)
        return NextResponse.json(
          { error: "Failed to send email" },
          { status: 500 }
        )
        }
        
      return NextResponse.json({ status: "invited" })
    }
  } catch (error) {
    console.error("Invite API Unhandled Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
