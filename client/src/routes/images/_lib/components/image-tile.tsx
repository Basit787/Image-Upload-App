import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

export type ImageType = {
  id: string;
  userId: string;
  key: string;
  size: string;
  type: string;
  name: string;
  url: string;
  createdAt: string;
};

type ImageTileProps = {
  image: ImageType;
  caption?: ReactNode;
  onClick?: () => void;
  className?: string;
  /** Buttons shown top-right on hover (always visible on small screens). */
  actions?: ReactNode;
  /** When set, the tile is in selection mode: it shows a checkbox and onClick toggles it. */
  selected?: boolean;
};

export const ImageTile = ({
  image,
  caption,
  onClick,
  className,
  actions,
  selected,
}: ImageTileProps) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const selecting = selected !== undefined;

  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-2xl border bg-muted shadow-sm transition-shadow",
        onClick && "hover:shadow-lg hover:shadow-primary/10",
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        className
      )}
    >
      {!loaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
      <img
        src={failed ? "/placeholder.svg" : image.url}
        alt={image.name}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(true);
          setFailed(true);
        }}
        className={cn(
          "size-full object-cover transition duration-500",
          !selecting && "group-hover:scale-105",
          selected && "scale-95 rounded-xl",
          loaded ? "opacity-100" : "opacity-0"
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/35 to-transparent px-3 pt-10 pb-3">
        <p className="truncate text-sm font-medium text-white">{image.name}</p>
        <p className="text-xs text-white/70">{caption ?? image.size}</p>
      </div>

      {onClick && (
        <Button
          variant="ghost"
          onClick={onClick}
          aria-label={`${selecting ? "Select" : "Open"} ${image.name}`}
          aria-pressed={selecting ? selected : undefined}
          className="absolute inset-0 h-auto rounded-2xl p-0 hover:bg-transparent focus-visible:ring-ring/60 focus-visible:ring-inset"
        />
      )}

      {selecting && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-2.5 left-2.5 flex size-6 items-center justify-center rounded-md border-2 shadow transition-colors",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-white/90 bg-black/25"
          )}
        >
          {selected && <Check className="size-4" strokeWidth={3} />}
        </span>
      )}

      {actions && !selecting && (
        <div className="absolute top-2 right-2 flex gap-1.5 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {actions}
        </div>
      )}
    </div>
  );
};
