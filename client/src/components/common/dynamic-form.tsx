import { Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type {
  FieldPath,
  FieldValues,
  SubmitHandler,
  UseFormReturn,
} from "react-hook-form";
import { AppFormField } from "@/components/common/app-form-field";
import { TextInput } from "@/components/text-input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type DynamicFormField<TFieldValues extends FieldValues> = {
  name: FieldPath<TFieldValues>;
  label: string;
  type?: "text" | "email" | "password" | "textarea";
  placeholder?: string;
  icon?: LucideIcon;
  description?: ReactNode;
  readOnly?: boolean;
  disabled?: boolean;
  rows?: number;
};

export type DynamicFormSubmit = {
  label: string;
  icon?: LucideIcon;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  fullWidth?: boolean;
};

type DynamicFormProps<TFieldValues extends FieldValues> = {
  form: UseFormReturn<TFieldValues>;
  fields: DynamicFormField<TFieldValues>[];
  onSubmit: SubmitHandler<TFieldValues>;
  submit: DynamicFormSubmit;
  pending?: boolean;
  className?: string;
};

export const DynamicForm = <TFieldValues extends FieldValues>({
  form,
  fields,
  onSubmit,
  submit,
  pending = false,
  className,
}: DynamicFormProps<TFieldValues>) => {
  const SubmitIcon = submit.icon;
  const button = (
    <Button
      type="submit"
      variant={submit.variant}
      size={submit.size}
      className={cn(submit.fullWidth && "w-full", submit.className)}
      disabled={pending}
    >
      {pending ? <Loader2 className="animate-spin" /> : SubmitIcon && <SubmitIcon />}
      {submit.label}
    </Button>
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn("space-y-4", className)}
      >
        {fields.map(
          ({ name, label, type, placeholder, icon, description, readOnly, disabled, rows }) => (
            <AppFormField
              key={name}
              control={form.control}
              name={name}
              label={label}
              description={description}
              render={(field) =>
                type === "textarea" ? (
                  <Textarea
                    {...field}
                    rows={rows}
                    placeholder={placeholder}
                    readOnly={readOnly}
                    disabled={disabled ?? field.disabled}
                  />
                ) : (
                  <TextInput
                    {...field}
                    IconImage={icon}
                    type={type}
                    placeholder={placeholder}
                    readOnly={readOnly}
                    disabled={disabled ?? field.disabled}
                  />
                )
              }
            />
          )
        )}
        {submit.fullWidth ? (
          button
        ) : (
          <div className="flex justify-end pt-2">{button}</div>
        )}
      </form>
    </Form>
  );
};
