import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>&copy; {new Date().getFullYear()}</span>
            <span className="font-semibold text-foreground">RoastFolio</span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link
              href="/api/feed"
              className="hover:text-foreground transition-colors"
            >
              RSS
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
