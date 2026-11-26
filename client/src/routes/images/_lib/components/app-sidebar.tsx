import { Brand } from "@/components/brand";
import { ConfirmDialog } from "@/routes/images/_lib/components/confirm-dialog";
import { AppAvatar } from "@/components/common/app-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSignOut } from "@/routes/(auth)/_lib/api/hook";
import { binImagesQueryOptions } from "@/routes/images/bin/_lib/api/hook";
import { profileQueryOptions } from "@/routes/images/profile/_lib/api/hook";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { NAV_ITEMS, PROFILE_ITEM } from "./nav-items";

const AppSidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { pathname } = useLocation();
  const signOut = useSignOut();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const { data: user } = useQuery(profileQueryOptions);
  const { data: bin } = useQuery(binImagesQueryOptions);

  const binCount = bin?.length ?? 0;

  return (
    <div className="flex h-full flex-col gap-6 p-3">
      <Link to="/images" onClick={onNavigate} className="px-2 pt-2">
        <Brand />
      </Link>

      <nav className="flex flex-col gap-0.5">
        <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">
          Library
        </p>
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="size-4" />
              <span className="flex-1">{label}</span>
              {to === "/images/bin" && binCount > 0 && (
                <span className="text-xs tabular-nums text-muted-foreground">
                  {binCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1">
        <div className="flex items-center gap-1">
          <Link
            to={PROFILE_ITEM.to}
            onClick={onNavigate}
            aria-label="Open profile"
            aria-current={pathname === PROFILE_ITEM.to ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors",
              pathname === PROFILE_ITEM.to
                ? "bg-sidebar-accent"
                : "hover:bg-sidebar-accent/60"
            )}
          >
            <AppAvatar
              src={user?.image}
              name={user?.name}
              className="size-8"
              fallbackClassName="bg-sidebar-accent text-sm font-semibold text-sidebar-accent-foreground"
            />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label="Log out"
            onClick={() => setLogoutOpen(true)}
          >
            <LogOut />
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        icon={LogOut}
        destructive
        title="Log out?"
        description="You'll need to sign in again to see your gallery."
        confirmLabel="Log out"
        onConfirm={() => {
          setLogoutOpen(false);
          signOut.mutate();
        }}
      />
    </div>
  );
};

export default AppSidebar;
