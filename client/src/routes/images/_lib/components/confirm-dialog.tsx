import { Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppDialog } from "@/components/common/app-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: LucideIcon;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
  pending?: boolean;
};

export const ConfirmDialog = ({
  open,
  onOpenChange,
  icon: Icon,
  title,
  description,
  confirmLabel,
  onConfirm,
  destructive = false,
  pending = false,
}: ConfirmDialogProps) => (
  <AppDialog
    open={open}
    onOpenChange={onOpenChange}
    title={title}
    description={description}
    icon={
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          destructive
            ? "bg-destructive/10 text-destructive"
            : "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-5" />
      </span>
    }
    footer={
      <>
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button
          variant={destructive ? "destructive" : "default"}
          onClick={onConfirm}
          disabled={pending}
        >
          {pending && <Loader2 className="animate-spin" />}
          {confirmLabel}
        </Button>
      </>
    }
  />
);
