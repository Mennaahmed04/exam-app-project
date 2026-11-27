import { AccountHeader } from "@/features/dashboard/account/components/account-header";
import { AccountSidebar } from "@/features/dashboard/account/components/account-sidebar";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-1 flex-col gap-5">
            <AccountHeader />
            <div className="flex flex-1 flex-col gap-4 md:flex-row md:gap-6">
                <div className="md:hidden">
                    <AccountSidebar />
                </div>
                <div className="hidden md:block">
                    <AccountSidebar />
                </div>
                <section className="min-w-0 flex-1 bg-white p-4 sm:p-6">{children}</section>
            </div>
        </div>
    );
}