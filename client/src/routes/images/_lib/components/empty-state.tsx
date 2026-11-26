import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed bg-card/50 px-6 py-20 text-center">
    <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Icon className="size-7" />
    </span>
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);
