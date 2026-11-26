import { createFileRoute } from "@tanstack/react-router";
import AuthLayout from "../_lib/components/auth-layout";
import SignUp from "../_lib/components/SignUp";

export const Route = createFileRoute("/(auth)/register")({
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <AuthLayout>
      <SignUp />
    </AuthLayout>
  );
}
