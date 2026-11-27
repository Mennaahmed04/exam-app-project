'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Search,
  SlidersHorizontal,
} from 'lucide-react';

import type { Diploma } from '@/features/dashboard/diplomas/types/diploma-type';
import { Button } from '@/shared/components/ui/button';

type FilterKey = 'search' | 'immutable' | 'diplomaId';
type Filters = Record<FilterKey, string>;

type FilterFormProps = {
  diplomas: Diploma[];
  activeFilters: Filters;
  currentParams: string;
};

type SelectBoxProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
};

// URL params controlled by this form
const FILTER_KEYS: FilterKey[] = ['search', 'immutable', 'diplomaId'];
const EMPTY_FILTERS: Filters = { search: '', immutable: '', diplomaId: '' };

// Copy the current URL params, then set or remove each filter (the page is reset)
const buildParams = (currentParams: string, filters: Filters) => {
  const next = new URLSearchParams(currentParams);

  FILTER_KEYS.forEach((key) => {
    const value = filters[key].trim();
    if (value) next.set(key, value);
    else next.delete(key);
  });

  next.delete('page');
  return next;
};

// Select box with a custom arrow icon
const SelectBox = ({ label, value, onChange, children }: SelectBoxProps) => (
  <div className="relative w-full sm:max-w-50">
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full appearance-none border bg-white px-3 pr-9 text-sm text-gray-600 outline-none focus:border-blue-600"
    >
      {children}
    </select>
    <ChevronDown
      size={16}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
    />
  </div>
);

const FilterForm = ({ diplomas, activeFilters, currentParams }: FilterFormProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // Local form state, starts from the filters in the URL
  const [search, setSearch] = useState(activeFilters.search);
  const [immutable, setImmutable] = useState(activeFilters.immutable);
  const [diplomaId, setDiplomaId] = useState(activeFilters.diplomaId);

  const navigateWithParams = (next: URLSearchParams) => {
    const query = next.toString();
    startTransition(() => router.push(query ? `${pathname}?${query}` : pathname));
  };

  // Apply the selected filters
  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateWithParams(buildParams(currentParams, { search, immutable, diplomaId }));
  };

  // Reset the form and remove all filters from the URL
  const handleClear = () => {
    setSearch('');
    setImmutable('');
    setDiplomaId('');
    navigateWithParams(buildParams(currentParams, EMPTY_FILTERS));
  };

  return (
    <form onSubmit={handleApply} className="space-y-3 p-4">
      {/* Title search */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
          className="h-10 w-full border bg-white px-3 pr-9 text-sm outline-none focus:border-blue-600"
        />
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
      </div>

      {/* Diploma and immutability filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <SelectBox label="Filter by diploma" value={diplomaId} onChange={setDiplomaId}>
          <option value="">Diploma</option>
          {diplomas.map((diploma) => (
            <option key={diploma.id} value={diploma.id}>
              {diploma.title}
            </option>
          ))}
        </SelectBox>

        <SelectBox
          label="Filter by diploma immutability"
          value={immutable}
          onChange={setImmutable}
        >
          <option value="" disabled>
            Immutability
          </option>
          <option value="true">Immutable</option>
          <option value="false">Mutable</option>
          <option value="none">None</option>
        </SelectBox>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="rounded-none px-4 text-sm text-gray-500 hover:text-gray-800"
        >
          Clear
        </button>
        <Button type="submit" variant="secondary" disabled={isPending} className="rounded-none px-4">
          Apply
        </Button>
      </div>
    </form>
  );
};

const ExamsFilters = ({ diplomas }: { diplomas: Diploma[] }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(true);

  const queryString = searchParams.toString();
  const previousQuery = useRef(queryString);

  // Filters currently applied in the URL
  const activeFilters: Filters = {
    search: searchParams.get('search') ?? '',
    immutable: searchParams.get('immutable') ?? '',
    diplomaId: searchParams.get('diplomaId') ?? '',
  };

  // Refresh the server data whenever the URL query changes
  useEffect(() => {
    if (previousQuery.current === queryString) return;
    previousQuery.current = queryString;
    router.refresh();
  }, [queryString, router]);

  return (
    <section className="m-4 overflow-hidden border bg-white">
      {/* Header with show / hide toggle */}
      <div className="flex items-center justify-between rounded-none bg-blue-600 px-4 py-2 text-sm font-medium text-white">
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={16} /> Search &amp; Filters
        </span>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex items-center gap-1 text-xs"
          aria-expanded={open}
        >
          {open ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
          {open ? 'Hide' : 'Show'}
        </button>
      </div>

      {/* The key resets the form state when the URL filters change */}
      {open && (
        <FilterForm
          key={JSON.stringify(Object.values(activeFilters))}
          diplomas={diplomas}
          activeFilters={activeFilters}
          currentParams={queryString}
        />
      )}
    </section>
  );
};

export default ExamsFilters;