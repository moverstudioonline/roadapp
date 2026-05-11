import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function isDriverPreviewPath(path: string) {
  return path === "/driver/preview" || path.startsWith("/driver/preview/");
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (isDriverPreviewPath(path)) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    if (path.startsWith("/driver") && path !== "/driver/login") {
      return NextResponse.redirect(new URL("/driver/login", request.url));
    }

    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (path === "/driver/login" && user) {
    return NextResponse.redirect(new URL("/driver", request.url));
  }

  if (path.startsWith("/driver") && path !== "/driver/login") {
    if (!user) {
      return NextResponse.redirect(new URL("/driver/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
