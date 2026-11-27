'use client';

import { Check, CheckCheck, Plus, Trash2, X } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

import { MAX_ANSWERS, type QuestionDraft } from './question-form.types';

type Props = {
  questions: QuestionDraft[];
  activeQuestionId: number | null;
  activeQuestion: QuestionDraft | undefined;
  bulkAddMode: boolean;
  isSaving: boolean;
  canManageImmutableExams: boolean;
  isAddingAnswer: boolean;
  newAnswer: string;
  onSelectQuestion: (id: number) => void;
  onDeleteQuestionTab: (question: QuestionDraft) => void;
  onAddQuestion: () => void;
  onUpdateActiveQuestion: (update: (question: QuestionDraft) => QuestionDraft) => void;
  onSetAddingAnswer: (adding: boolean) => void;
  onSetNewAnswer: (answer: string) => void;
  onAddAnswer: () => void;
  onRemoveAnswer: (id: number) => void;
};

type QuestionTabsProps = Pick<
  Props,
  'questions' | 'activeQuestionId' | 'isSaving' | 'canManageImmutableExams'
> & {
  onSelect: (id: number) => void;
  onDelete: (question: QuestionDraft) => void;
  onAdd: () => void;
};

// A question needs at least two answers
const MIN_ANSWERS = 2;

// Same 3-column layout for every answer row: remove button, text, action button
const ANSWER_ROW_CLASS = 'grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2';

// Background and text color of a question tab
const getTabClass = (isPendingDelete: boolean, isActive: boolean) => {
  if (isPendingDelete) return 'bg-red-50 text-red-700';
  if (isActive) return 'bg-blue-50 text-blue-700';
  return 'text-gray-700 hover:bg-gray-50';
};

