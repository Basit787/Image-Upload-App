import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type AppSheetProps = {
  title: ReactNode;
  description?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  children?: ReactNode;
  hideHeader?: boolean;
  className?: string;
};

export const AppSheet = ({
  title,
  description,
  open,
  onOpenChange,
  side = "right",
  children,
  hideHeader = false,
  className,
}: AppSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side={side} className={className}>
      <SheetHeader className={cn(hideHeader && "sr-only")}>
        <SheetTitle>{title}</SheetTitle>
        {description && <SheetDescription>{description}</SheetDescription>}
      </SheetHeader>
      {children}
    </SheetContent>
  </Sheet>
);
