import ImageUpload from "@/routes/images/_lib/components/image-upload";
import { Button } from "@/components/ui/button";
import { PanelLeft } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { NAV_ITEMS, PROFILE_ITEM } from "./nav-items";

const TopBar = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
  const { pathname } = useLocation();
  const current =
    [...NAV_ITEMS, PROFILE_ITEM].find((item) => item.to === pathname)?.label ??
    "Gallery";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-md lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground"
        aria-label="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <PanelLeft />
      </Button>
      <span aria-hidden className="h-4 w-px bg-border" />
      <span className="text-sm text-muted-foreground">{current}</span>
      <div className="ml-auto">
        <ImageUpload />
      </div>
    </header>
  );
};

export default TopBar;
