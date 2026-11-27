'use client';
import Link from 'next/link';
import { BookOpenCheck, ChevronLeft } from 'lucide-react';
import { useIntersection } from '@/shared/hooks/use-intersection';
import { useExams } from '../hooks/use-exams';
import { ExamCard } from './exam-card';
import { ExamsSkeleton } from './exams-skeleton';

export function ExamsList({ id }: { id: string }) {
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useExams(id);

  // all hooks BEFORE any early return
  const endRef = useIntersection(fetchNextPage, !!hasNextPage && !isFetchingNextPage);

  // every exam carries its diploma, so the title comes from the first one
  const title = data?.pages[0]?.exams[0]?.diploma.title;

  let content;
  if (isPending) {
    content = <ExamsSkeleton />;
  } else if (isError) {
    content = (
      <div className='py-10 text-center'>
        <p className='text-red-500'>{error.message}</p>
        <button onClick={() => refetch()} className='mt-3 text-primary underline'>
          Try again
        </button>
      </div>
    );
  } else {
    const exams = data.pages.flatMap((batch) => batch.exams);

    content =
      exams.length === 0 ? (
        <p className='py-10 text-center text-gray-500'>No exams in this diploma yet.</p>
      ) : (
        <>
          <div className='flex flex-col gap-4'>
            {exams.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>
          <div ref={endRef} className='py-6 text-center text-sm text-gray-500'>
            {isFetchingNextPage ? 'Loading...' : hasNextPage ? 'Scroll to view more' : 'End of list'}
          </div>
        </>
      );
  }

  return (
    <section>
      <div className='flex gap-3'>
        <Link
          href='/diplomas'
          aria-label='Back to diplomas'
          className='grid place-items-center border border-primary px-3 text-primary'
        >
          <ChevronLeft />
        </Link>
        <h1 className='flex min-w-0 flex-1 items-center gap-2 bg-primary px-3 py-3 text-lg font-bold text-white sm:gap-3 sm:px-5 sm:text-2xl'>
          <BookOpenCheck /> {title ? `${title} Exams` : 'Exams'}
        </h1>
      </div>

      <div className='mt-6'>{content}</div>
    </section>
  );
}
