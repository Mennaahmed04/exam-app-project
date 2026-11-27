import QuestionForm from '@/features/admin/exams/components/question-form';
import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { getExamDetails, getExams } from '@/features/dashboard/exams/apis/exams.api';
import { getExamQuestions } from '@/features/dashboard/exams/apis/question.api';
import AdminBreadcrumb from '@/shared/components/admin-breadcrumbs';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ bulk?: string | string[] }>;
};

type ExamOption = { id: string; title: string; immutable: boolean };

// Keep only the fields the question form needs
const toExamOption = ({ id, title, immutable }: ExamOption): ExamOption => ({
  id,
  title,
  immutable,
});

// Load every exam by following the pagination until there is no next page
const getAllExamOptions = async (
  firstPage: Awaited<ReturnType<typeof getExams>>,
): Promise<ExamOption[]> => {
  const exams = firstPage.exams.map(toExamOption);
  let nextPage = firstPage.nextPage;

  while (nextPage !== null) {
    const result = await getExams('', nextPage);
    exams.push(...result.exams.map(toExamOption));
    nextPage = result.nextPage;
  }

  return exams;
};

export default async function NewExamQuestionPage({ params, searchParams }: Props) {
  const { id } = await params;

  // Fetch everything the page needs in parallel
  const [exam, firstPage, jwt, query, examQuestions] = await Promise.all([
    getExamDetails(id),
    getExams('', 1),
    getAuthToken(),
    searchParams,
    getExamQuestions(id),
  ]);

  const exams = await getAllExamOptions(firstPage);

  // Make sure the current exam is always in the list
  if (!exams.some((item) => item.id === exam.id)) {
    exams.unshift(toExamOption(exam));
  }

  // Only super admins can manage immutable exams
  const canManageImmutableExams = jwt?.user?.role === USER_role.superAdmin;

  // "?bulk=1" opens the form in bulk mode (use the first value if repeated)
  const bulk = Array.isArray(query.bulk) ? query.bulk[0] : query.bulk;

  return (
    <>
      <AdminBreadcrumb
        items={[
          { label: 'Exams', href: '/admin/exams' },
          { label: exam.title, href: `/admin/exams/${encodeURIComponent(exam.id)}` },
          { label: 'Add Question' },
        ]}
      />
      <QuestionForm
        examId={exam.id}
        examImmutable={exam.immutable}
        exams={exams}
        examQuestions={examQuestions}
        canManageImmutableExams={canManageImmutableExams}
        startInBulkMode={bulk === '1'}
      />
    </>
  );
}