import { createBrowserClient } from '@supabase/ssr'

const supabase_client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)
export default supabase_client