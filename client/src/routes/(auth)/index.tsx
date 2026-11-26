import { createFileRoute } from "@tanstack/react-router";
import AuthLayout from "./_lib/components/auth-layout";
import SignIn from "./_lib/components/SignIn";

export const Route = createFileRoute("/(auth)/")({ component: LoginPage });

function LoginPage() {
  return (
    <AuthLayout>
      <SignIn />
    </AuthLayout>
  );
}
