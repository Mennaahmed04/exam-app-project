import ExamForm from '@/features/admin/exams/components/exam-form';
import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { getDiplomas } from '@/features/dashboard/diplomas/apis/diploma.apis';
import { getExamDetails } from '@/features/dashboard/exams/apis/exams.api';
import { getExamQuestions } from '@/features/dashboard/exams/apis/question.api';
import AdminBreadcrumb from '@/shared/components/admin-breadcrumbs';

type Props = { params: Promise<{ id: string }> };

// Load every diploma by following the pagination until there is no next page
const getAllDiplomas = async (firstPage: Awaited<ReturnType<typeof getDiplomas>>) => {
  const diplomas = [...firstPage.diplomas];
  let nextPage = firstPage.nextPage;

  while (nextPage !== null) {
    const result = await getDiplomas(nextPage);
    diplomas.push(...result.diplomas);
    nextPage = result.nextPage;
  }

  return diplomas;
};

export default async function EditExamPage({ params }: Props) {
  const { id } = await params;

  // Fetch exam data, first diploma page, questions and auth token in parallel
  const [exam, firstDiplomaPage, questions, jwt] = await Promise.all([
    getExamDetails(id),
    getDiplomas(),
    getExamQuestions(id),
    getAuthToken(),
  ]);

  const diplomas = await getAllDiplomas(firstDiplomaPage);

  // Only super admins can manage questions
  const canManageQuestions = jwt?.user?.role === USER_role.superAdmin;

  return (
    <>
      <AdminBreadcrumb
        items={[
          { label: 'Exams', href: '/admin/exams' },
          { label: exam.title, href: `/admin/exams/${encodeURIComponent(exam.id)}` },
          { label: 'Edit Exam' },
        ]}
      />
      <ExamForm
        mode="edit"
        exam={exam}
        diplomas={diplomas}
        questions={questions}
        canManageQuestions={canManageQuestions}
      />
    </>
  );
}