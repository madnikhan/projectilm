import { signOut } from "@/lib/auth";

/** Clears a stale JWT when the DB user no longer exists (e.g. after reseed). */
export async function GET() {
  await signOut({ redirectTo: "/login?error=SessionExpired" });
}
