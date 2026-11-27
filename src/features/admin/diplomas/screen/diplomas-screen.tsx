import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import DiplomasToolbar from "../components/diplomas-toolbar";
import DiplomasFilters from "../components/diplomas-filter";
import DiplomasTable from "../components/diplomas-table";
import { Diploma } from "@/features/dashboard/diplomas/types/diploma-type";


type Props = {
  diplomas: Diploma[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  params: Record<string, string | undefined>;
};

const DiplomasScreen = ({diplomas, page, limit, total, totalPages, params }: Props) => {
  return (
    <>
      <AdminBreadcrumb items={[{ label: "Diplomas" }]} />

      <DiplomasToolbar
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        params={params}
      />
     <DiplomasFilters />

<DiplomasTable diplomas={diplomas} />
    </>
  );
};

export default DiplomasScreen;