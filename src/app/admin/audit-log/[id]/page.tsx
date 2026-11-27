import { getAuditLog } from '@/features/admin/audit-log/apis/audit-log.api';
import AuditLogViewForm from '@/features/admin/audit-log/components/audit-log-view-form';
import AdminBreadcrumb from '@/shared/components/admin-breadcrumbs';

type Props = { params: Promise<{ id: string }> };


const capitalizeWords = (value: string) =>
  value
    .toLowerCase()
    .split(/[\s_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export default async function AuditLogPage({ params }: Props) {
  const { id } = await params;
  const auditLog = await getAuditLog(id);

  
  const currentLabel = `${capitalizeWords(auditLog.entityType)} ${capitalizeWords(auditLog.action)} By ${capitalizeWords(auditLog.actorUsername)}`;

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: 'Audit Log', href: '/admin/audit-log' },
          { label: currentLabel },
        ]}
      />
      <AuditLogViewForm params={params} />
    </div>
  );
}