import { Fragment } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type AppDropdownMenuItem = {
  label: ReactNode;
  onSelect: () => void;
  icon?: LucideIcon;
  variant?: "default" | "destructive";
  separatorBefore?: boolean;
  disabled?: boolean;
};

type AppDropdownMenuProps = {
  trigger: ReactNode;
  items: AppDropdownMenuItem[];
  align?: "start" | "center" | "end";
  triggerProps?: Omit<ComponentProps<typeof DropdownMenuTrigger>, "children">;
};

export const AppDropdownMenu = ({
  trigger,
  items,
  align = "end",
  triggerProps,
}: AppDropdownMenuProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger {...triggerProps}>{trigger}</DropdownMenuTrigger>
    <DropdownMenuContent align={align}>
      {items.map(({ label, onSelect, icon: Icon, variant, separatorBefore, disabled }, index) => (
        <Fragment key={index}>
          {separatorBefore && <DropdownMenuSeparator />}
          <DropdownMenuItem variant={variant} disabled={disabled} onSelect={onSelect}>
            {Icon && <Icon />}
            {label}
          </DropdownMenuItem>
        </Fragment>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);