// Tabs (Q1, Q2, ...) used in bulk mode, with a delete button and an add button
const QuestionTabs = ({
  questions,
  activeQuestionId,
  isSaving,
  canManageImmutableExams,
  onSelect,
  onDelete,
  onAdd,
}: QuestionTabsProps) => (
  <div className="flex min-w-0 overflow-x-auto border-b border-gray-200 bg-white">
    {questions.map((question, index) => {
      const isActive = question.id === activeQuestionId;
      const isPendingDelete = question.pendingDelete === true;
      const deleteLabel = isPendingDelete ? `Undo deletion of Q${index + 1}` : `Delete Q${index + 1}`;

      return (
        <div key={question.id} className="group relative shrink-0">
          <button
            type="button"
            aria-current={isActive ? 'true' : undefined}
            onClick={() => onSelect(question.id)}
            className={`min-w-11 border-r border-gray-200 px-8 py-2 text-xs ${getTabClass(isPendingDelete, isActive)}`}
          >
            Q{index + 1}
            {isPendingDelete && <span className="ml-1 text-[10px] font-medium">Delete pending</span>}
          </button>

          {/* The X shows on hover or focus, and always while the deletion is pending */}
          <button
            type="button"
            aria-label={deleteLabel}
            title={deleteLabel}
            disabled={isSaving || (question.immutable && !canManageImmutableExams)}
            onClick={() => onDelete(question)}
            className={`absolute right-1 top-1 z-10 flex size-4 -translate-y-1/3 translate-x-1/3 items-center justify-center text-red-600 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 disabled:cursor-not-allowed ${
              isPendingDelete ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>
      );
    })}

    <Button
      type="button"
      aria-label="Add question"
      title="Add question"
      disabled={isSaving}
      onClick={onAdd}
      className="h-auto min-w-10 shrink-0 rounded-none bg-gray-100 px-4 text-gray-700 hover:bg-gray-200"
    >
      <Plus size={15} />
    </Button>
  </div>
);

export default function QuestionEditor({
  questions,
  activeQuestionId,
  activeQuestion,
  bulkAddMode,
  isSaving,
  canManageImmutableExams,
  isAddingAnswer,
  newAnswer,
  onSelectQuestion,
  onDeleteQuestionTab,
  onAddQuestion,
  onUpdateActiveQuestion,
  onSetAddingAnswer,
  onSetNewAnswer,
  onAddAnswer,
  onRemoveAnswer,
}: Props) {
  // Inputs are locked while saving and for questions marked for deletion
  const isLocked = isSaving || activeQuestion?.pendingDelete === true;
  const canAddMoreAnswers = (activeQuestion?.answers.length ?? 0) < MAX_ANSWERS;

  // Change the text of one answer
  const handleAnswerTextChange = (answerId: number, text: string) =>
    onUpdateActiveQuestion((question) => ({
      ...question,
      answers: question.answers.map((item) => (item.id === answerId ? { ...item, text } : item)),
    }));

  // Mark one answer as the correct one
  const handleMarkCorrect = (answerId: number) =>
    onUpdateActiveQuestion((question) => ({ ...question, correctAnswerId: answerId }));

  // Hide the new answer input and clear its text
  const handleCancelAddAnswer = () => {
    onSetAddingAnswer(false);
    onSetNewAnswer('');
  };

  return (
    <>
      {/* Question headline (and the tabs in bulk mode) */}
      <section className="m-4 border border-gray-100 bg-white">
        <h2 className="bg-blue-600 px-2 py-1.5 text-sm font-medium text-white">
          {bulkAddMode ? 'Questions' : 'Question Information'}
        </h2>

        {bulkAddMode && (
          <QuestionTabs
            questions={questions}
            activeQuestionId={activeQuestionId}
            isSaving={isSaving}
            canManageImmutableExams={canManageImmutableExams}
            onSelect={onSelectQuestion}
            onDelete={onDeleteQuestionTab}
            onAdd={onAddQuestion}
          />
        )}

        {activeQuestion ? (
          <div className="space-y-1.5 p-3">
            {activeQuestion.pendingDelete && (
              <p className="text-sm text-red-600">
                This question is marked for deletion. Click its X again to undo.
              </p>
            )}
            <label htmlFor="question" className="text-sm font-medium text-gray-700">
              Question Headline
            </label>
            <Input
              id="question"
              name="question"
              value={activeQuestion.text}
              onChange={(event) =>
                onUpdateActiveQuestion((question) => ({ ...question, text: event.target.value }))
              }
              required
              disabled={isLocked}
            />
          </div>
        ) : (
          <p className="p-4 text-sm text-gray-500">No questions yet. Select + to add a question.</p>
        )}
      </section>

      {/* Answers */}
      {activeQuestion && (
        <section className="m-4 border border-gray-100 bg-white">
          <div className="flex h-10 items-center justify-between bg-gray-200 ps-4">
            <h2 className="text-sm font-medium text-gray-700">Body</h2>
            <Button
              type="button"
              disabled={isLocked || !canAddMoreAnswers}
              onClick={() => onSetAddingAnswer(true)}
              aria-expanded={isAddingAnswer}
              className="h-full gap-1 rounded-none bg-emerald-500 px-3 text-xs text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              <Plus size={14} /> Add Answer
            </Button>
          </div>

          <fieldset disabled={isLocked} className="divide-y divide-gray-100">
            <legend className="sr-only">Question answers</legend>
            {activeQuestion.answers.map((answer, index) => {
              const isCorrect = answer.id === activeQuestion.correctAnswerId;

              return (
                <div key={answer.id} className={ANSWER_ROW_CLASS}>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Remove answer ${index + 1}`}
                    disabled={activeQuestion.answers.length <= MIN_ANSWERS}
                    onClick={() => onRemoveAnswer(answer.id)}
                    className="h-full min-h-11 rounded-none bg-red-50 p-0 text-red-500 hover:bg-red-100"
                  >
                    <Trash2 size={15} />
                  </Button>
                  <Input
                    value={answer.text}
                    onChange={(event) => handleAnswerTextChange(answer.id, event.target.value)}
                    aria-label={`Answer ${index + 1}`}
                    required
                    className="min-w-0 border-0 shadow-none focus-visible:ring-0"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    aria-pressed={isCorrect}
                    onClick={() => handleMarkCorrect(answer.id)}
                    className={`mr-2 h-8 gap-1 rounded-none px-2 text-xs ${
                      isCorrect
                        ? 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {isCorrect ? <CheckCheck size={14} /> : <Check size={14} />}
                    {isCorrect ? 'Correct Answer' : 'Mark Correct'}
                  </Button>
                </div>
              );
            })}
          </fieldset>

          {/* New answer row: Enter adds the answer */}
          {isAddingAnswer && (
            <div className={`${ANSWER_ROW_CLASS} bg-emerald-50`}>
              <Button
                type="button"
                variant="ghost"
                aria-label="Cancel adding answer"
                disabled={isLocked}
                onClick={handleCancelAddAnswer}
                className="h-full min-h-11 rounded-none p-0"
              >
                <X
                  size={16}
                  className="box-content rounded-full border border-gray-300 p-1 text-gray-500"
                />
              </Button>
              <Input
                autoFocus
                value={newAnswer}
                onChange={(event) => onSetNewAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    onAddAnswer();
                  }
                }}
                aria-label="New answer body"
                placeholder="Enter answer body"
                disabled={isSaving}
                className="min-w-0 border-emerald-300 bg-white"
              />
              <Button
                type="button"
                disabled={isLocked || !newAnswer.trim() || !canAddMoreAnswers}
                onClick={onAddAnswer}
                className="mr-2 h-8 gap-1 rounded-none bg-emerald-500 px-3 text-xs text-white hover:bg-emerald-600"
              >
                <Plus size={14} /> Add
              </Button>
            </div>
          )}
        </section>
      )}
    </>
  );
}