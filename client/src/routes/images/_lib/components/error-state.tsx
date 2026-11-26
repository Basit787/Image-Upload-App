export const ErrorState = ({ message }: { message: string }) => (
  <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
    {message}
  </div>
);
