import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { APP_NAME } from "@/lib/brand";

type TopHeaderProps = {
  name?: string | null;
  email?: string | null;
  showBrand?: boolean;
};

export function TopHeader({ name, email, showBrand = true }: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:h-16 md:px-6">
      <div className="min-w-0">
        {showBrand ? (
          <div className="md:hidden">
            <Logo compact />
          </div>
        ) : (
          <div className="text-sm text-muted-foreground md:hidden">{APP_NAME}</div>
        )}
        <p className="hidden text-sm text-muted-foreground md:block">
          Personal lifelong learning workspace
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <ThemeToggle />
        <UserMenu name={name} email={email} />
      </div>
    </header>
  );
}
