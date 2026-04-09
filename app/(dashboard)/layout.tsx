import { SidebarNav } from "@/components/sidebar-nav";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[18rem_1fr]">
      <SidebarNav />
      <main className="p-4 md:p-6 lg:p-8">{children}</main>
    </div>
  );
}
