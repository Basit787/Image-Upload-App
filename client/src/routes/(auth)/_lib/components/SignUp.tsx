import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { Lock, Mail, User } from "lucide-react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BlurFade } from "@/components/blur-fade";
import { DynamicForm } from "@/components/common/dynamic-form";
import type { DynamicFormField } from "@/components/common/dynamic-form";
import { getValidName } from "@/lib/utils";
import { useSignUp } from "../api/hook";

const FormSchema = z
  .object({
    name: z.string().min(2, { message: "Min 2 char required" }),
    email: z.string().email({ message: "Email should be in proper format" }),
    password: z
      .string()
      .min(8, { message: "Password length should be min 8 chars" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignUpValues = z.infer<typeof FormSchema>;

const FIELDS: DynamicFormField<SignUpValues>[] = [
  { name: "name", label: "Name", icon: User, placeholder: "Your name" },
  { name: "email", label: "Email", icon: Mail, placeholder: "you@example.com" },
  {
    name: "password",
    label: "Password",
    type: "password",
    icon: Lock,
    placeholder: "At least 8 characters",
  },
  {
    name: "confirmPassword",
    label: "Confirm Password",
    type: "password",
    icon: Lock,
    placeholder: "Repeat your password",
  },
];

const SignUp = () => {
  const form = useForm<SignUpValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { mutate, isPending } = useSignUp();

  const onSubmit = useCallback(
    (data: SignUpValues) => {
      mutate({
        name: getValidName(data.name),
        email: data.email,
        password: data.password,
      });
    },
    [mutate]
  );

  return (
    <BlurFade delay={0.25 * 0.05} className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start your gallery in seconds.
        </p>
      </div>
      <DynamicForm
        form={form}
        fields={FIELDS}
        onSubmit={onSubmit}
        pending={isPending}
        submit={{
          label: "Create account",
          size: "lg",
          fullWidth: true,
          className: "bg-brand text-white hover:opacity-90",
        }}
      />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          className="font-medium text-primary hover:underline"
          to="/"
        >
          Sign in
        </Link>
      </p>
    </BlurFade>
  );
};

export default SignUp;
