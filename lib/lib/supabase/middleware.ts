import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs"
import { NextResponse, type NextRequest } from "next/server"

// Check if Supabase environment variables are available
export const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0

export async function updateSession(request: NextRequest) {
  console.log("🔄 [MIDDLEWARE] Procesando request:", request.url)

  // If Supabase is not configured, just continue without auth
  if (!isSupabaseConfigured) {
    console.log("⚠️ [MIDDLEWARE] Supabase no configurado, continuando sin auth")
    return NextResponse.next()
  }

  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createMiddlewareClient({ req: request, res: response })
  const requestUrl = new URL(request.url)
  const pathname = requestUrl.pathname

  console.log("📍 [MIDDLEWARE] Ruta solicitada:", pathname)

  // 1. Si hay código de auth, intercambia y redirige a dashboard
  const code = requestUrl.searchParams.get("code")
  if (code) {
    console.log("🔑 [MIDDLEWARE] Código de auth encontrado, intercambiando por sesión")
    await supabase.auth.exchangeCodeForSession(code)
    console.log("➡️ [MIDDLEWARE] Redirigiendo a dashboard después del intercambio")
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  try {
    // 2. Obtener sesión
    console.log("🔍 [MIDDLEWARE] Obteniendo sesión...")
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError) {
      console.log("⚠️ [MIDDLEWARE] Error obteniendo sesión:", sessionError.message)
    }

    console.log("📊 [MIDDLEWARE] Sesión obtenida:", {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email,
      expiresAt: session?.expires_at,
    })

    // 3. Refrescar sesión si existe
    if (session) {
      console.log("🔄 [MIDDLEWARE] Refrescando sesión...")
      const { error: refreshError } = await supabase.auth.refreshSession()
      if (refreshError) {
        console.log("⚠️ [MIDDLEWARE] Error refrescando sesión:", refreshError.message)
      } else {
        console.log("✅ [MIDDLEWARE] Sesión refrescada exitosamente")
      }
    }

    const isAuthPage = pathname === "/auth/login"
    const isDashboardRoute = pathname.startsWith("/dashboard")

    // 4. Lógica de redirección clara
    if (isDashboardRoute && !session?.user) {
      console.log("🚫 [MIDDLEWARE] Sin usuario en dashboard, redirigiendo a login")
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }

    if (isAuthPage && session?.user) {
      console.log("✅ [MIDDLEWARE] Con usuario en login, redirigiendo a dashboard")
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // 5. Continuar normalmente
    console.log("✅ [MIDDLEWARE] Continuando con la request")
    return response
  } catch (error) {
    console.error("💥 [MIDDLEWARE] Error de auth:", error)
    return response
  }
}
