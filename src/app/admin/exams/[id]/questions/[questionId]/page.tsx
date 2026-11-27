
import { notFound } from "next/navigation";
import AdminBreadcrumb from "@/shared/components/admin-breadcrumbs";
import { getQuestionDetails } from "@/features/dashboard/exams/apis/question.api";
import QuestionViewForm from "@/features/admin/exams/components/question-view-form";

type Props = { params: Promise<{ id: string; questionId: string }> };

export default async function QuestionViewPage({ params }: Props) {
    const { id, questionId } = await params;
    const question = await getQuestionDetails(questionId);

    if (question.examId !== id) notFound();

    const examPath = `/admin/exams/${encodeURIComponent(id)}`;
    const questionPath = `${examPath}/questions/${encodeURIComponent(question.id)}`;

    return (
        <>
            <AdminBreadcrumb
                items={[
                    { label: "Exams", href: "/admin/exams" },
                    { label: question.exam.title, href: examPath },
                    { label: "Questions", href: `${examPath}/questions` },
                    { label: question.text, href: questionPath },
                ]}
            />
                <QuestionViewForm params={params} />
        </>
    );
}
