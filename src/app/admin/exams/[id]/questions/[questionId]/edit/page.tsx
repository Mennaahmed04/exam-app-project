import { notFound } from "next/navigation";
import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import QuestionForm from "@/features/admin/exams/components/question-form";
import { getQuestionDetails } from "@/features/dashboard/exams/apis/question.api";
import { getExamQuestions } from "@/features/dashboard/exams/apis/question.api";
import { getAuthToken } from "@/features/auth/utils/token.action";
import { USER_role } from "@/features/auth/constant/user.constant";

type Props = { params: Promise<{ id: string; questionId: string }> };

export default async function EditExamQuestionPage({ params }: Props) {
    const { id, questionId } = await params;
    const [question, examQuestions, jwt] = await Promise.all([
        getQuestionDetails(questionId),
        getExamQuestions(id),
        getAuthToken(),
    ]);

    if (question.examId !== id) notFound();

    return (
        <>
            <AdminBreadcrumb
                items={[
                    { label: "Exams", href: "/admin/exams" },
                    { label: question.exam.title, href: `/admin/exams/${encodeURIComponent(id)}` },
                    { label: "Edit Question" },
                ]}
            />
            <QuestionForm
                examId={id}
                examImmutable={question.immutable}
                exams={[{ id, title: question.exam.title, immutable: question.immutable }]}
                examQuestions={examQuestions}
                canManageImmutableExams={jwt?.user?.role === USER_role.superAdmin}
                initialQuestion={question}
            />
        </>
    );
}