import type { ImageType } from "@/routes/images/_lib/components/image-tile";
import { AppDialog } from "@/components/common/app-dialog";
import { Button } from "@/components/ui/button";
import { Download, Trash2 } from "lucide-react";
import { Lens } from "./lens";

type ImagePreviewProps = {
  image: ImageType | null;
  downloadUrl: string;
  onClose: () => void;
  onMoveToBin: () => void;
};

const ImagePreview = ({
  image,
  downloadUrl,
  onClose,
  onMoveToBin,
}: ImagePreviewProps) => {
  return (
    <AppDialog
      open={image !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={image?.name}
      description={`Preview of ${image?.name ?? ""}`}
      hideHeader
      className="gap-0 overflow-hidden p-0 sm:max-w-4xl [&>button:last-child]:text-white"
    >
      <div className="flex min-h-64 items-center justify-center bg-black/90 p-4 sm:p-8">
        <Lens zoomFactor={2} lensSize={150} isStatic={false} ariaLabel="Zoom Area">
          <img
            src={image?.url}
            alt={image?.name}
            className="max-h-[70vh] w-auto max-w-full object-contain"
          />
        </Lens>
      </div>

      <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{image?.name}</h3>
          <p className="text-sm text-muted-foreground">{image?.size}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" asChild>
            <a href={downloadUrl} download>
              <Download />
              Download
            </a>
          </Button>
          <Button variant="destructive" onClick={onMoveToBin}>
            <Trash2 />
            Move to bin
          </Button>
        </div>
      </div>
    </AppDialog>
  );
};

export default ImagePreview;
