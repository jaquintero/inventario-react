// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ✅ Validar configuración de Supabase
const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0;

export async function middleware(request: NextRequest) {
  console.log("🔄 [MIDDLEWARE] Procesando request:", request.url);

  if (!isSupabaseConfigured) {
    console.log("⚠️ [MIDDLEWARE] Supabase no configurado → continuo sin auth");
    return NextResponse.next();
  }

  const response = NextResponse.next();
  const url = new URL(request.url);
  const pathname = url.pathname;

  // ✅ Crear cliente Supabase (Edge-compatible)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: { Authorization: request.headers.get("Authorization") ?? "" },
      },
    }
  );

  // 1. Si viene con ?code=..., redirigir al dashboard
  const code = url.searchParams.get("code");
  if (code) {
    console.log("🔑 [MIDDLEWARE] Código de auth detectado");
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  try {
    // 2. Obtener usuario actual
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      console.log("⚠️ [MIDDLEWARE] Error obteniendo usuario:", error.message);
    }

    console.log("📊 [MIDDLEWARE] Usuario:", {
      hasUser: !!user,
      email: user?.email,
    });

    const isAuthPage = pathname === "/auth/login";
    const isDashboardRoute = pathname.startsWith("/dashboard");

    // 3. Redirecciones
    if (isDashboardRoute && !user) {
      console.log("🚫 [MIDDLEWARE] No autenticado en dashboard → login");
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    if (isAuthPage && user) {
      console.log("✅ [MIDDLEWARE] Usuario ya logueado → dashboard");
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // 4. Continuar normal
    console.log("✅ [MIDDLEWARE] Continuando request");
    return response;
  } catch (err) {
    console.error("💥 [MIDDLEWARE] Error inesperado:", err);
    return response;
  }
}

// ✅ Configuración: aplica el middleware a todas las rutas excepto assets
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
