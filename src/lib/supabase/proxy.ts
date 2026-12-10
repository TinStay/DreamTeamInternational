import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/config";

/** The longest a page waits for the sign-in session to refresh (it normally takes a fraction of a second). */
const SESSION_WAIT_MS = 3000;

/** Keeps the Supabase session fresh: reads it (refreshing an expired token) and writes the new cookies onto the response. */
export async function updateSession(request: NextRequest) {
  // Without the Supabase settings (not set up yet) every page just carries on - sign-in is off, the site is not.
  if (!supabaseConfigured) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Do not run code between createServerClient and getUser(): it is what refreshes the session.
  // It retries for about 25 seconds when Supabase cannot be reached (a paused project), so the page stops waiting sooner:
  // it then loads as it would have after the retries, and each private page still checks the sign-in itself.
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    supabase.auth.getUser().catch(() => undefined),
    new Promise((resolve) => {
      timer = setTimeout(resolve, SESSION_WAIT_MS);
    }),
  ]);
  clearTimeout(timer);

  return response;
}
