import type { ReactNode } from "react";

type PageHeadingProps = {
  title: string;
  subtitle: ReactNode;
  action?: ReactNode;
};

export const PageHeading = ({ title, subtitle, action }: PageHeadingProps) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
    {action}
  </div>
);
