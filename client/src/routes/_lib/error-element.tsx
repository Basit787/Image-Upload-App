import { ArrowLeft, TriangleAlert } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const ErrorPage = ({ error }: ErrorComponentProps) => {
  console.error("Error caught by router:", error);

  const errorMessage = "Something went wrong.";

  const { history } = useRouter();
  const navigate = (delta: number) => history.go(delta);

  return (
    <div className="bg-glow flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-7" />
      </span>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Oops!</h1>
        <p className="text-muted-foreground">{errorMessage}</p>
      </div>
      <Button variant="outline" className="mt-2" onClick={() => navigate(-1)}>
        <ArrowLeft />
        Go back
      </Button>
    </div>
  );
};

export default ErrorPage;
