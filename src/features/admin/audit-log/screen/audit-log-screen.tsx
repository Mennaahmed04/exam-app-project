import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import type { AuditLog } from "../types/audit-log-type";
import AuditLogsFilters from "../components/audit-log-filter";
import AuditLogsTable from "../components/audit-log-table";
import AuditLogToolbar from "../components/audit-log-toolbar";


type Props = {
  auditLogs: AuditLog[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  params: Record<string, string | undefined>;
  canClearLogs: boolean;
};

const AuditLogScreen = ({
  auditLogs,
  page,
  limit,
  total,
  totalPages,
  params,
  canClearLogs,
}: Props) => {
  return (
    <>
      <AdminBreadcrumb items={[{ label: "Audit Log" }]} />

      
      <AuditLogToolbar
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        params={params}
        canClearLogs={canClearLogs}
      />
      <AuditLogsFilters
        activeCategory={params.category ?? ""}
        activeAction={params.action ?? ""}
        activeUser={params.search ?? ""}
        currentParams={params}
      />
      <AuditLogsTable
        auditLogs={auditLogs}
        canView
        canDelete={canClearLogs}
      />
    </>
  );
};

export default AuditLogScreen;