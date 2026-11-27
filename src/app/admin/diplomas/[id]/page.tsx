import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import { getDiplomaById } from "@/features/dashboard/diplomas/apis/diploma.apis";
import DiplomaViewForm from "@/features/admin/diplomas/components/diploma-view-form";

type Props = { params: Promise<{ id: string }> };

export default async function DiplomaPage({ params }: Props) {
  const { id } = await params;
  const diploma = await getDiplomaById(id);

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: "Diplomas", href: "/admin/diplomas" },
          { label: diploma.title },
        ]}
      />
      <DiplomaViewForm params={params} />
    </div>
  )
}
