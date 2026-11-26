import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BlurFade } from "@/components/blur-fade";
import { DynamicForm } from "@/components/common/dynamic-form";
import type { DynamicFormField } from "@/components/common/dynamic-form";
import { getValidName } from "@/lib/utils";
import { useProfile, useUpdateProfile } from "../api/hook";

const FormSchema = z.object({
  username: z.string().min(2, {
    message: "Username must be at least 2 characters.",
  }),
  email: z
    .string()
    .email({
      message: "Invalid email address.",
    })
    .optional(),
});

type ProfileValues = z.infer<typeof FormSchema>;

const FIELDS: DynamicFormField<ProfileValues>[] = [
  { name: "username", label: "User Name", placeholder: "User Name" },
  {
    name: "email",
    label: "Email",
    placeholder: "Email",
    description: "Note: You cant update your email",
    readOnly: true,
    disabled: true,
  },
];

const Profile = () => {
  const { data: user } = useProfile();
  const { mutate, isPending } = useUpdateProfile();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      username: user.name,
      email: user.email,
    },
  });

  const onSubmit = useCallback(
    (data: ProfileValues) => {
      mutate(getValidName(data.username));
    },
    [mutate]
  );

  return (
    <BlurFade delay={0.25 * 0.05}>
      <DynamicForm
        form={form}
        fields={FIELDS}
        onSubmit={onSubmit}
        pending={isPending}
        className="space-y-6"
        submit={{ label: "Save changes" }}
      />
    </BlurFade>
  );
};

export default Profile;
