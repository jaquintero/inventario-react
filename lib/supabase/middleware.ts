import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminToken = process.env.ADMIN_TOKEN || "";

  // Solo proteger rutas de administración
  if (pathname.startsWith("/api/admin")) {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || authHeader !== `Bearer ${adminToken}`) {
      return new NextResponse(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
