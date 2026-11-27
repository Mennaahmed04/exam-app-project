'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CopyPlus, Plus } from 'lucide-react';

import type { ExamDetails } from '@/features/dashboard/exams/types/exam-type';
import type { Question } from '@/features/dashboard/exams/types/question-type';
import { Button, buttonVariants } from '@/shared/components/ui/button';

import QuestionRowActions from './question-row-actions';

type Props = {
  exam: ExamDetails;
  questions: Question[];
  isImmutable: boolean;
  canManageQuestions: boolean;
};

// Shared classes for the "add" buttons and links
const ADD_ACTION_CLASS = 'rounded-none px-3 text-white';

const LOCKED_MESSAGE = 'Only super admins can add questions to an immutable exam';

// Buttons shown in the section header
const ADD_ACTIONS = [
  { label: 'Bulk Add Mode', Icon: CopyPlus, query: '?bulk=1' },
  { label: 'Add Question', Icon: Plus, query: '' },
];

// Sort questions by text when the URL asks for it, otherwise keep the original order
const sortQuestions = (
  questions: Question[],
  sortBy: string | null,
  sortOrder: string | null,
): Question[] => {
  const sorted = [...questions];

  if (sortBy === 'text') {
    const direction = sortOrder === 'desc' ? -1 : 1;
    sorted.sort(
      (left, right) =>
        direction * left.text.localeCompare(right.text, undefined, { sensitivity: 'base' }),
    );
  }

  return sorted;
};

export default function ExamQuestionsSection({
  exam,
  questions,
  isImmutable,
  canManageQuestions,
}: Props) {
  const searchParams = useSearchParams();

  const sortedQuestions = sortQuestions(
    questions,
    searchParams.get('sortBy'),
    searchParams.get('sortOrder'),
  );

  // Immutable exams can only get new questions from super admins
  const canAddQuestions = !isImmutable || canManageQuestions;
  const newQuestionPath = `/admin/exams/${encodeURIComponent(exam.id)}/questions/new`;

  return (
    <section className="m-4 min-w-0 overflow-hidden border border-gray-100 bg-white">
      {/* Header: title and add buttons */}
      <div className="flex min-w-0 items-center justify-between gap-2 bg-blue-700 p-1.5 text-white">
        <h3 className="min-w-0 truncate text-[16px] font-semibold">Exam Questions</h3>
        <div className="flex shrink-0 gap-2">
          {ADD_ACTIONS.map(({ label, Icon, query }) =>
            canAddQuestions ? (
              <Link
                key={label}
                href={`${newQuestionPath}${query}`}
                className={`${buttonVariants()} ${ADD_ACTION_CLASS}`}
              >
                <Icon className="shrink-0" /> <span className="truncate">{label}</span>
              </Link>
            ) : (
              <Button
                key={label}
                type="button"
                disabled
                title={LOCKED_MESSAGE}
                className={ADD_ACTION_CLASS}
              >
                <Icon className="shrink-0" /> <span className="truncate">{label}</span>
              </Button>
            ),
          )}
        </div>
      </div>

      {/* Column title */}
      <div className="flex items-center justify-between bg-gray-200 p-1.5">
        <span className="text-sm font-medium text-gray-800">Title</span>
      </div>

      {/* Questions list */}
      {sortedQuestions.length === 0 ? (
        <p className="p-4 text-center text-sm text-gray-500">
          No questions have been added to this exam yet.
        </p>
      ) : (
        <ol className="divide-y divide-gray-200">
          {sortedQuestions.map((question) => (
            <li key={question.id} className="flex min-w-0 items-start gap-3 p-2">
              <h4 className="min-w-0 flex-1 text-sm font-medium wrap-break-word text-gray-800">
                {question.text}
              </h4>
              <QuestionRowActions
                examId={exam.id}
                questionId={question.id}
                examImmutable={isImmutable}
                canManageQuestions={canManageQuestions}
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}