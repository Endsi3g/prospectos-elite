import { AppSidebar } from "@/components/layout/app-sidebar";
import { FaviconSearch } from "@/components/ui/favicon-search";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto">
        <header className="h-20 border-b flex items-center justify-between px-8 sticky top-0 bg-background/80 backdrop-blur-md z-10 gap-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap">
            <span>Dashboard</span>
            <span className="text-border">/</span>
            <span className="text-foreground font-medium">Overview</span>
          </div>
          <div className="flex-1 max-w-xl">
            <FaviconSearch />
          </div>
          <div className="flex items-center gap-4 whitespace-nowrap">
            <button className="text-sm font-medium hover:text-primary transition-colors">Documentation</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
