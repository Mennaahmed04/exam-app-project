import { getAuditLogs } from '@/features/admin/audit-log/apis/audit-log.api';
import AuditLogScreen from '@/features/admin/audit-log/screen/audit-log-screen';
import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import type {
  AuditLogAction,
  AuditLogCategory,
  AuditLogSortBy,
  AuditLogSortOrder,
} from '@/features/admin/audit-log/types/audit-log-type';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Number of logs per page
const PAGE_LIMIT = 20;

// Allowed values for each filter / sort option
const CATEGORIES: AuditLogCategory[] = ['DIPLOMA', 'EXAM', 'QUESTION', 'USER', 'SYSTEM'];
const ACTIONS: AuditLogAction[] = ['CREATE', 'UPDATE', 'DELETE', 'SET_IMMUTABLE', 'SEED_DATA'];
const SORT_FIELDS: AuditLogSortBy[] = ['action', 'user', 'entity', 'createdAt'];
const SORT_ORDERS: AuditLogSortOrder[] = ['asc', 'desc'];

// Return the value only if it exists in the allowed list
const pickAllowed = <T extends string>(allowed: readonly T[], value?: string): T | undefined =>
  allowed.find((item) => item === value);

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

const Page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const params = flattenParams(await searchParams);

  // Fetch logs and auth token in parallel
  const [data, jwt] = await Promise.all([
    getAuditLogs({
      page: parsePage(params.page),
      limit: PAGE_LIMIT,
      category: pickAllowed(CATEGORIES, params.category),
      action: pickAllowed(ACTIONS, params.action),
      actorUserId: params.actorUserId,
      sortBy: pickAllowed(SORT_FIELDS, params.sortBy),
      sortOrder: pickAllowed(SORT_ORDERS, params.sortOrder),
      search: params.search?.trim() || undefined,
    }),
    getAuthToken(),
  ]);

  // Only super admins can clear logs
  const canClearLogs = jwt?.user?.role === USER_role.superAdmin;

  return (
    <AuditLogScreen
      auditLogs={data.auditLogs}
      page={data.page}
      limit={data.limit}
      total={data.total}
      totalPages={data.totalPages}
      params={params}
      canClearLogs={canClearLogs}
    />
  );
};

export default Page;