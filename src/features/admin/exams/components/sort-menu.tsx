"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDown01,
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUp01,
  ArrowUpAZ,
  CalendarArrowDown,
  CalendarArrowUp,
  ListOrdered,
} from "lucide-react";

const EXAM_OPTIONS = [
  { label: "Title (descending)", value: "title:asc", icon: <ArrowUpAZ /> },
  { label: "Title (ascending)", value: "title:desc", icon: <ArrowDownAZ /> },
  { label: "Question No. (descending)", value: "questions:asc", icon: <ArrowDown01 /> },
  { label: "Question No. (ascending)", value: "questions:desc", icon: <ArrowUp01 /> },
  { label: "Newest (ascending)", value: "createdAt:desc", icon: <CalendarArrowDown /> },
  { label: "Newest (descending)", value: "createdAt:asc", icon: <CalendarArrowUp /> },
];

const QUESTION_OPTIONS = [
  { label: "Default order", value: "order:asc", icon: <ListOrdered /> },
  { label: "Question text (A-Z)", value: "text:asc", icon: <ArrowDownAZ /> },
  { label: "Question text (Z-A)", value: "text:desc", icon: <ArrowUpAZ /> },
];

const SortMenu = ({ mode = "exams" }: { mode?: "exams" | "questions" }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const options = mode === "questions" ? QUESTION_OPTIONS : EXAM_OPTIONS;
  const current = `${searchParams.get("sortBy") ?? (mode === "questions" ? "order" : "createdAt")}:${searchParams.get("sortOrder") ?? (mode === "questions" ? "asc" : "desc")}`;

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
        className={`flex items-center gap-1 font-medium text-sm ${mode === "questions" ? "text-gray-800" : "text-white"}`}
        aria-expanded={open}
      >
        Sort <ArrowDownWideNarrow size={14} />
      </button>

      {open && (
        <>
          <button className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} aria-label="Close menu" />
          <ul className="absolute right-0 top-full z-20 mt-2 w-60  border bg-white py-1 text-gray-700 shadow-lg">
            {options.map((o) => (
              <li key={o.value}>
                <button
                  onClick={() => select(o.value)}
                  className={` flex  gap-2  flex-row w-full px-3 py-2 text-left text-sm  hover:bg-blue-50 ${current === o.value ? "bg-blue-50 font-semibold" : ""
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