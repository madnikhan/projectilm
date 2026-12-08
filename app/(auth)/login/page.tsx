import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/brand";

export const metadata = {
  title: `Sign in · ${APP_NAME}`,
};

export default function LoginPage() {
  return (
    <Card className="border-border/80 shadow-none">
      <CardHeader className="space-y-4">
        <Logo />
        <div>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription className="mt-1.5">
            Sign in to your personal learning and research workspace.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
          <LoginForm />
        </Suspense>
      </CardContent>
    </Card>
  );
}
