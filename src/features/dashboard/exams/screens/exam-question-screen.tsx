'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, CircleHelp } from 'lucide-react';
import { getExamProgressStorageKey, getExamTimerStorageKey } from '../hooks/use-exam-timer';
import { useExamDetails } from '../hooks/use-exam-details';
import { useExamQuestions } from '../hooks/use-exam-questions';
import { useSubmitExam } from '../hooks/use-submit-exam';
import type { SelectedAnswers } from '../types/question-type';
import { ExamResultView } from '../components/exam-result-view';
import { ExamQuiz } from '../components/exam-quiz';

export function ExamQuestionsScreen({ id }: { id: string }) {
  const exam = useExamDetails(id);
  const questions = useExamQuestions(id);
  const submit = useSubmitExam();

  const [attempt, setAttempt] = useState(0); // changing it remounts ExamQuiz = fresh timer and answers

  const examData = exam.data;
  const questionsData = questions.data;
  const loadError = exam.error ?? questions.error;

  // the quiz gives us a { questionId: answerId } object, the backend wants a list
  const handleFinish = (answers: SelectedAnswers, startedAt: string) => {
    submit.mutate({
      examId: id,
      startedAt,
      answers: Object.entries(answers).map(([questionId, answerId]) => ({ questionId, answerId })),
    });
  };

  const handleRestart = () => {
    submit.reset();
    window.localStorage.removeItem(getExamTimerStorageKey(id));
    window.localStorage.removeItem(getExamProgressStorageKey(id));
    setAttempt((a) => a + 1);
  };

  let content;
  if (loadError) {
    content = (
      <div className='py-10 text-center'>
        <p className='text-red-500'>{loadError.message}</p>
        <button
          onClick={() => {
            exam.refetch();
            questions.refetch();
          }}
          className='mt-3 text-primary underline'
        >
          Try again
        </button>
      </div>
    );
  } else if (!examData || !questionsData) {
    content = <div className='h-64 animate-pulse bg-gray-100' />;
  } else if (questionsData.length === 0) {
    content = <p className='py-10 text-center text-gray-500'>This exam has no questions yet.</p>;
  } else if (submit.data) {
    content = (
      <ExamResultView exam={examData} questions={questionsData} result={submit.data} onRestart={handleRestart} />
    );
  } else if (submit.isPending) {
    content = <p className='py-16 text-center text-gray-500'>Submitting your answers...</p>;
  } else if (submit.isError) {
    content = (
      <div className='py-10 text-center'>
        <p className='text-red-500'>{submit.error.message}</p>
        <button
          onClick={() => submit.variables && submit.mutate(submit.variables)} // send the same answers again
          className='mt-3 text-primary underline'
        >
          Try again
        </button>
      </div>
    );
  } else {
    content = <ExamQuiz key={attempt} exam={examData} questions={questionsData} onFinish={handleFinish} />;
  }

  return (
    <section>
      <div className='flex gap-3'>
        <Link
          href={examData ? `/diplomas/${examData.diplomaId}` : '/diplomas'}
          aria-label='Back to exams'
          className='grid place-items-center border border-primary px-1 text-primary'
        >
          <ChevronLeft />
        </Link>
        <h1 className='flex flex-1 items-center gap-3 bg-primary px-5 py-3 text-3xl font-semibold text-white'>
          <CircleHelp  size={35} /> {examData ? `${examData.title} Questions` : 'Exam Questions'}
        </h1>
      </div>

      <div className='mt-4'>{content}</div>
    </section>
  );
}
