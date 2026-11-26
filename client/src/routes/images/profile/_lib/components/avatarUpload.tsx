import { AppAvatar } from "@/components/common/app-avatar";
import { AppDropdownMenu } from "@/components/common/app-dropdown-menu";
import { Button } from "@/components/ui/button";
import { Camera, ImageUp, Loader2, Trash2 } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { useRemoveAvatar, useUploadAvatar } from "../api/hook";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const cameraButtonClass =
  "bg-brand absolute -right-1 -bottom-1 size-7 rounded-full text-white shadow ring-2 ring-card hover:opacity-90 focus-visible:ring-ring disabled:opacity-60";

type AvatarUploadProps = {
  name?: string;
  email?: string;
  image?: string | null;
};

const AvatarUpload = ({ name, email, image }: AvatarUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are supported");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Image should be less than 5MB");
      return;
    }
    upload.mutate(file);
  };

  const openPicker = () => inputRef.current?.click();
  const busy = upload.isPending || remove.isPending;
  const icon = busy ? (
    <Loader2 className="size-3.5 animate-spin" />
  ) : (
    <Camera className="size-3.5" />
  );

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0">
        <AppAvatar
          src={image}
          name={name}
          className="size-16 ring-2 ring-border"
          fallbackClassName="bg-accent text-xl font-semibold text-accent-foreground"
        />

        {image ? (
          <AppDropdownMenu
            align="start"
            triggerProps={{ asChild: true }}
            trigger={
              <Button
                size="icon"
                disabled={busy}
                aria-label="Profile photo options"
                className={cameraButtonClass}
              >
                {icon}
              </Button>
            }
            items={[
              { label: "Replace photo", icon: ImageUp, onSelect: openPicker },
              {
                label: "Remove photo",
                icon: Trash2,
                variant: "destructive",
                separatorBefore: true,
                onSelect: () => remove.mutate(),
              },
            ]}
          />
        ) : (
          <Button
            size="icon"
            disabled={busy}
            aria-label="Upload profile photo"
            onClick={openPicker}
            className={cameraButtonClass}
          >
            {icon}
          </Button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold">{name}</p>
        <p className="truncate text-sm text-muted-foreground">{email}</p>
      </div>
    </div>
  );
};

export default AvatarUpload;
