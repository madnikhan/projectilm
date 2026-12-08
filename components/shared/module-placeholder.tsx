import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";

type ModulePlaceholderProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  phase: string;
  details: string;
};

export function ModulePlaceholder({
  title,
  description,
  icon,
  phase,
  details,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={icon}
        title={`${title} is planned`}
        description={details}
        phase={phase}
        action={
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to dashboard
          </Link>
        }
      />
    </div>
  );
}
