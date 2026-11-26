import { cn } from "@/lib/utils";
import { Images } from "lucide-react";

export const Brand = ({ className }: { className?: string }) => (
  <span className={cn("flex items-center gap-2.5", className)}>
    <span className="bg-brand flex size-8 items-center justify-center rounded-lg text-white shadow-sm shadow-primary/30">
      <Images className="size-4" />
    </span>
    <span className="font-semibold tracking-tight">Image Gallery</span>
  </span>
);
