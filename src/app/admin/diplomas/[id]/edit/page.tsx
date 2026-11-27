import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import DiplomaForm from "@/features/admin/diplomas/components/diploma-form";
import { getDiplomaById } from "@/features/dashboard/diplomas/apis/diploma.apis";

type Props = { params: Promise<{ id: string }> };

export default async function EditDiplomaPage({ params }: Props) {
  const { id } = await params;
  const diploma = await getDiplomaById(id);

  return (
    <>
      <AdminBreadcrumb items={[{ label: "Diplomas", href: "/admin/diplomas" }, { label: "Edit Diploma" }]} />
      <DiplomaForm mode="edit" diploma={diploma} />
    </>
  );
}
