import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "./config";
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  try {
    const { url, key } = supabaseConfig();
    const supabase = createServerClient(url, key, {
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values, headers) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          const previousCookies = response.cookies.getAll();
          response = NextResponse.next({ request });
          // Do not copy old x-middleware-request-* headers: they contain stale cookies.
          response.headers.set("Cache-Control", "private, no-store, max-age=0");
          response.headers.set("Pragma", "no-cache");
          response.headers.set("Expires", "0");
          previousCookies.forEach((cookie) => response.cookies.set(cookie));
          values.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([name, value]) =>
            response.headers.set(name, value),
          );
        },
      },
    });
    // Verified claims refresh cookies; private pages/actions also call getUser.
    await supabase.auth.getClaims();
  } catch {
    // Configuration/network errors are rendered explicitly by pages/actions.
    // Never authorize from cookies here; the private page fails closed.
  }
  return response;
}
