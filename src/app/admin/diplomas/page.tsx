import DiplomasScreen from '@/features/admin/diplomas/screen/diplomas-screen';
import { getDiplomas } from '@/features/dashboard/diplomas/apis/diploma.apis';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Number of diplomas per page
const PAGE_LIMIT = 12;

// Keep only the first value when a param appears multiple times
const flattenParams = (
  raw: Record<string, string | string[] | undefined>,
): Record<string, string | undefined> =>
  Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );

// Fall back to page 1 for invalid or missing page numbers
const parsePage = (value?: string): number => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

// Convert "true" / "false" to a boolean, anything else means no filter
const parseBoolean = (value?: string): boolean | undefined => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

const Page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const params = flattenParams(await searchParams);
  const page = parsePage(params.page);

  const data = await getDiplomas(page, PAGE_LIMIT, {
    search: params.search?.trim() || undefined,
    immutable: parseBoolean(params.immutable),
    // Default sort: newest first
    sortBy: params.sortBy === 'title' ? 'title' : 'createdAt',
    sortOrder: params.sortOrder === 'asc' ? 'asc' : 'desc',
  });

  return (
    <DiplomasScreen
      diplomas={data.diplomas}
      page={page}
      limit={PAGE_LIMIT}
      total={data.total}
      totalPages={data.totalPages}
      params={params}
    />
  );
};

export default Page;