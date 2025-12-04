import { createClient } from "@/app/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) 
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    

    const { data, error } = await supabase
        .from("rooms")
        .insert({ owner_id: user.id, title: "Untitled" })
        .select("id")
        .single();

    if (error || !data) 
        return NextResponse.json({ success: false, error: error?.message ?? "Failed to create room" }, { status: 500 });
    

    return NextResponse.json({ success: true, data });
}

