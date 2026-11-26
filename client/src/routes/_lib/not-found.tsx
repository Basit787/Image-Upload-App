import { ArrowLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const { history } = useRouter();
  const navigate = (delta: number) => history.go(delta);

  return (
    <div className="bg-glow flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="bg-linear-to-br from-(--brand-from) to-(--brand-to) bg-clip-text text-8xl font-extrabold tracking-tighter text-transparent">
        404
      </span>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground">
          The page you are looking for does not exist or has been moved.
        </p>
      </div>
      <Button variant="outline" className="mt-2" onClick={() => navigate(-1)}>
        <ArrowLeft />
        Go back
      </Button>
    </div>
  );
};

export default NotFound;
