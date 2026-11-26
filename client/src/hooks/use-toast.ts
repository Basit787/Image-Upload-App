import { toast } from "sonner";

export const useToast = () => ({
  successToast: (message: string) => toast.success(message),
  errorToast: (error: unknown, fallback: string) =>
    toast.error(error instanceof Error && error.message ? error.message : fallback),
});
