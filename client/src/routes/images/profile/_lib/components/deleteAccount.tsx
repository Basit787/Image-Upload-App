import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BlurFade } from "@/components/blur-fade";
import { DynamicForm } from "@/components/common/dynamic-form";
import type { DynamicFormField } from "@/components/common/dynamic-form";
import { useDeleteAccount } from "../api/hook";

const FormSchema = z.object({
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
});

type DeleteAccountValues = z.infer<typeof FormSchema>;

const FIELDS: DynamicFormField<DeleteAccountValues>[] = [
  {
    name: "password",
    label: "Your Password",
    type: "password",
    placeholder: "Current Password",
  },
];

const DeleteAccount = () => {
  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      password: "",
    },
  });

  const { mutate, isPending } = useDeleteAccount();

  const onSubmit = useCallback(
    (data: DeleteAccountValues) => {
      mutate(data.password, {
        onError: () =>
          form.setError("password", {
            type: "manual",
            message: "Invalid password",
          }),
      });
    },
    [mutate, form]
  );

  return (
    <BlurFade delay={0.25 * 0.05} className="space-y-4">
      <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        <span className="font-semibold">Warning:</span> Deleting your account
        permanently erases all your data and cannot be reversed. Enter your
        password to confirm.
      </p>
      <DynamicForm
        form={form}
        fields={FIELDS}
        onSubmit={onSubmit}
        pending={isPending}
        className="space-y-6"
        submit={{ label: "Delete Account", icon: Trash2, variant: "destructive" }}
      />
    </BlurFade>
  );
};

export default DeleteAccount;
