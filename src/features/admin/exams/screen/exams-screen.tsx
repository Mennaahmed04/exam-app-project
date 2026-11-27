import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import ExamsToolbar from "../components/exams-toolbar";
import type { Exam } from "@/features/dashboard/exams/types/exam-type";
import type { Diploma } from "@/features/dashboard/diplomas/types/diploma-type";
import ExamsFilters from "../components/exams-filter";
import ExamsTable from "../components/exams-table";


type Props = {
  exams: Exam[];
  diplomas: Diploma[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  params: Record<string, string | undefined>;
};

const ExamsScreen = ({ exams, diplomas, page, limit, total, totalPages, params }: Props) => {
  return (
    <>
      <AdminBreadcrumb items={[{ label: "Exams" }]} />

      <ExamsToolbar
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        params={params}
      />
      <ExamsFilters diplomas={diplomas} />

    <ExamsTable exams={exams} />
    </>
  );
};

export default ExamsScreen;