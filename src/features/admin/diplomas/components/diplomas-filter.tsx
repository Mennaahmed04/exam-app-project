"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, SlidersHorizontal, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

const DiplomasFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const previousQuery = useRef(queryString);
  const [open, setOpen] = useState(true);
  const activeSearch = searchParams.get("search") ?? "";
  const activeImmutable = searchParams.get("immutable") ?? "";

  useEffect(() => {
    if (previousQuery.current === queryString) return;
    previousQuery.current = queryString;
    router.refresh();
  }, [queryString, router]);

  return (
    <section className="overflow-hidden  border bg-white m-4">
      {/* header */}
      <div className="flex items-center justify-between bg-blue-600 px-4 py-2 text-sm font-medium text-white rounded-none  ">
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={16} /> Search &amp; Filters
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 text-xs"
          aria-expanded={open}
        >
          {open ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
          {open ? "Hide" : "Show"}
        </button>
      </div>

      {open && (
        <FilterForm
          key={JSON.stringify([activeSearch, activeImmutable])}
          activeSearch={activeSearch}
          activeImmutable={activeImmutable}
          currentParams={queryString}
        />
      )}
    </section>
  );
};

const FilterForm = ({
  activeSearch,
  activeImmutable,
  currentParams,
}: {
  activeSearch: string;
  activeImmutable: string;
  currentParams: string;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(activeSearch);
  const [immutable, setImmutable] = useState(activeImmutable);

  const push = (next: URLSearchParams) => {
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(currentParams);

    if (search.trim()) next.set("search", search.trim());
    else next.delete("search");

    if (immutable) next.set("immutable", immutable);
    else next.delete("immutable");

    next.delete("page");
    push(next);
  };

  const handleClear = () => {
    setSearch("");
    setImmutable("");
    const next = new URLSearchParams(currentParams);
    next.delete("search");
    next.delete("immutable");
    next.delete("page");
    push(next);
  };

  return (
    <form onSubmit={handleApply} className="space-y-3 p-4">
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title"
          className="h-10 w-full  border bg-white px-3 pr-9 text-sm outline-none focus:border-blue-600"
        />
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
      </div>

      <div className="relative w-full sm:max-w-50">
        <select
          value={immutable}
          onChange={(e) => setImmutable(e.target.value)}
          className="h-10 w-full appearance-none  border bg-white px-3 pr-9 text-sm text-gray-600 outline-none focus:border-blue-600"
        >
          <option value="" disabled>Immutability</option>
          <option value="true">Immutable</option>
          <option value="false">Mutable</option>
          <option value="none">None</option>
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={handleClear} className="rounded-none text-sm text-gray-500 hover:text-gray-800 px-4">
          Clear
        </button>
        <Button type="submit" variant="secondary" disabled={isPending} className="rounded-none px-4">
          Apply
        </Button>
      </div>
    </form>
  );
};

export default DiplomasFilters;