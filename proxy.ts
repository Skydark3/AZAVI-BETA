import type { NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/proxy";
export async function proxy(request: NextRequest) {
  return updateSession(request);
}
// Catalog/demo stays static and does not contact Auth.
export const config = { matcher: ["/cuenta/:path*", "/auth/:path*"] };
