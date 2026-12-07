import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "../../../lib/supabase/server";
import { safeNext } from "../../../modules/identity/validation";
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let target = "/auth/error";
  if (code && code.length <= 2048) {
    try {
      const client = await createServerSupabase(true);
      const result = await client.auth.exchangeCodeForSession(code);
      if (!result.error) {
        const verified = await client.auth.getUser();
        if (!verified.error && verified.data.user?.email_confirmed_at)
          target = safeNext(request.nextUrl.searchParams.get("next"));
      }
    } catch {
      /* Fail closed. */
    }
  }
  const response = NextResponse.redirect(new URL(target, request.url), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
