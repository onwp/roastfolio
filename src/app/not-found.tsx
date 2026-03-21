import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold font-mono text-accent mb-4">404</h1>
        <p className="text-lg text-muted-foreground mb-6">
          This page escaped the roast.
        </p>
        <Link
          href="/"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors"
        >
          Back to Gallery
        </Link>
      </div>
    </div>
  );
}
