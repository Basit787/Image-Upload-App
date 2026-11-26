import { createFileRoute } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { BlurFade } from "@/components/blur-fade";
import DeleteImage from "@/routes/images/_lib/components/delete-image";
import { EmptyState } from "@/routes/images/_lib/components/empty-state";
import { ErrorState } from "@/routes/images/_lib/components/error-state";
import { PageHeading } from "@/routes/images/_lib/components/page-heading";
import { TileGrid } from "@/routes/images/_lib/components/tile-grid";
import { TileSkeletons } from "@/routes/images/_lib/components/tile-skeletons";
import ImagePreview from "@/routes/images/_lib/components/image-preview";
import { ImageTile } from "@/routes/images/_lib/components/image-tile";
import type { ImageType } from "@/routes/images/_lib/components/image-tile";
import ImageUpload from "@/routes/images/_lib/components/image-upload";
import { Button } from "@/components/ui/button";
import { groupByMonth, pluralize } from "@/lib/utils";
import { downloadImageUrl } from "./_lib/api/api";
import { imagesQueryOptions, useImages, useMoveImageToBin } from "./_lib/api/hook";

export const Route = createFileRoute("/images/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(imagesQueryOptions),
  pendingComponent: GalleryPending,
  errorComponent: GalleryError,
  component: ImageGallery,
});

function GalleryPending() {
  return (
    <div className="space-y-6">
      <PageHeading title="Your gallery" subtitle="Loading…" />
      <TileSkeletons />
    </div>
  );
}

function GalleryError({ error }: ErrorComponentProps) {
  return <ErrorState message={`Couldn't load your images: ${error instanceof Error ? error.message : String(error)}`} />;
}

function ImageGallery() {
  const { data: images } = useImages();
  const moveToBin = useMoveImageToBin();
  const [preview, setPreview] = useState<ImageType | null>(null);
  const [binId, setBinId] = useState<string | null>(null);

  const content = () => {
    if (!images.length) {
      return (
        <EmptyState
          icon={ImagePlus}
          title="No images yet"
          description="Upload your first photo and it will show up here."
          action={
            <ImageUpload
              trigger={
                <Button className="bg-brand rounded-full text-white hover:opacity-90">
                  <ImagePlus />
                  Upload an image
                </Button>
              }
            />
          }
        />
      );
    }
    let index = 0;
    return (
      <div className="space-y-10">
        {groupByMonth(images).map(({ month, items }) => (
          <section key={month} className="space-y-4">
            <div className="flex items-baseline gap-2">
              <h2 className="text-lg font-semibold">{month}</h2>
              <span className="text-sm text-muted-foreground">
                {pluralize(items.length, "image")}
              </span>
            </div>
            <TileGrid>
              {items.map((image) => (
                <BlurFade
                  key={image.id}
                  delay={0.05 + Math.min(index++, 12) * 0.04}
                >
                  <ImageTile image={image} onClick={() => setPreview(image)} />
                </BlurFade>
              ))}
            </TileGrid>
          </section>
        ))}
      </div>
    );
  };

  return (
    <BlurFade delay={0.25 * 0.05} className="space-y-6">
      <PageHeading title="Your gallery" subtitle={pluralize(images.length, "image")} />
      {content()}

      <ImagePreview
        image={preview}
        downloadUrl={preview ? downloadImageUrl(preview.id) : ""}
        onClose={() => setPreview(null)}
        onMoveToBin={() => setBinId(preview?.id ?? null)}
      />
      <DeleteImage
        open={binId !== null}
        pending={moveToBin.isPending}
        onOpenChange={(open) => {
          if (!open) setBinId(null);
        }}
        onConfirm={() => {
          if (!binId) return;
          moveToBin.mutate(binId, {
            onSuccess: () => {
              setBinId(null);
              setPreview(null);
            },
          });
        }}
      />
    </BlurFade>
  );
}
