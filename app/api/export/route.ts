import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildUserBackup } from "@/lib/export/user-backup";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await (await import("@/lib/db")).prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  const backup = await buildUserBackup(user.id);
  const stamp = backup.exportedAt.slice(0, 10);
  const body = JSON.stringify(backup, null, 2);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="ilm-academy-backup-${stamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
