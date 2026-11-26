import { Link, Navigate } from "@tanstack/react-router";
import { Images } from "lucide-react";
import type { ReactNode } from "react";
import { BlurFade } from "@/components/blur-fade";
import { Brand } from "@/components/brand";
import { useAuthStore } from "../utils";

const AUTH_TABS = [
  { label: "Sign in", to: "/" },
  { label: "Create account", to: "/register" },
] as const;

const AuthLayout = ({ children }: { children: ReactNode }) => {
  const isToken = useAuthStore((state) => state.isToken);

  if (isToken) return <Navigate to="/images" replace />;

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-(--brand-from) to-(--brand-to) p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <span className="flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <Images className="size-5" />
          </span>
          Image Gallery
        </span>
        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="text-4xl leading-tight font-bold tracking-tight">
            All your photos, beautifully organised.
          </h2>
          <p className="text-white/80">
            Upload, preview and download your images. Deleted something by
            mistake? It waits in the bin for 30 days.
          </p>
        </div>
        <p className="relative z-10 text-sm text-white/70">
          © {new Date().getFullYear()} Image Gallery
        </p>
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 -right-24 grid -translate-y-1/2 rotate-12 grid-cols-3 gap-4"
        >
          {Array.from({ length: 9 }, (_, index) => (
            <div
              key={index}
              className="size-32 rounded-3xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm"
            />
          ))}
        </div>
      </aside>

      <main className="bg-glow flex items-center justify-center p-6 sm:p-10">
        <BlurFade delay={0.25 * 0.05} className="w-full max-w-sm space-y-8">
          <Brand className="lg:hidden" />
          <nav className="grid grid-cols-2 rounded-xl bg-muted p-1 text-sm font-medium">
            {AUTH_TABS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                replace
                className="rounded-lg px-3 py-1.5 text-center text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{
                  className: "bg-card text-foreground shadow-sm",
                }}
                activeOptions={{ exact: true }}
              >
                {label}
              </Link>
            ))}
          </nav>
          {children}
        </BlurFade>
      </main>
    </div>
  );
};

export default AuthLayout;
