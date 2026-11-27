
import Breadcrumbs from "@/shared/components/breadcrumbs";
import Sidebar from "@/shared/components/diploma-side-bar";
import MobileDiplomaSidebar from "@/shared/components/mobile-diploma-sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#F8F9FB]">

            <aside className="hidden h-full w-70 shrink-0 border-r bg-white md:block">
                <Sidebar />
            </aside>

            <div className="flex h-screen min-w-0 flex-1 flex-col">
                <MobileDiplomaSidebar />
                <main className="h-full flex-1 overflow-y-auto">
                    <div className="flex min-h-full flex-col p-3 sm:p-5">
                        <Breadcrumbs />
                        <div className="flex flex-1 flex-col">{children}</div>
                    </div>
                </main>
            </div>

        </div>
    );
}