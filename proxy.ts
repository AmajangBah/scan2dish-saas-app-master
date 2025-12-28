// proxy.ts
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./app/i18n";
import { createServerClient } from "@supabase/ssr";

/* -------------------------------------------------------------------------- */
/*                               i18n middleware                               */
/* -------------------------------------------------------------------------- */

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
});

/* -------------------------------------------------------------------------- */
/*                                    Proxy                                   */
/* -------------------------------------------------------------------------- */

export async function proxy(request: NextRequest) {
  // 1️⃣ i18n first
  const intlResponse = intlMiddleware(request);
  if (intlResponse) return intlResponse;

  const pathname = request.nextUrl.pathname;
  const locale = pathname.split("/")[1] ?? defaultLocale;

  const isProtectedRoute =
    pathname.startsWith(`/${locale}/dashboard`) ||
    pathname.startsWith(`/${locale}/admin`);

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // 2️⃣ Prepare response for cookie mutations
  const response = NextResponse.next();

  // 3️⃣ Supabase Edge client (correct way)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /* ------------------------------------------------------------------------ */
  /*                          Not logged in → login                            */
  /* ------------------------------------------------------------------------ */

  if (!user) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  /* ------------------------------------------------------------------------ */
  /*                   Logged in but email NOT verified                        */
  /* ------------------------------------------------------------------------ */

  if (!user.email_confirmed_at) {
    const verifyUrl = new URL(`/${locale}/verify-email`, request.url);
    verifyUrl.searchParams.set("email", user.email ?? "");
    return NextResponse.redirect(verifyUrl);
  }

  /* ------------------------------------------------------------------------ */
  /*                             All good → allow                              */
  /* ------------------------------------------------------------------------ */

  return response;
}

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
