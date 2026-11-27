"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Code, Folder, GraduationCapIcon, LogOut, MoreVertical, User, User2, Bolt } from "lucide-react";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { useProfile } from "@/features/dashboard/account/hooks/use-profile";

const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();
  const menuItems = [
    {
      name: "Diplomas",
      icon: <GraduationCapIcon />,
      path: "/diplomas",
    },
    {
      name: "Account Settings",
      icon: <User2 />,
      path: "/account-setting",
    },
  ];
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { data: user, isLoading, isError } = useProfile();
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);
  const handleLogout = () => signOut({ callbackUrl: "/login" });
  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : "";
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return (
    <aside className="w-70 min-h-screen bg-blue-50 border-r border-blue-100 flex flex-col sticky top-0">

      {/* Logo Section */}
      <div className="pt-10 px-8 flex flex-col items-start">
        <Image
          src="/FinalLogo.svg"
          alt="Elevate Logo"
          width={192}
          height={37}
          priority
          className="object-contain"
        />

        <div className="flex items-center gap-3 mt-1 mb-12">
          <div className="relative grid place-items-center w-9 h-9   ">
            <Folder className="col-start-1 row-start-1 w-7 h-7 text-white " fill="#155DFC" strokeWidth={1} />
            <Code className="col-start-1 row-start-1 w-3 h-3 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-semibold text-blue-600 tracking-tight">
            Exam App
          </span>
        </div>
      </div>

      {/* Navigation */}

      <nav className="flex-1  w-full flex flex-col items-center">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.path ||
            pathname.startsWith(item.path + "/") ||
            (item.path === "/diplomas" && pathname.startsWith("/exams"));

          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onNavigate}
              className={`w-[90%] flex items-center text-[16px] gap-4 px-6 py-4 transition-all duration-300 mb-2  border ${isActive
                ? "bg-blue-100 text-blue-600  border-blue-500"
                : "text-gray-500 hover:bg-blue-100  border-transparent"
                }`}
            >
              <span className={`shrink-0 ${isActive ? "text-blue-600" : "text-gray-400"}`}>
                {item.icon}
              </span>
              <span className="text-[15px]">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* (User Profile + Dropdown) */}
      <div className="relative p-6  mt-auto">

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="absolute bottom-20 left-4 w-60 bg-white border border-gray-100  overflow-hidden z-50">
            <Link href="/account-setting" onClick={onNavigate} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-[#4F4F4F]">
              <User size={18} className="text-gray-400" />
              <span className="text-sm font-medium">Account</span>
            </Link>

            {/* for Admin only*/}
            {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
              <Link href="/admin/diplomas" onClick={onNavigate} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-[#4F4F4F] border-t border-gray-100">
                <Bolt size={18} className="text-gray-400" />
                <span className="text-sm font-medium">Dashboard</span>
              </Link>
            )}

            <button
              onClick={() => {
                onNavigate?.();
                handleLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-red-500 border-t border-gray-100"
            >
              <LogOut size={18} className="rotate-180" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        )}


        <div
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-3 px-2 py-2  cursor-pointer hover:bg-blue-100 transition-colors"
        >
          <div className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-blue-600 font-bold text-white">
            {user?.profilePhoto && failedPhotoUrl !== user.profilePhoto ? (
              <Image
                src={user.profilePhoto}
                alt={`${fullName || "User"} profile photo`}
                fill
                sizes="40px"
                className="object-cover"
                onError={() => setFailedPhotoUrl(user.profilePhoto)}
              />
            ) : initials ? (
              initials
            ) : (
              <User size={20} aria-hidden="true" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-blue-600 truncate">
              {user ? fullName || user.username : isLoading ? "Loading..." : "Profile unavailable"}
            </p>
            <p className="text-[11px] text-gray-400 truncate">
              {user?.email ?? (isError ? "Could not load account info" : "")}
            </p>
          </div>
          <MoreVertical size={16} className="text-gray-400" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;