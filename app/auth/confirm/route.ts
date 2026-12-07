import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "../../../lib/supabase/server";
import { safeNext } from "../../../modules/identity/validation";
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams,
    hash = params.get("token_hash"),
    type = params.get("type");
  let target = "/auth/error";
  if (
    hash &&
    hash.length <= 2048 &&
    (type === "email" || type === "signup" || type === "recovery")
  ) {
    try {
      const client = await createServerSupabase(true);
      const result = await client.auth.verifyOtp({ token_hash: hash, type });
      if (!result.error) {
        const verified = await client.auth.getUser();
        if (!verified.error && verified.data.user?.email_confirmed_at)
          target =
            type === "recovery"
              ? "/auth/actualizar-clave"
              : safeNext(params.get("next"));
      }
    } catch {
      /* No tokens or raw service errors in responses. */
    }
  }
  const response = NextResponse.redirect(new URL(target, request.url), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
