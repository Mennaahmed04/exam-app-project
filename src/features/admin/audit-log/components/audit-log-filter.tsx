'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, SlidersHorizontal, X } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

import type { AuditLogAction, AuditLogCategory } from '../types/audit-log-type';

type CurrentParams = Record<string, string | undefined>;

type FiltersProps = {
  activeCategory: string;
  activeAction: string;
  activeUser: string;
  currentParams: CurrentParams;
};

type SelectFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: readonly string[];
  formatLabel?: (value: string) => string;
};

// Allowed filter values
const CATEGORIES: AuditLogCategory[] = ['DIPLOMA', 'EXAM', 'QUESTION', 'USER', 'SYSTEM'];
const ACTIONS: AuditLogAction[] = ['CREATE', 'UPDATE', 'DELETE', 'SET_IMMUTABLE', 'SEED_DATA'];

// Params controlled by this form (page is reset when filters change)
const FILTER_KEYS: readonly string[] = ['category', 'action', 'search', 'page'];

// Keep every URL param except the ones this form controls
const buildBaseParams = (currentParams: CurrentParams) => {
  const next = new URLSearchParams();
  Object.entries(currentParams).forEach(([key, value]) => {
    if (value && !FILTER_KEYS.includes(key)) next.set(key, value);
  });
  return next;
};

// Select box with an "all" option and a custom arrow icon
const SelectField = ({ value, onChange, placeholder, options, formatLabel }: SelectFieldProps) => (
  <span className="relative block">
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full appearance-none border bg-white px-3 pr-9 text-sm font-normal text-gray-700 outline-none focus:border-blue-600"
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {formatLabel ? formatLabel(option) : option}
        </option>
      ))}
    </select>
    <ChevronDown
      size={16}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
    />
  </span>
);

const FilterForm = ({ activeCategory, activeAction, activeUser, currentParams }: FiltersProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // Local form state, starts from the filters in the URL
  const [category, setCategory] = useState(activeCategory);
  const [action, setAction] = useState(activeAction);
  const [user, setUser] = useState(activeUser);

  const navigateWithParams = (next: URLSearchParams) => {
    const query = next.toString();
    startTransition(() => router.push(query ? `${pathname}?${query}` : pathname));
  };

  // Apply the selected filters
  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = buildBaseParams(currentParams);

    if (category) next.set('category', category);
    if (action) next.set('action', action);
    if (user.trim()) next.set('search', user.trim());
    navigateWithParams(next);
  };

  // Reset the form and remove all filters from the URL
  const handleClear = () => {
    setCategory('');
    setAction('');
    setUser('');
    navigateWithParams(buildBaseParams(currentParams));
  };

  return (
    <form onSubmit={handleApply} className="space-y-3 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SelectField
          value={category}
          onChange={setCategory}
          placeholder="All categories"
          options={CATEGORIES}
        />

        <SelectField
          value={action}
          onChange={setAction}
          placeholder="All actions"
          options={ACTIONS}
          formatLabel={(value) => value.replaceAll('_', ' ')}
        />

        {/* User search with a clear button */}
        <div className="relative">
          <input
            type="text"
            value={user}
            onChange={(event) => setUser(event.target.value)}
            className="h-10 w-full border bg-white px-3 pr-9 text-sm"
            placeholder="Username or email"
          />
          {user && (
            <button
              type="button"
              aria-label="Clear user search"
              onClick={() => setUser('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-700 hover:text-red-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3">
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

const AuditLogsFilters = (props: FiltersProps) => {
  const [open, setOpen] = useState(true);
  const { activeCategory, activeAction, activeUser } = props;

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
          key={JSON.stringify([activeCategory, activeAction, activeUser])}
          {...props}
        />
      )}
    </section>
  );
};

export default AuditLogsFilters;