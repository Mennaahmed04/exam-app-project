'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CircleHelp, Clock } from 'lucide-react';
import type { Exam } from '../types/exam-type';

export function ExamCard({ exam }: { exam: Exam }) {
  const [open, setOpen] = useState(false);
  const isLong = exam.description.length > 110; // simple rule: show "See More" only for long text

  return (
    <article className='group flex flex-col gap-3 bg-blue-50 p-3 transition-colors hover:bg-blue-100/60 sm:flex-row sm:gap-4 sm:p-4'>
      <div className='relative h-24 w-full shrink-0 bg-blue-100 sm:h-20 sm:w-20'>
        <Image src={exam.image} alt='' fill sizes='80px' className='object-contain p-2' />
      </div>

      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-1'>
          <h2 className='font-semibold text-primary'>{exam.title}</h2>
          <div className='flex flex-wrap items-center gap-2 text-xs text-gray-600 sm:gap-4'>
            <span className='flex items-center gap-1'>
              <CircleHelp size={14} /> {exam.questionsCount} Questions
            </span>
            <span className='flex items-center gap-1'>
              <Clock size={14} /> {exam.duration} minutes
            </span>
          </div>
        </div>

        <p className={`mt-1 text-sm text-gray-600 ${open ? '' : 'line-clamp-2'}`}>{exam.description}</p>

        <div className='mt-2 flex items-center justify-between'>
          {isLong ? (
            <button type='button' onClick={() => setOpen((o) => !o)} className='text-xs font-semibold'>
              {open ? 'See Less' : 'See More'}
            </button>
          ) : (
            <span />
          )}

          {/* hidden until hover on desktop, always visible on small screens  */}
          <Link
            href={`/exams/${exam.id}`}
            className='flex shrink-0 items-center gap-1 bg-primary px-3 py-2 text-xs font-semibold text-white transition-opacity sm:py-1 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100'
          >
            START <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
