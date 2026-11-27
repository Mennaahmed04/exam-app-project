import Link from 'next/link';
import { FolderOpen, RotateCcw } from 'lucide-react';
import type { ExamDetails } from '../types/exam-type';
import type { Question } from '../types/question-type';
import type { ExamResult } from '../types/submission-type';

interface Props {
  exam: ExamDetails;
  questions: Question[]; // only used to show the review in the same order as the quiz
  result: ExamResult;
  onRestart: () => void;
}


function ResultDonut({ correct, wrong }: { correct: number; wrong: number }) {
  const total = correct + wrong;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const correctLength = total > 0 ? (correct / total) * circumference : 0;

  return (
    <svg
      viewBox='0 0 100 100'
      role='img'
      aria-label={`${correct} correct, ${wrong} incorrect`}
      className='size-44 -rotate-90'
    >
      <circle cx='50' cy='50' r={radius} fill='none' strokeWidth='18' className='stroke-red-500' />
      <circle
        cx='50'
        cy='50'
        r={radius}
        fill='none'
        strokeWidth='18'
        strokeDasharray={`${correctLength} ${circumference}`}
        className='stroke-emerald-500'
      />
    </svg>
  );
}

function AnswerRow({ text, tone, selected }: { text: string; tone: 'correct' | 'wrong' | 'neutral'; selected: boolean }) {
  const row = tone === 'correct' ? 'bg-emerald-50' : tone === 'wrong' ? 'bg-red-50' : 'bg-gray-50 text-gray-500';
  const ring = tone === 'correct' ? 'border-emerald-500' : tone === 'wrong' ? 'border-red-500' : 'border-gray-300';
  const dot = tone === 'wrong' ? 'bg-red-500' : 'bg-emerald-500';

  return (
    <div className={`flex items-center gap-3 px-4 py-2.5 text-sm ${row}`}>
      <span className={`grid size-4 shrink-0 place-items-center rounded-full border-2 ${ring}`}>
        {selected && <span className={`size-2 rounded-full ${dot}`} />}
      </span>
      {text}
    </div>
  );
}

export function ExamResultView({ exam, questions, result, onRestart }: Props) {
  const { submission, analytics } = result;

  const order = new Map(questions.map((q, i) => [q.id, i]));
  const items = [...analytics].sort((a, b) => (order.get(a.questionId) ?? 0) - (order.get(b.questionId) ?? 0));

  return (
    <div className='bg-white p-3 sm:p-6'>
      <div className='flex justify-between text-xs text-gray-600'>
        <span>
          {exam.diplomaTitle} - {exam.title}
        </span>
        <span>Completed</span>
      </div>
      <div className='mt-2 h-2 bg-primary' />

      <h2 className='mt-8 text-xl font-semibold text-primary'>Results:</h2>

      <div className='mt-4 grid gap-4 md:grid-cols-[16rem_1fr]'>
        <div className='flex flex-col items-center justify-center gap-6 border border-blue-100 bg-blue-50 p-6'>
          <ResultDonut correct={submission.correctAnswers} wrong={submission.wrongAnswers} />
          <ul className='space-y-2 text-xs'>
            <li className='flex items-center gap-2'>
              <span className='size-3 bg-emerald-500' /> Correct: {submission.correctAnswers}
            </li>
            <li className='flex items-center gap-2'>
              <span className='size-3 bg-red-500' /> Incorrect: {submission.wrongAnswers}
            </li>
          </ul>
        </div>

        <ol className='max-h-112 space-y-6 overflow-y-auto border border-dashed border-blue-200 p-3 sm:p-4'>
          {items.map((item) => (
            <li key={item.questionId}>
              <h3 className='font-semibold text-primary'>{item.questionText}</h3>
              <div className='mt-2 flex flex-col gap-2'>
                {item.isCorrect ? (
                  <AnswerRow text={item.correctAnswer.text} tone='correct' selected />
                ) : (
                  <>
                    <AnswerRow
                      text={item.selectedAnswer?.text ?? 'No answer'}
                      tone={item.selectedAnswer ? 'wrong' : 'neutral'}
                      selected={!!item.selectedAnswer}
                    />
                    <AnswerRow text={item.correctAnswer.text} tone='correct' selected={false} />
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
        <button
          type='button'
          onClick={onRestart}
          className='flex items-center justify-center gap-2 bg-gray-200 py-3 text-sm text-gray-700 hover:bg-gray-300'
        >
          <RotateCcw size={16} /> Restart
        </button>
        <Link
          href='/diplomas'
          className='flex items-center justify-center gap-2 bg-primary py-3 text-sm text-white hover:opacity-90'
        >
          <FolderOpen size={16} /> Explore
        </Link>
      </div>
    </div>
  );
}
