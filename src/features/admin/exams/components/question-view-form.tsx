import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { getQuestionDetails } from '@/features/dashboard/exams/apis/question.api';
import { ExternalLink, PenLine } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React from 'react'
import ImmutableToggle from '../../components/immutable-toggle';
import { Button, buttonVariants } from '@/shared/components/ui/button';
import { QuestionDeleteButton } from './question-row-actions';

type Props = { params: Promise<{ id: string; questionId: string }> };

export default async function QuestionViewForm({ params }: Props) {
    const { id, questionId } = await params;
    const question = await getQuestionDetails(questionId);

    if (question.examId !== id) notFound();

    const examPath = `/admin/exams/${encodeURIComponent(id)}`;
    const questionPath = `${examPath}/questions/${encodeURIComponent(question.id)}`;
    const jwt = await getAuthToken();
    const canManageQuestions = jwt?.user?.role === USER_role.superAdmin;
    const canToggleImmutability = canManageQuestions;
    const actionsDisabled = question.immutable && !canManageQuestions;
    const restrictedTooltip = "Only super admins can edit or delete questions in an immutable exam";
    return (
        <section >
            <div className="flex items-center justify-between border-t border-gray-100 bg-white px-6 py-2">
                <div className="flex flex-col">
                    <h1 className="text-[18px] font-semibold">{question.text}</h1>
                    <p className="flex flex-row gap-1 text-sm text-gray-400">
                        Exam:
                        <Link className="flex flex-row gap-1 underline" href={examPath}>
                            {question.exam.title} <ExternalLink size={17} />
                        </Link>
                    </p>
                </div>
                <div className="flex flex-row gap-2.5">
                    <ImmutableToggle
                        resource="exams"
                        id={question.examId}
                        initialImmutable={question.immutable}
                        canToggle={canToggleImmutability}
                    />
                    {actionsDisabled ? (
                        <Button
                            type="button"
                            disabled
                            title={restrictedTooltip}
                            className="gap-2.5 rounded-none bg-blue-600 p-4 text-white"
                        >
                            <PenLine /> Edit
                        </Button>
                    ) : (
                        <Link
                            href={`${questionPath}/edit`}
                            className={`${buttonVariants()} gap-2.5 rounded-none bg-blue-600 p-4 text-white hover:bg-blue-700`}
                        >
                            <PenLine /> Edit
                        </Link>
                    )}
                    <QuestionDeleteButton
                        examId={id}
                        questionId={question.id}
                        actionsDisabled={actionsDisabled}
                        restrictedTooltip={restrictedTooltip}
                    />
                </div>
            </div>

            <section className="bg-white m-4 p-4 flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                    <h2 className="text-gray-400 text-sm ">Headline</h2>
                    <span className="text-sm">{question.text}</span>
                </div>
                <div className="flex flex-col gap-1">
                    <h2 className="text-gray-400 text-sm ">Exam</h2>
                    <span className="text-sm"><Link className="flex flex-row gap-1 " href={examPath}>
                        {question.exam.title} <ExternalLink size={17} />
                    </Link></span>
                </div>
                <div className="flex flex-col gap-1">
                    <h2 className="text-gray-400 text-sm ">Answers</h2>
                    <span className="text-sm">{question.answers.length}</span>
                </div>
            </section>
        </section>
    )
}
