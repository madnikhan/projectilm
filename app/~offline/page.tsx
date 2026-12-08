import Link from "next/link";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-4 px-6 py-10">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">ILM Academy</p>
      <h1 className="font-[family-name:var(--font-instrument)] text-4xl tracking-tight">
        You are offline
      </h1>
      <p className="text-sm text-muted-foreground text-balance">
        The app shell is available, but live data needs a connection. Reconnect to continue
        studying, researching, or syncing your progress.
      </p>
      <Link
        href="/"
        className="inline-flex h-10 w-fit items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Try again
      </Link>
    </main>
  );
}
