import ExamsScreen from '@/features/admin/exams/screen/exams-screen';
import { getDiplomas } from '@/features/dashboard/diplomas/apis/diploma.apis';
import { getExams } from '@/features/dashboard/exams/apis/exams.api';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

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

// Load every diploma by following the pagination until there is no next page
const getAllDiplomas = async (firstPage: Awaited<ReturnType<typeof getDiplomas>>) => {
  const diplomas = [...firstPage.diplomas];
  let nextPage = firstPage.nextPage;

  while (nextPage !== null) {
    const result = await getDiplomas(nextPage);
    diplomas.push(...result.diplomas);
    nextPage = result.nextPage;
  }

  return diplomas;
};

const Page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const params = flattenParams(await searchParams);

  // Default sort: newest first
  const sortBy =
    params.sortBy === 'title' || params.sortBy === 'questionsCount'
      ? params.sortBy
      : 'createdAt';
  const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

  // Fetch exams and the first page of diplomas in parallel
  const [data, firstDiplomaPage] = await Promise.all([
    getExams(params.diplomaId?.trim() ?? '', parsePage(params.page), { sortBy, sortOrder }),
    getDiplomas(),
  ]);

  const diplomas = await getAllDiplomas(firstDiplomaPage);

  return (
    <ExamsScreen
      exams={data.exams}
      diplomas={diplomas}
      page={data.page}
      limit={data.limit}
      total={data.total}
      totalPages={data.totalPages}
      params={params}
    />
  );
};

export default Page;