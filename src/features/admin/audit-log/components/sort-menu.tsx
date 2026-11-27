"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDownAZ, ArrowUpAZ, ArrowDownWideNarrow, CalendarArrowDown, CalendarArrowUp } from "lucide-react";

const OPTIONS = [
  { label: "Action (descending)", value: "action:desc", icon: <ArrowDownAZ /> },
  { label: "Action (ascending)", value: "action:asc", icon: <ArrowUpAZ /> },

  { label: "User (descending)", value: "user:desc", icon: <ArrowDownAZ /> },
  { label: "User (ascending)", value: "user:asc", icon: <ArrowUpAZ /> },

  { label: "Entity (descending)", value: "entity:desc", icon: <ArrowDownAZ /> },
  { label: "Entity (ascending)", value: "entity:asc", icon: <ArrowUpAZ /> },

  { label: "Newest (descending)", value: "createdAt:desc", icon: <CalendarArrowDown /> },
  { label: "Newest (ascending)", value: "createdAt:asc", icon: <CalendarArrowUp /> },
];

const SortMenu = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const current = `${searchParams.get("sortBy") ?? "createdAt"}:${searchParams.get("sortOrder") ?? "desc"}`;

  const select = (value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    const [sortBy, sortOrder] = value.split(":");
    next.set("sortBy", sortBy);
    next.set("sortOrder", sortOrder);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
    setOpen(false);
  };

  return (
    <div className="relative flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-white font-medium text-sm "
        aria-expanded={open}
      >
        Sort <ArrowDownWideNarrow size={14} />
      </button>

      {open && (
        <>
          <button className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} aria-label="Close menu" />
          <ul className="absolute right-0 top-full z-20 mt-2 w-50  border bg-white py-1 text-gray-700 shadow-lg">
            {OPTIONS.map((o) => (
              <li key={o.value}>
                <button
                  onClick={() => select(o.value)}
                  className={` flex  gap-2 flex-row w-full px-3 py-2 text-left text-sm  hover:bg-blue-50 ${current === o.value ? "bg-blue-50 font-semibold" : ""
                    }`}
                >
                  <span className='text-gray-500 ' >{o.icon}</span> {o.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default SortMenu;