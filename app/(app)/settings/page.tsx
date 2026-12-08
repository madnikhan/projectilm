import { PageHeader } from "@/components/shared/page-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DataPwaPanel } from "@/components/settings/data-pwa-panel";
import { StudyPreferencesForm } from "@/components/settings/study-preferences-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth";
import { getStudyPreferences } from "@/lib/schedule/queries";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const prefs = await getStudyPreferences(user.id);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <PageHeader
        title="Settings"
        description="Profile, appearance, study preferences, backup, and install."
      />

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Signed-in account details for this device session.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={user.name ?? ""} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email ?? ""} readOnly />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Dark is the default product theme. Light is fully supported.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Theme</p>
            <p className="text-xs text-muted-foreground">Toggle between dark and light.</p>
          </div>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Study preferences</CardTitle>
          <CardDescription>
            Daily/weekly targets, timezone, and programme start date.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudyPreferencesForm initial={prefs} />
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Data & PWA</CardTitle>
          <CardDescription>
            Export a usable JSON backup and install ILM Academy on your device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataPwaPanel />
        </CardContent>
      </Card>
    </div>
  );
}
