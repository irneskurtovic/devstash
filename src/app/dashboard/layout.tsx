import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { SidebarCollectionsSection, SidebarTypesSection } from "@/components/dashboard/SidebarSections";
import { SidebarUserSection } from "@/components/dashboard/SidebarUserSection";
import { TopBar } from "@/components/dashboard/TopBar";
import { SidebarInset, SidebarProvider, SidebarSeparator } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <SidebarProvider className="h-dvh">
      <AppSidebar footer={<SidebarUserSection />}>
        <SidebarTypesSection />
        <SidebarSeparator className="mx-0" />
        <SidebarCollectionsSection />
      </AppSidebar>
      <SidebarInset className="min-h-0 min-w-0">
        <TopBar />
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
