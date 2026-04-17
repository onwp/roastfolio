export default function RootLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-screen items-center justify-center"
    >
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span
          aria-hidden
          className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-accent animate-spin"
        />
        <span>Loading roasts…</span>
      </div>
    </div>
  );
}
