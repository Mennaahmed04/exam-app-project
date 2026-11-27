import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import { getExamDetails } from "@/features/dashboard/exams/apis/exams.api";
import ExamViewForm from "@/features/admin/exams/components/exam-view-form";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ExamPage({ params, searchParams }: Props) {
  const { id } = await params;
  const exam = await getExamDetails(id);

  return (
    <>
      <AdminBreadcrumb
        items={[
          { label: "Exams", href: "/admin/exams" },
          { label: exam.title },
        ]}
      />
      <ExamViewForm params={params} searchParams={searchParams} />
    </>
  );
}
