import { ConfirmDialog } from "@/routes/images/_lib/components/confirm-dialog";
import { Trash2 } from "lucide-react";

type DeleteImageProps = {
  open: boolean;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

const DeleteImage = ({
  open,
  pending,
  onOpenChange,
  onConfirm,
}: DeleteImageProps) => {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={Trash2}
      destructive
      title="Move to bin?"
      description="It stays in the bin for 30 days and can be restored until then. After that it is deleted forever."
      confirmLabel="Move to bin"
      pending={pending}
      onConfirm={onConfirm}
    />
  );
};

export default DeleteImage;
