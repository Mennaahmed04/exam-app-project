
import AdminSidebar from "@/shared/components/admin-side-bar";
import MobileAdminSidebar from "@/shared/components/mobile-admin-sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-dvh w-full overflow-hidden bg-[#F8F9FB]">
            <aside className="hidden h-dvh w-70 shrink-0 border-r bg-white md:block">
                <AdminSidebar />
            </aside>

            <div className="flex h-dvh min-w-0 flex-1 flex-col">
                <MobileAdminSidebar />
                <main className="h-full min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}