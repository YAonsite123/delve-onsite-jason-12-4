import supabaseService from "@/app/lib/supabase/services/supabaseService";
import { NextRequest, NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json(await supabaseService.createNewRoom());
}