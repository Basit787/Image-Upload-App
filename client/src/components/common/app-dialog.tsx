import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type AppDialogProps = {
  title: ReactNode;
  description?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  hideHeader?: boolean;
  className?: string;
  headerClassName?: string;
};

export const AppDialog = ({
  title,
  description,
  open,
  onOpenChange,
  trigger,
  icon,
  footer,
  children,
  hideHeader = false,
  className,
  headerClassName,
}: AppDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
    <DialogContent className={cn("sm:max-w-md", className)}>
      <DialogHeader
        className={cn(
          hideHeader && "sr-only",
          icon && "flex-row items-center gap-4 text-left",
          headerClassName
        )}
      >
        {icon}
        <div className="flex flex-col gap-2">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </div>
      </DialogHeader>
      {children}
      {footer && <DialogFooter>{footer}</DialogFooter>}
    </DialogContent>
  </Dialog>
);
