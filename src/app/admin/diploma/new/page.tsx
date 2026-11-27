import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import DiplomaForm from "@/features/admin/diplomas/components/diploma-form";

export default function NewDiplomaPage() {
  return (
    <>
      <AdminBreadcrumb
        items={[
          { label: "Diplomas", href: "/admin/diploma" },
          { label: "Add New Diploma" },
        ]}
      />
      <DiplomaForm mode="create" />
    </>
  );
}
