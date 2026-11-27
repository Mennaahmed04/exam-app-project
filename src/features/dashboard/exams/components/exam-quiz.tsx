'use client';
import { useEffect, useRef, useState } from 'react';
import { getExamProgressStorageKey, getExamTimerStorageKey, useExamTimer } from '../hooks/use-exam-timer';
import type { ExamDetails } from '../types/exam-type';
import type { Question, SelectedAnswers } from '../types/question-type';
import { ExamQuestionCard } from './exam-question-card';
import { ExamTimer } from './exam-timer';

interface Props {
  exam: ExamDetails;
  questions: Question[];
  onFinish: (answers: SelectedAnswers, startedAt: string) => void;
}

// It is mounted only AFTER the data is loaded, so the timer starts when the first question appears.
export function ExamQuiz({ exam, questions, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<SelectedAnswers>({});
  const answersRef = useRef<SelectedAnswers>({});
  const [isProgressRestored, setIsProgressRestored] = useState(false);
  const finishedRef = useRef(false); // finish only once (button OR timer, never both)
  const startedAtRef = useRef('');

  const progressStorageKey = getExamProgressStorageKey(exam.id);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedProgress = window.localStorage.getItem(progressStorageKey);
      if (savedProgress) {
        try {
          const parsed: unknown = JSON.parse(savedProgress);
          if (
            typeof parsed === 'object' &&
            parsed !== null &&
            'index' in parsed &&
            typeof parsed.index === 'number' &&
            Number.isInteger(parsed.index) &&
            'answers' in parsed &&
            typeof parsed.answers === 'object' &&
            parsed.answers !== null &&
            !Array.isArray(parsed.answers)
          ) {
            setIndex(Math.min(Math.max(parsed.index, 0), questions.length - 1));
            const restoredAnswers: SelectedAnswers = {};
            for (const question of questions) {
              const answerId = (parsed.answers as Record<string, unknown>)[question.id];
              if (typeof answerId === 'string' && question.answers.some((answer) => answer.id === answerId)) {
                restoredAnswers[question.id] = answerId;
              }
            }
            answersRef.current = restoredAnswers;
            setAnswers(restoredAnswers);
          }
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
          window.localStorage.removeItem(progressStorageKey);
        }
      }
      setIsProgressRestored(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [progressStorageKey, questions]);

  useEffect(() => {
    if (!isProgressRestored) return;
    window.localStorage.setItem(progressStorageKey, JSON.stringify({ index, answers }));
  }, [answers, index, isProgressRestored, progressStorageKey]);

  const total = questions.length;
  const question = questions[index];
  const isLast = index === total - 1;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(answersRef.current, startedAtRef.current);
  };

  const selectAnswer = (answerId: string) => {
    const updatedAnswers = { ...answersRef.current, [question.id]: answerId };
    answersRef.current = updatedAnswers;
    setAnswers(updatedAnswers);
  };

  const totalSeconds = exam.duration * 60;
  const remaining = useExamTimer(
    totalSeconds,
    finish,
    getExamTimerStorageKey(exam.id),
    startedAtRef,
    isProgressRestored,
  );

  if (!isProgressRestored) {
    return <div className='h-64 animate-pulse bg-gray-100' />;
  }

  return (
    <div className='bg-white p-3 sm:p-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6'>
        <div className='flex-1'>
          <div className='flex flex-col gap-1 text-sm text-gray-800 sm:flex-row sm:justify-between sm:text-[16px]'>
            <span>
              {exam.diplomaTitle} - {exam.title}
            </span>
            <span className='text-gray-500'>
              question <strong className='text-primary'>{index + 1}</strong> of {total}
            </span>
          </div>
          <div
            role='progressbar'
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={index + 1}
            className='mt-2 h-2 bg-blue-100'
          >
            <div className='h-full bg-primary transition-all' style={{ width: `${((index + 1) / total) * 100}%` }} />
          </div>
        </div>

        <div className='border-t pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0'>
          <ExamTimer remaining={remaining} total={totalSeconds} />
        </div>
      </div>

      <div className='mt-5 sm:mt-8'>
        <ExamQuestionCard
          question={question}
          selectedId={answers[question.id]}
          isFirst={index === 0}
          isLast={isLast}
          onSelect={selectAnswer}
          onPrevious={() => setIndex((i) => Math.max(0, i - 1))}
          onNext={() => (isLast ? finish() : setIndex((i) => i + 1))}
        />
      </div>
    </div>
  );
}
