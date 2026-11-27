import Link from 'next/link';
import { Button, buttonVariants } from '@/shared/components/ui/button';
import { PenLine, ExternalLink, Plus } from 'lucide-react';
import Image from 'next/image';
import React from 'react'
import { getExamDetails } from '@/features/dashboard/exams/apis/exams.api';
import { getExamQuestions } from '@/features/dashboard/exams/apis/question.api';
import { getAuthToken } from '@/features/auth/utils/token.action'
import { USER_role } from '@/features/auth/constant/user.constant'
import ImmutableToggle from '@/features/admin/components/immutable-toggle'
import SortMenu from './sort-menu';
import QuestionRowActions from './question-row-actions';
import ExamDeleteButton from './exam-delete-button';

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ExamViewForm({ params, searchParams }: Props) {
    const { id } = await params;
    const query = await searchParams;
    const [exam, questions] = await Promise.all([
        getExamDetails(id),
        getExamQuestions(id),
    ]);
    const requestedSortBy = Array.isArray(query.sortBy) ? query.sortBy[0] : query.sortBy;
    const requestedSortOrder = Array.isArray(query.sortOrder) ? query.sortOrder[0] : query.sortOrder;
    const sortedQuestions = [...questions];
    if (requestedSortBy === "text") {
        const direction = requestedSortOrder === "desc" ? -1 : 1;
        sortedQuestions.sort((left, right) => direction * left.text.localeCompare(right.text, undefined, { sensitivity: "base" }));
    }
    const jwt = await getAuthToken();
    const canToggleImmutability = jwt?.user?.role === USER_role.superAdmin;

    return (
        <div>
            <div className='flex flex-col gap-3 py-2 px-4 border-t border-gray-100 bg-white sm:flex-row sm:justify-between sm:items-center sm:px-6'>
                <div className="flex flex-col">
                    <h1 className=" font-semibold text-[18px]">{exam.title}</h1>
                    <p className="text-gray-400 text-sm flex flex-row gap-1 ">Diploma:<Link className="underline flex flex-row gap-1" href={`/admin/diplomas/${encodeURIComponent(exam.diplomaId)}`}> {exam.diplomaTitle} <ExternalLink size={17} /></Link></p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-row sm:flex-wrap">
                    <ImmutableToggle
                        resource="exams"
                        id={exam.id}
                        initialImmutable={exam.immutable}
                        canToggle={canToggleImmutability}
                    />
                    {exam.immutable ? (
                        <Button
                            type="button"
                            disabled
                            className="rounded-none bg-blue-600  p-4 gap-2.5 text-white"
                        >
                            <PenLine /> Edit
                        </Button>
                    ) : (
                        <Link
                            href={`/admin/exams/${encodeURIComponent(exam.id)}/edit`}
                            className={`${buttonVariants()} rounded-none bg-blue-600 p-4 gap-2.5 text-white hover:bg-blue-700`}
                        >
                            <PenLine /> Edit
                        </Link>
                    )}
                    <ExamDeleteButton examId={exam.id} immutable={exam.immutable} />
                </div>
            </div>
            <div className="bg-white p-4 flex flex-col gap-2 m-4 ">
                <div>
                    <span className="text-sm text-gray-400">Image</span>
                    <Image src={exam.image} alt={exam.title} width={300} height={300} className="h-auto max-w-full" />
                </div>
                <div>
                    <span className="text-sm text-gray-400">Title</span>
                    <h2>{exam.title}</h2>
                </div>
                <div>
                    <span className="text-sm text-gray-400">Description</span>
                    <p className="text-gray-800">{exam.description}</p>
                </div>
                <div>
                    <span className="text-sm text-gray-400">Diploma</span>
                    <p className="text-gray-800"><Link className="flex flex-row gap-1 items-center" href={`/admin/diplomas/${encodeURIComponent(exam.diplomaId)}`}> {exam.diplomaTitle} <ExternalLink size={17} /></Link></p>
                </div>
                <div>
                    <span className="text-sm text-gray-400">Duration</span>
                    <p className="text-gray-800">{exam.duration} Minutes</p>
                </div>
                <div>
                    <span className="text-sm text-gray-400">No. of Questions</span>
                    <p className="text-gray-800">{exam.questionsCount}</p>
                </div>
            </div>
            <div className="bg-white flex flex-col  m-4 ">
                <div className="bg-blue-700 text-white flex flex-col gap-2 p-2 sm:flex-row sm:justify-between sm:items-center sm:p-1.5">
                    <h3 className="font-semiBold text-[16px]">Exam Questions</h3>
                    {exam.immutable && !canToggleImmutability ? (
                        <Button
                            type="button"
                            disabled
                            title="Only super admins can add questions to an immutable exam"
                            className="w-full rounded-none text-white sm:w-auto"
                        >
                            <Plus /> Add Question
                        </Button>
                    ) : (
                        <Link
                            href={`/admin/exams/${encodeURIComponent(exam.id)}/questions/new`}
                            className={`${buttonVariants()} w-full justify-center rounded-none text-white sm:w-auto`}
                        >
                            <Plus /> Add Question
                        </Link>
                    )}
                </div>
                <div className="bg-gray-200 p-1.5 flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-800">Title</span>
                    <SortMenu mode="questions" />
                </div>
                {questions.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500 text-center">No questions have been added to this exam yet.</p>
                ) : (
                    <ol className="divide-y divide-gray-200">
                        {sortedQuestions.map((question) => (
                            <li key={question.id} className="flex items-start gap-3 p-2">
                                <h4 className="min-w-0 flex-1 font-medium text-sm text-gray-800">
                                    {question.text}
                                </h4>
                                <QuestionRowActions
                                    examId={exam.id}
                                    questionId={question.id}
                                    examImmutable={exam.immutable}
                                    canManageQuestions={canToggleImmutability}
                                />
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </div>
    )
}
