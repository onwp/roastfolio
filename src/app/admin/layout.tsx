import { SidebarNav } from "@/components/admin/sidebar-nav";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {/* Mobile warning */}
      <div className="lg:hidden flex items-center justify-center min-h-screen p-8 text-center">
        <div>
          <p className="text-lg font-semibold text-foreground mb-2">Desktop Required</p>
          <p className="text-sm text-muted-foreground">Use desktop for admin panel</p>
        </div>
      </div>
      {/* Desktop layout */}
      <div className="hidden lg:block">
        <SidebarNav />
        <main className="lg:pl-60">
          <div className="p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
