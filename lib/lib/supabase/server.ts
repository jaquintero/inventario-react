import { createServerComponentClient, createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { cache } from "react"

// Check if Supabase environment variables are available
export const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0

// Create a cached version of the Supabase client for Server Components
export const createClient = cache(async () => {
  const cookieStore = await cookies();

  if (!isSupabaseConfigured) {
    throw new Error("Supabase environment variables are not set. Please configure them in your .env file.");
  }

  return createServerComponentClient({ cookies: () => cookieStore });
});

// Create a client for Server Actions and Route Handlers
export const createActionClient = cache(async () => {
  const cookieStore = await cookies();

  if (!isSupabaseConfigured) {
    throw new Error("Supabase environment variables are not set. Please configure them in your .env file.");
  }

  return createRouteHandlerClient({ cookies: () => cookieStore });
});
