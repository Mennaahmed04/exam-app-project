import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import ExamForm from "@/features/admin/exams/components/exam-form";
import { getDiplomas } from "@/features/dashboard/diplomas/apis/diploma.apis";

export default async function NewExamPage() {
  const firstDiplomaPage = await getDiplomas();
  const diplomas = [...firstDiplomaPage.diplomas];
  let nextPage = firstDiplomaPage.nextPage;

  while (nextPage !== null) {
    const diplomaPage = await getDiplomas(nextPage);
    diplomas.push(...diplomaPage.diplomas);
    nextPage = diplomaPage.nextPage;
  }
  return (
    <>
      <AdminBreadcrumb
        items={[
          { label: "Exams", href: "/admin/exams" },
          { label: "Add New Exam" },
        ]}
      />
      <ExamForm mode="create" diplomas={diplomas} />
    </>
  );
}
