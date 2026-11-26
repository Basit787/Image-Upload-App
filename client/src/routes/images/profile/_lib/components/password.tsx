import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BlurFade } from "@/components/blur-fade";
import { DynamicForm } from "@/components/common/dynamic-form";
import type { DynamicFormField } from "@/components/common/dynamic-form";
import { useUpdatePassword } from "../api/hook";

const FormSchema = z
  .object({
    currentPassword: z.string().min(8, {
      message: "Password must be at least 8 characters.",
    }),
    newPassword: z.string().min(8, {
      message: "New password must be at least 8 characters.",
    }),
    reTypePassword: z.string().min(8, {
      message: "Retyped password must be at least 8 characters.",
    }),
  })
  .refine((data) => data.newPassword === data.reTypePassword, {
    message: "New password and Retyped password must match.",
    path: ["reTypePassword"],
  });

type PasswordValues = z.infer<typeof FormSchema>;

const FIELDS: DynamicFormField<PasswordValues>[] = [
  {
    name: "currentPassword",
    label: "Current Password",
    type: "password",
    placeholder: "Current Password",
  },
  {
    name: "newPassword",
    label: "New Password",
    type: "password",
    placeholder: "New Password",
  },
  {
    name: "reTypePassword",
    label: "Re-Type New Password",
    type: "password",
    placeholder: "Re-Type New Password",
  },
];

const Password = () => {
  const form = useForm<PasswordValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      reTypePassword: "",
    },
  });

  const { mutate, isPending } = useUpdatePassword();

  const onSubmit = useCallback(
    (data: PasswordValues) => {
      mutate(
        { currentPassword: data.currentPassword, newPassword: data.newPassword },
        {
          onError: () =>
            form.setError("currentPassword", {
              type: "manual",
              message: "Invalid current password",
            }),
        }
      );
    },
    [mutate, form]
  );

  return (
    <BlurFade delay={0.25 * 0.05}>
      <DynamicForm
        form={form}
        fields={FIELDS}
        onSubmit={onSubmit}
        pending={isPending}
        submit={{ label: "Update password" }}
      />
    </BlurFade>
  );
};

export default Password;
