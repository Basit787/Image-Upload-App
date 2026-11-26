import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { Lock, Mail } from "lucide-react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BlurFade } from "@/components/blur-fade";
import { DynamicForm } from "@/components/common/dynamic-form";
import type { DynamicFormField } from "@/components/common/dynamic-form";
import { useSignIn } from "../api/hook";

const FormSchema = z.object({
  email: z.string().email({ message: "Email should be in proper format" }),
  password: z
    .string()
    .min(8, { message: "Password length should be min 8 chars" }),
});

type SignInValues = z.infer<typeof FormSchema>;

const FIELDS: DynamicFormField<SignInValues>[] = [
  { name: "email", label: "Email", icon: Mail, placeholder: "you@example.com" },
  {
    name: "password",
    label: "Password",
    type: "password",
    icon: Lock,
    placeholder: "Enter your password",
  },
];

const SignIn = () => {
  const form = useForm<SignInValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate, isPending } = useSignIn();

  const onSubmit = useCallback(
    (data: SignInValues) => {
      mutate(data, {
        onError: (error) => {
          form.setError("email", { type: "manual", message: error.message });
          form.setError("password", { type: "manual", message: error.message });
        },
      });
    },
    [mutate, form]
  );

  return (
    <BlurFade delay={0.25 * 0.05} className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to see your gallery.
        </p>
      </div>
      <DynamicForm
        form={form}
        fields={FIELDS}
        onSubmit={onSubmit}
        pending={isPending}
        submit={{
          label: "Sign in",
          size: "lg",
          fullWidth: true,
          className: "bg-brand text-white hover:opacity-90",
        }}
      />
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          className="font-medium text-primary hover:underline"
          to="/register"
        >
          Create one
        </Link>
      </p>
    </BlurFade>
  );
};
export default SignIn;
