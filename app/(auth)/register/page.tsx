import { Logo } from "@/components/brand/logo";
import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/brand";

export const metadata = {
  title: `Create account · ${APP_NAME}`,
};

export default function RegisterPage() {
  return (
    <Card className="border-border/80 shadow-none">
      <CardHeader className="space-y-4">
        <Logo />
        <div>
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <CardDescription className="mt-1.5">
            Get your own dashboard with a private copy of the PROJECT ILM curriculum.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
