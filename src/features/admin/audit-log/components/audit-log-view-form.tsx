import Link from 'next/link';
import { ExternalLink, Trash2 } from 'lucide-react';

import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { Button } from '@/shared/components/ui/button';

import { getAuditLog } from '../apis/audit-log.api';

type Props = { params: Promise<{ id: string }> };

type AuditLog = Awaited<ReturnType<typeof getAuditLog>>;

// Text colors for the action and role labels
const ACTION_COLORS: Record<string, string> = {
  UPDATE: 'text-amber-700',
  CREATE: 'text-emerald-600',
  DELETE: 'text-red-600',
};

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: 'text-red-600',
  ADMIN: 'text-blue-600',
};

// Turn "SUPER_ADMIN" or "john doe" into "Super Admin" / "John Doe"
const capitalizeWords = (value: string) =>
  value
    .toLowerCase()
    .split(/[\s_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

// Example: "10:30:05 AM"
const formatTime = (date: Date) =>
  date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

// Example: "Friday, November 27, 2026"
const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

// Use the "keys" list when the log has one, otherwise use all metadata keys
const getUpdatedFields = (metadata: NonNullable<AuditLog['metadata']>): string[] => {
  const { keys } = metadata;

  if (Array.isArray(keys) && keys.length > 0) {
    return keys.filter((key): key is string => typeof key === 'string');
  }
  return Object.keys(metadata).filter((key) => key !== 'keys');
};

export default async function AuditLogViewForm({ params }: Props) {
  const { id } = await params;

  // Fetch the log and the auth token in parallel
  const [auditLog, jwt] = await Promise.all([getAuditLog(id), getAuthToken()]);

  // Only super admins see the delete button
  const isSuperAdmin = jwt?.user?.role === USER_role.superAdmin;

  const action = auditLog.action.toUpperCase();
  const createdAt = new Date(auditLog.createdAt);
  const entityName = capitalizeWords(auditLog.entityType);
  const entityHref = `/admin/${auditLog.entityType.toLowerCase()}/${auditLog.entityId}`;

  // Only show the fields that were changed, with their values
  const { metadata } = auditLog;
  const updatedFields = metadata ? getUpdatedFields(metadata) : [];
  const updatedMetadata = metadata
    ? Object.fromEntries(updatedFields.map((key) => [key, metadata[key]]))
    : null;

  return (
    <div>
      {/* Header: title, entity link and actions */}
      <div className="flex flex-col gap-3 border-t border-gray-100 bg-white px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h1 className="text-[18px] font-semibold">
            {entityName} {capitalizeWords(auditLog.action)} By {capitalizeWords(auditLog.actorUsername)}
          </h1>
          <p className="flex flex-row items-center gap-1 text-center text-sm text-gray-400">
            Entity:{' '}
            <Link
              href={entityHref}
              className="flex flex-row items-center justify-center gap-1 text-center underline wrap-break-word"
            >
              {entityName} [{auditLog.entityId}] <ExternalLink size={14} />
            </Link>
          </p>
        </div>
        <div className="flex flex-row gap-2.5 sm:shrink-0">
          {isSuperAdmin && (
            <Button className="w-full gap-2.5 rounded-none bg-red-600 p-4 hover:bg-red-700 sm:w-auto">
              <Trash2 />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="m-4 flex flex-col gap-2 bg-white p-4">
        <div>
          <span className="text-sm text-gray-400">Action</span>
          <p className={`text-sm font-bold wrap-break-word ${ACTION_COLORS[action] ?? 'text-gray-800'}`}>
            {auditLog.action}
          </p>
        </div>

        <div>
          <span className="text-sm text-gray-400">Method</span>
          <p className="text-sm text-gray-800">{auditLog.httpMethod}</p>
        </div>

        <div>
          <span className="text-sm text-gray-400">User</span>
          <p className="flex flex-col gap-1 text-sm text-gray-800">
            {auditLog.actorUsername}
            <span className="text-gray-500">Email: {auditLog.actorEmail}</span>
            <span className="text-gray-500">Ip Address: {auditLog.ipAddress}</span>
            <span
              className={`block text-xs wrap-break-word ${ROLE_COLORS[auditLog.actorRole.toUpperCase()] ?? 'text-gray-500'}`}
            >
              <span className="text-sm text-gray-500">Role: </span>
              {capitalizeWords(auditLog.actorRole)}
            </span>
          </p>
        </div>

        <div>
          <span className="text-sm text-gray-400">Entity</span>
          <Link
            href={entityHref}
            className="flex flex-row items-center gap-1 text-center text-sm text-gray-800 wrap-break-word"
          >
            {entityName}: [{auditLog.entityId}] <ExternalLink size={14} />
          </Link>
        </div>

        <div>
          <span className="text-sm text-gray-400">Date & Time</span>
          <time
            dateTime={auditLog.createdAt}
            className="flex flex-wrap items-center gap-2 text-sm text-gray-800 sm:flex-nowrap sm:whitespace-nowrap"
          >
            <span className="block">{formatTime(createdAt)}</span>
            <span aria-hidden="true">|</span>
            <span className="block">{formatDate(createdAt)}</span>
          </time>
        </div>

        <div>
          <span className="text-sm text-gray-400">
            {action === 'DELETE' ? 'Deleted Fields' : 'Updated Fields'}
          </span>
          <p className="mt-1 text-sm text-gray-800">
            {updatedFields.length ? updatedFields.join(', ') : '—'}
          </p>
        </div>

        <div>
          <span className="text-sm text-gray-400">Metadata</span>
          <pre className="mt-1 max-h-80 overflow-auto border bg-gray-200 p-3 text-xs whitespace-pre-wrap text-gray-800 wrap-break-word">
            {updatedMetadata ? JSON.stringify(updatedMetadata, null, 2) : '—'}
          </pre>
        </div>
      </div>
    </div>
  );
}