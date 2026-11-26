import {
  createFileRoute,
  Navigate,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import AppSidebar from "@/routes/images/_lib/components/app-sidebar";
import TopBar from "@/routes/images/_lib/components/top-bar";
import { AppSheet } from "@/components/common/app-sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuthStore } from "../(auth)/_lib/utils";
import ErrorPage from "../_lib/error-element";

export const Route = createFileRoute("/images")({
  beforeLoad: () => {
    if (!useAuthStore.getState().isToken) {
      throw redirect({ to: "/", replace: true });
    }
  },
  component: ProtectedRoutes,
  errorComponent: ErrorPage,
});

function ProtectedRoutes() {
  const isToken = useAuthStore((state) => state.isToken);
  const isMobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isToken) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-background">
      {!isMobile && !collapsed && (
        <aside className="sticky top-0 h-screen w-60 shrink-0 border-r border-sidebar-border bg-sidebar">
          <AppSidebar />
        </aside>
      )}
      {isMobile && (
        <AppSheet
          open={mobileOpen}
          onOpenChange={setMobileOpen}
          title="Navigation"
          hideHeader
          side="left"
          className="w-64 bg-sidebar p-0"
        >
          <AppSidebar onNavigate={() => setMobileOpen(false)} />
        </AppSheet>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div aria-hidden className="bg-glow pointer-events-none absolute inset-0" />
        <TopBar
          onToggleSidebar={() =>
            isMobile ? setMobileOpen(true) : setCollapsed((value) => !value)
          }
        />
        <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
