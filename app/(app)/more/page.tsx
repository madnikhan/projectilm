import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { moreNav } from "@/lib/navigation";

export const metadata = {
  title: "More",
};

export default function MorePage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader
        title="More"
        description="Secondary modules for research, knowledge, revision, and settings."
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {moreNav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-36 flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-primary">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-medium leading-tight">{item.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                {item.phase ? (
                  <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-primary/80">
                    {item.phase}
                  </p>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
