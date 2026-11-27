"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import AdminSidebar from "@/shared/components/admin-side-bar";

export default function MobileAdminSidebar() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 md:hidden">
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="grid size-10 place-items-center text-gray-700"
                    aria-label="Open navigation"
                >
                    <Menu size={22} />
                </button>
                <span className="text-sm font-semibold text-gray-800">Exam App</span>
                <div className="size-10" aria-hidden="true" />
            </header>

            {open && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setOpen(false)}
                        aria-label="Close navigation"
                    />
                    <aside className="relative h-dvh w-[min(18rem,85vw)] border-r border-gray-700 bg-gray-800">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-3 z-10 grid size-9 place-items-center text-white"
                            aria-label="Close navigation"
                        >
                            <X size={20} />
                        </button>
                        <AdminSidebar onNavigate={() => setOpen(false)} />
                    </aside>
                </div>
            )}
        </>
    );
}
