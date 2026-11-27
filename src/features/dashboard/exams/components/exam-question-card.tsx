import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Question } from '../types/question-type';

interface Props {
  question: Question;
  selectedId?: string;
  isFirst: boolean;
  isLast: boolean;
  onSelect: (answerId: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function ExamQuestionCard({ question, selectedId, isFirst, isLast, onSelect, onPrevious, onNext }: Props) {
  return (
    <div>
      <h2 className='text-lg font-semibold text-primary sm:text-xl'>{question.text}</h2>

      <fieldset className='mt-5 flex flex-col gap-3'>
        <legend className='sr-only'>{question.text}</legend>
        {question.answers.map((answer) => {
          const selected = selectedId === answer.id;
          return (
            <label
              key={answer.id}
              className={`flex cursor-pointer items-center gap-3 px-4 py-3 text-sm transition-colors  bg-gray-50 hover:bg-gray-100`
              }
            >
              <input
                type='radio'
                name={question.id}
                value={answer.id}
                checked={selected}
                onChange={() => onSelect(answer.id)}
                className='accent-primary'
              />
              {answer.text}
            </label>
          );
        })}
      </fieldset>

      <div className='mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4'>
        <button
          type='button'
          onClick={onPrevious}
          disabled={isFirst}
          className='flex items-center justify-center gap-2 bg-gray-200 py-3 text-sm text-gray-600 enabled:hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-60'
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          type='button'
          onClick={onNext}
          disabled={!selectedId} // pick an answer first 
          className='flex items-center justify-center gap-2 bg-primary py-3 text-sm text-white enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50'
        >
          {isLast ? (
            'Finish'
          ) : (
            <>
              Next <ChevronRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
