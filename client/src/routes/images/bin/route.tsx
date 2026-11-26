import { createFileRoute } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { CheckSquare, RotateCcw, Trash2, X } from "lucide-react";
import { useState } from "react";
import { BlurFade } from "@/components/blur-fade";
import { ConfirmDialog } from "@/routes/images/_lib/components/confirm-dialog";
import { EmptyState } from "@/routes/images/_lib/components/empty-state";
import { ErrorState } from "@/routes/images/_lib/components/error-state";
import { PageHeading } from "@/routes/images/_lib/components/page-heading";
import { TileGrid } from "@/routes/images/_lib/components/tile-grid";
import { TileSkeletons } from "@/routes/images/_lib/components/tile-skeletons";
import { ImageTile } from "@/routes/images/_lib/components/image-tile";
import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import {
  binImagesQueryOptions,
  useBinImages,
  useDeleteImagesForever,
  useEmptyBin,
  useRestoreImages,
} from "./_lib/api/hook";

export const Route = createFileRoute("/images/bin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(binImagesQueryOptions),
  pendingComponent: BinPending,
  errorComponent: BinError,
  component: Bin,
});

type PendingDelete = { ids: string[]; label: string };

const DAY_MS = 24 * 60 * 60 * 1000;

const daysLeft = (purgeAt: string) =>
  Math.max(0, Math.ceil((new Date(purgeAt).getTime() - Date.now()) / DAY_MS));

const tileAction =
  "size-8 rounded-full shadow-md backdrop-blur-sm [&_svg:not([class*='size-'])]:size-4";

function BinPending() {
  return (
    <div className="space-y-6">
      <PageHeading title="Bin" subtitle="Loading…" />
      <TileSkeletons />
    </div>
  );
}

function BinError({ error }: ErrorComponentProps) {
  return <ErrorState message={`Couldn't load the bin: ${error instanceof Error ? error.message : String(error)}`} />;
}

function Bin() {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  const { data: images } = useBinImages();
  const restore = useRestoreImages();
  const remove = useDeleteImagesForever();
  const empty = useEmptyBin();

  const exitSelection = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = images.length > 0 && selected.size === images.length;

  const restoreImages = (ids: string[]) =>
    restore.mutate(ids, { onSuccess: exitSelection });

  const busy = restore.isPending || remove.isPending || empty.isPending;

  const headerActions = () => {
    if (!images.length) return null;
    if (!selecting) {
      return (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSelecting(true)}>
            <CheckSquare />
            Select
          </Button>
          <Button variant="outline" onClick={() => setConfirmEmpty(true)}>
            <Trash2 />
            Empty bin
          </Button>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted-foreground tabular-nums">
          {selected.size} selected
        </span>
        <Button
          variant="ghost"
          onClick={() =>
            setSelected(allSelected ? new Set() : new Set(images.map((i) => i.id)))
          }
        >
          {allSelected ? "Clear" : "Select all"}
        </Button>
        <Button
          variant="secondary"
          disabled={!selected.size || busy}
          onClick={() => restoreImages([...selected])}
        >
          <RotateCcw />
          Restore
        </Button>
        <Button
          variant="destructive"
          disabled={!selected.size || busy}
          onClick={() =>
            setPendingDelete({
              ids: [...selected],
              label: pluralize(selected.size, "image"),
            })
          }
        >
          <Trash2 />
          Delete
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Cancel selection"
          onClick={exitSelection}
        >
          <X />
        </Button>
      </div>
    );
  };

  const content = () => {
    if (!images.length) {
      return (
        <EmptyState
          icon={Trash2}
          title="Bin is empty"
          description="Images you delete stay here for 30 days before they're removed for good."
        />
      );
    }
    return (
      <TileGrid>
        {images.map((image, index) => (
          <BlurFade key={image.id} delay={0.05 + Math.min(index, 12) * 0.04}>
            <ImageTile
              image={image}
              caption={`${pluralize(daysLeft(image.purgeAt), "day")} left`}
              selected={selecting ? selected.has(image.id) : undefined}
              onClick={selecting ? () => toggle(image.id) : undefined}
              actions={
                <>
                  <Button
                    size="icon"
                    variant="secondary"
                    className={tileAction}
                    title="Restore"
                    aria-label={`Restore ${image.name}`}
                    disabled={busy}
                    onClick={() => restoreImages([image.id])}
                  >
                    <RotateCcw />
                  </Button>
                  <Button
                    size="icon"
                    variant="destructive"
                    className={tileAction}
                    title="Delete forever"
                    aria-label={`Delete ${image.name} forever`}
                    disabled={busy}
                    onClick={() =>
                      setPendingDelete({ ids: [image.id], label: `"${image.name}"` })
                    }
                  >
                    <Trash2 />
                  </Button>
                </>
              }
            />
          </BlurFade>
        ))}
      </TileGrid>
    );
  };

  const confirmDialogs = [
    {
      key: "delete-forever",
      open: pendingDelete !== null,
      onOpenChange: (open: boolean) => {
        if (!open) setPendingDelete(null);
      },
      title: "Delete forever?",
      description: `${pendingDelete?.label ?? ""} will be permanently deleted. This can't be undone.`,
      confirmLabel: "Delete forever",
      pending: remove.isPending,
      onConfirm: () => {
        if (!pendingDelete) return;
        remove.mutate(pendingDelete.ids, {
          onSuccess: () => {
            exitSelection();
            setPendingDelete(null);
          },
        });
      },
    },
    {
      key: "empty-bin",
      open: confirmEmpty,
      onOpenChange: setConfirmEmpty,
      title: "Empty the bin?",
      description: `All ${pluralize(images.length, "image")} in the bin will be permanently deleted. This can't be undone.`,
      confirmLabel: "Empty bin",
      pending: empty.isPending,
      onConfirm: () =>
        empty.mutate(undefined, {
          onSuccess: () => {
            exitSelection();
            setConfirmEmpty(false);
          },
        }),
    },
  ];

  return (
    <BlurFade delay={0.25 * 0.05} className="space-y-6">
      <PageHeading
        title="Bin"
        subtitle={`${pluralize(images.length, "image")} · deleted forever after 30 days`}
        action={headerActions()}
      />
      {content()}

      {confirmDialogs.map(({ key, ...dialog }) => (
        <ConfirmDialog key={key} icon={Trash2} destructive {...dialog} />
      ))}
    </BlurFade>
  );
}
