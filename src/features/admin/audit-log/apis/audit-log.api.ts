'use server';

import axios from 'axios';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS, LOGS_PER_PAGE } from '@/shared/constants/api.constants';
import { handleApiError } from '@/shared/utils/handle-api-error';

import type {
  AuditLogAction,
  AuditLogCategory,
  AuditLogDetailsApiResponse,
  AuditLogSortBy,
  AuditLogSortOrder,
  AuditLogsApiResponse,
  AuditLogsBatch,
  AuditLogsQuery,
} from '../types/audit-log-type';

type AuditLog = AuditLogDetailsApiResponse['payload']['auditLog'];

type ClearAuditLogsResponse = {
  status: boolean;
  code: number;
  payload: { deletedCount: number };
};

type DeleteAuditLogResponse = {
  status: boolean;
  code: number;
  message?: string;
};

// Allowed values for filters and sorting
const CATEGORIES: AuditLogCategory[] = ['DIPLOMA', 'EXAM', 'QUESTION', 'USER', 'SYSTEM'];
const ACTIONS: AuditLogAction[] = ['CREATE', 'UPDATE', 'DELETE', 'SET_IMMUTABLE', 'SEED_DATA'];
const SORT_FIELDS: AuditLogSortBy[] = ['action', 'user', 'entity', 'createdAt'];
const SORT_ORDERS: AuditLogSortOrder[] = ['asc', 'desc'];

// Roles allowed to view logs, and roles allowed to change them
const VIEWER_ROLES: readonly string[] = [USER_role.admin, USER_role.superAdmin];
const SUPER_ADMIN_ONLY: readonly string[] = [USER_role.superAdmin];

const MAX_PAGE_SIZE = 100;
const MAX_SEARCH_LENGTH = 200;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Throw if the value is not a valid UUID
const assertUuid = (value: string, message: string) => {
  if (!UUID_REGEX.test(value)) throw new Error(message);
};

// Redirect guests to login, reject wrong roles, and return the token
const requireToken = async (allowedRoles: readonly string[], forbiddenMessage: string) => {
  const jwt = await getAuthToken();
  if (!jwt?.token || !jwt.user) redirect('/login');
  if (!allowedRoles.includes(jwt.user.role)) throw new Error(forbiddenMessage);
  return jwt.token;
};

export async function getAuditLogs(query: AuditLogsQuery = {}): Promise<AuditLogsBatch> {
  const page = query.page ?? 1;
  const limit = query.limit ?? LOGS_PER_PAGE;
  const search = query.search?.trim();

  // Validate the input, since server actions can be called with any values
  if (!Number.isInteger(page) || page < 1) {
    throw new Error('Page must be a positive integer');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE) {
    throw new Error(`Page size must be an integer between 1 and ${MAX_PAGE_SIZE}`);
  }
  if (query.category && !CATEGORIES.includes(query.category)) {
    throw new Error('Invalid audit log category');
  }
  if (query.action && !ACTIONS.includes(query.action)) {
    throw new Error('Invalid audit log action');
  }
  if (query.sortBy && !SORT_FIELDS.includes(query.sortBy)) {
    throw new Error('Invalid audit log sort field');
  }
  if (query.sortOrder && !SORT_ORDERS.includes(query.sortOrder)) {
    throw new Error('Invalid audit log sort order');
  }
  if (query.actorUserId) {
    assertUuid(query.actorUserId, 'Actor user ID must be a valid UUID');
  }
  if (search && search.length > MAX_SEARCH_LENGTH) {
    throw new Error(`Search must be ${MAX_SEARCH_LENGTH} characters or fewer`);
  }

  const token = await requireToken(VIEWER_ROLES, 'Only admins can view audit logs');

  let body: AuditLogsApiResponse;
  try {
    const response = await axios.get<AuditLogsApiResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/audit-logs`,
      {
        // Axios skips undefined params, so empty filters are not sent
        params: {
          page,
          limit,
          category: query.category || undefined,
          action: query.action || undefined,
          actorUserId: query.actorUserId || undefined,
          sortBy: query.sortBy || undefined,
          sortOrder: query.sortOrder || undefined,
          search: search || undefined,
        },
        headers: HEADERS.authorization(token),
      },
    );
    body = response.data;
  } catch (error) {
    handleApiError(error, 'Could not load audit logs');
  }

  if (!body.status) throw new Error('Could not load audit logs');

  const { data, metadata } = body.payload;
  return {
    auditLogs: data,
    nextPage: metadata.page < metadata.totalPages ? metadata.page + 1 : null,
    page: metadata.page,
    limit: metadata.limit,
    total: metadata.total,
    totalPages: metadata.totalPages,
  };
}

export async function clearAuditLogs(): Promise<number> {
  const token = await requireToken(SUPER_ADMIN_ONLY, 'Only super admins can clear audit logs');

  let body: ClearAuditLogsResponse;
  try {
    const response = await axios.delete<ClearAuditLogsResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/audit-logs`,
      { headers: HEADERS.authorization(token) },
    );
    body = response.data;
  } catch (error) {
    handleApiError(error, 'Could not clear audit logs');
  }

  if (!body.status) throw new Error('Could not clear audit logs');

  // Refresh the list page
  revalidatePath('/admin/audit-log');
  return body.payload.deletedCount;
}

export async function getAuditLog(id: string): Promise<AuditLog> {
  assertUuid(id, 'Invalid audit log ID');

  const token = await requireToken(VIEWER_ROLES, 'Only admins can view audit logs');

  let body: AuditLogDetailsApiResponse;
  try {
    const response = await axios.get<AuditLogDetailsApiResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/audit-logs/${encodeURIComponent(id)}`,
      { headers: HEADERS.authorization(token) },
    );
    body = response.data;
  } catch (error) {
    handleApiError(error, 'Could not load audit log');
  }

  if (!body.status) throw new Error('Could not load audit log');
  return body.payload.auditLog;
}

export async function deleteAuditLog(id: string): Promise<void> {
  assertUuid(id, 'Invalid audit log ID');

  const token = await requireToken(SUPER_ADMIN_ONLY, 'Only super admins can delete audit logs');
  const encodedId = encodeURIComponent(id);

  let body: DeleteAuditLogResponse;
  try {
    const response = await axios.delete<DeleteAuditLogResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/audit-logs/${encodedId}`,
      { headers: HEADERS.authorization(token) },
    );
    body = response.data;
  } catch (error) {
    handleApiError(error, 'Could not delete audit log');
  }

  if (!body.status) throw new Error(body.message || 'Could not delete audit log');

  // Refresh the list page and the details page
  revalidatePath('/admin/audit-log');
  revalidatePath(`/admin/audit-log/${encodedId}`);
}