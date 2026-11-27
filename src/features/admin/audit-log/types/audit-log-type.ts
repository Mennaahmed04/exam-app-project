
export interface AuditLogMetadata {
  keys?: string[];
  title?: string;
  [key: string]: unknown;
}

export interface AuditLog {
  id: string;
  createdAt: string;
  actorUserId: string;
  actorUsername: string;
  actorEmail: string;
  actorRole: string;
  category: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: AuditLogMetadata | null;
  ipAddress: string;
  userAgent: string;
  httpMethod: string;
  path: string;
}

export type AuditLogCategory = "DIPLOMA" | "EXAM" | "QUESTION" | "USER" | "SYSTEM";
export type AuditLogAction = "CREATE" | "UPDATE" | "DELETE" | "SET_IMMUTABLE" | "SEED_DATA";
export type AuditLogSortBy = "action" | "user" | "entity" | "createdAt";
export type AuditLogSortOrder = "asc" | "desc";

export interface AuditLogsQuery {
  page?: number;
  limit?: number;
  category?: AuditLogCategory;
  action?: AuditLogAction;
  actorUserId?: string;
  sortBy?: AuditLogSortBy;
  sortOrder?: AuditLogSortOrder;
  search?: string;
}

// raw shape sent by the backend 
export interface AuditLogsApiResponse {
  status: boolean;
  code: number;
  payload: {
    data: AuditLog[];
    metadata: { page: number; limit: number; total: number; totalPages: number };
  };
}

export interface AuditLogDetailsApiResponse {
  status: boolean;
  code: number;
  payload: { auditLog: AuditLog };
}

export interface AuditLogsBatch {
  auditLogs: AuditLog[];
  nextPage: number | null;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}