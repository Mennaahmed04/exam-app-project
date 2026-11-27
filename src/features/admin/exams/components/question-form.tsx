'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, CopyPlus, Save, X } from 'lucide-react';
import { toast } from 'sonner';

import { createExamQuestion } from '@/features/dashboard/exams/apis/exams.api';
import { deleteQuestion, updateQuestion } from '@/features/dashboard/exams/apis/question.api';
import type { Question, QuestionDetails } from '@/features/dashboard/exams/types/question-type';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

import QuestionEditor from './question-editor';
import { MAX_ANSWERS, type QuestionDraft } from './question-form.types';
import { DeleteQuestionDialog } from './question-row-actions';

type ExamOption = { id: string; title: string; immutable: boolean };

type PreparedQuestion = {
  id: number;
  values: {
    text: string;
    answers: { text: string; isCorrect: boolean }[];
  };
};

type QuestionFormProps = {
  examId: string;
  examImmutable: boolean;
  exams: ExamOption[];
  examQuestions: Question[];
  canManageImmutableExams: boolean;
  startInBulkMode?: boolean;
  initialQuestion?: QuestionDetails;
};

// A new question starts with two empty answers
const createEmptyQuestion = (id: number): QuestionDraft => ({
  id,
  immutable: false,
  text: '',
  answers: [
    { id: 0, text: '' },
    { id: 1, text: '' },
  ],
  correctAnswerId: 0,
});

// Convert a saved question into an editable draft
const toQuestionDraft = (question: Question, id: number, examImmutable: boolean): QuestionDraft => {
  const correctIndex = question.answers.findIndex((answer) => answer.isCorrect);
  return {
    id,
    questionId: question.id,
    immutable: question.immutable ?? examImmutable,
    text: question.text,
    answers: question.answers.map((answer, answerId) => ({ id: answerId, text: answer.text })),
    correctAnswerId: correctIndex < 0 ? 0 : correctIndex,
  };
};

const examPath = (examId: string) => `/admin/exams/${encodeURIComponent(examId)}`;

// Example: "1 question", "3 questions"
const formatQuestionCount = (count: number) => `${count} ${count === 1 ? 'question' : 'questions'}`;

// Check one draft and convert it to the shape the API expects.
// Shows a toast and returns null when the draft is invalid.
const prepareQuestion = (question: QuestionDraft, index: number): PreparedQuestion | null => {
  const label = `Q${index + 1}`;
  const text = question.text.trim();
  const answers = question.answers.map((answer) => ({ ...answer, text: answer.text.trim() }));

  if (!text) {
    toast.error(`Enter the headline for ${label}`);
    return null;
  }
  if (answers.length < 2 || answers.some((answer) => !answer.text)) {
    toast.error(`Enter at least two answers and fill out each answer in ${label}`);
    return null;
  }
  if (answers.length > MAX_ANSWERS) {
    toast.error(`${label} cannot have more than ${MAX_ANSWERS} answers`);
    return null;
  }
  if (
    question.correctAnswerId === null ||
    !answers.some((answer) => answer.id === question.correctAnswerId)
  ) {
    toast.error(`Mark one answer as correct in ${label}`);
    return null;
  }

  return {
    id: question.id,
    values: {
      text,
      answers: answers.map((answer) => ({
        text: answer.text,
        isCorrect: answer.id === question.correctAnswerId,
      })),
    },
  };
};

export default function QuestionForm({
  examId,
  examImmutable,
  exams,
  examQuestions,
  canManageImmutableExams,
  startInBulkMode = false,
  initialQuestion,
}: QuestionFormProps) {
  const router = useRouter();

  // Counters for new draft ids and answer ids
  const nextQuestionId = useRef(Math.max(examQuestions.length + (startInBulkMode ? 2 : 1), 2));
  const nextAnswerId = useRef(initialQuestion?.answers.length ?? 2);
  // True once the saved questions were loaded as drafts for bulk mode
  const bulkDraftsLoaded = useRef(startInBulkMode);

  const [selectedExamId, setSelectedExamId] = useState(examId);
  const [questions, setQuestions] = useState<QuestionDraft[]>(() => {
    const existing = examQuestions.map((question, index) =>
      toQuestionDraft(question, index + 1, examImmutable),
    );

    // Make sure the question being edited is in the list
    if (initialQuestion && !existing.some((item) => item.questionId === initialQuestion.id)) {
      existing.push({
        ...toQuestionDraft(initialQuestion, existing.length + 1, examImmutable),
        immutable: initialQuestion.immutable || examImmutable,
      });
    }

    // Bulk mode: all questions plus one empty draft (when adding)
    if (startInBulkMode) {
      if (!initialQuestion) existing.push(createEmptyQuestion(existing.length + 1));
      return existing;
    }
    // Single edit: only the question being edited
    if (initialQuestion) {
      return existing.filter((item) => item.questionId === initialQuestion.id);
    }
    // Single add: one empty draft
    return [createEmptyQuestion(1)];
  });
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(() => {
    if (startInBulkMode && !initialQuestion) return examQuestions.length + 1;
    if (initialQuestion) {
      return questions.find((item) => item.questionId === initialQuestion.id)?.id ?? null;
    }
    return 1;
  });
  const [bulkAddMode, setBulkAddMode] = useState(startInBulkMode);
  const [isAddingAnswer, setIsAddingAnswer] = useState(false);
  const [newAnswer, setNewAnswer] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  // Set when the user must confirm saving together with deleting questions
  const [preparedQuestions, setPreparedQuestions] = useState<PreparedQuestion[] | null>(null);

  const selectedExam = exams.find((exam) => exam.id === selectedExamId);
  const activeQuestion = questions.find((question) => question.id === activeQuestionId);
  // Saved questions the user marked for deletion
  const pendingDeleteQuestions = questions.filter(
    (question) => question.pendingDelete && question.questionId,
  );

  // Details page of the question being edited (null when adding)
  const questionDetailsPath = initialQuestion
    ? `${examPath(examId)}/questions/${encodeURIComponent(initialQuestion.id)}`
    : null;

  // Hide the "add answer" input and clear its text
  const resetAnswerInput = () => {
    setIsAddingAnswer(false);
    setNewAnswer('');
  };

  const updateActiveQuestion = (update: (question: QuestionDraft) => QuestionDraft) => {
    if (activeQuestionId === null) return;
    setQuestions((current) =>
      current.map((question) => (question.id === activeQuestionId ? update(question) : question)),
    );
  };

  const handleSelectQuestion = (id: number) => {
    setActiveQuestionId(id);
    resetAnswerInput();
  };

  const handleAddAnswer = () => {
    if (!activeQuestion) return;

    const text = newAnswer.trim();
    if (!text) {
      toast.error('Enter an answer before adding it');
      return;
    }
    if (activeQuestion.answers.length >= MAX_ANSWERS) {
      toast.error(`A question cannot have more than ${MAX_ANSWERS} answers`);
      return;
    }

    updateActiveQuestion((question) => ({
      ...question,
      answers: [...question.answers, { id: nextAnswerId.current++, text }],
    }));
    resetAnswerInput();
  };

  const handleRemoveAnswer = (answerId: number) => {
    if (!activeQuestion) return;

    const remainingAnswers = activeQuestion.answers.filter((answer) => answer.id !== answerId);
    updateActiveQuestion((question) => ({
      ...question,
      answers: remainingAnswers,
      // If the correct answer was removed, the first remaining answer becomes correct
      correctAnswerId:
        question.correctAnswerId === answerId
          ? (remainingAnswers[0]?.id ?? null)
          : question.correctAnswerId,
    }));
  };

  const handleAddQuestion = () => {
    const question = createEmptyQuestion(nextQuestionId.current++);
    setQuestions((current) => [...current, question]);
    setActiveQuestionId(question.id);
    resetAnswerInput();
  };

  // Turn bulk mode on or off. The first time it turns on, the saved questions are loaded.
  const handleToggleBulkMode = () => {
    if (bulkAddMode && pendingDeleteQuestions.length > 0) {
      toast.error('Save the pending deletions or undo them before exiting bulk mode');
      return;
    }

    if (!bulkAddMode && !bulkDraftsLoaded.current) {
      setSelectedExamId(examId);

      let existing = examQuestions.map((question, index) =>
        toQuestionDraft(question, index + 1, examImmutable),
      );
      if (initialQuestion && !existing.some((item) => item.questionId === initialQuestion.id)) {
        existing.push(toQuestionDraft(initialQuestion, existing.length + 1, examImmutable));
      }

      // Keep the draft the user is already working on
      const current = questions[0];
      if (!initialQuestion && current) {
        existing.push({ ...current, id: nextQuestionId.current++ });
      } else if (initialQuestion && current) {
        existing = existing.map((item) =>
          item.questionId === initialQuestion.id ? current : item,
        );
      }
      if (!initialQuestion && existing.length === 0) {
        existing.push(createEmptyQuestion(nextQuestionId.current++));
      }

      setQuestions(existing);
      setActiveQuestionId(
        initialQuestion
          ? (existing.find((item) => item.questionId === initialQuestion.id)?.id ?? null)
          : (existing[existing.length - 1]?.id ?? null),
      );
      bulkDraftsLoaded.current = true;
    }

    setBulkAddMode((current) => !current);
  };

  // Remove a draft that was never saved
  const removeQuestionDraft = (questionId: number) => {
    const index = questions.findIndex((question) => question.id === questionId);
    const remainingQuestions = questions.filter((question) => question.id !== questionId);
    setQuestions(remainingQuestions);

    // If it was the active one, select the previous draft
    if (activeQuestionId === questionId) {
      setActiveQuestionId(remainingQuestions[Math.max(0, index - 1)]?.id ?? null);
      resetAnswerInput();
    }
  };

  // Saved questions are marked for deletion (can be undone), drafts are removed right away
  const handleQuestionTabDelete = (question: QuestionDraft) => {
    if (!question.questionId) {
      removeQuestionDraft(question.id);
      return;
    }

    setQuestions((current) =>
      current.map((item) =>
        item.id === question.id ? { ...item, pendingDelete: !item.pendingDelete } : item,
      ),
    );
    if (!question.pendingDelete && activeQuestionId === question.id) resetAnswerInput();
  };

  // Save new and changed questions first, then delete the marked ones
  const saveQuestions = async (prepared: PreparedQuestion[]) => {
    setIsSaving(true);
    const savedQuestionIds: number[] = [];
    const updatedQuestionIds: number[] = [];
    const deletedQuestionIds: number[] = [];

    try {
      for (const question of prepared) {
        const draft = questions.find((item) => item.id === question.id);
        if (draft?.questionId) {
          await updateQuestion(draft.questionId, question.values, examId);
          updatedQuestionIds.push(question.id);
        } else {
          await createExamQuestion(selectedExamId, question.values);
        }
        savedQuestionIds.push(question.id);
      }

      for (const question of pendingDeleteQuestions) {
        if (!question.questionId) continue;
        await deleteQuestion(question.questionId, examId);
        deletedQuestionIds.push(question.id);
      }

      let message: string;
      if (pendingDeleteQuestions.length > 0) {
        message = `${savedQuestionIds.length} questions saved; ${formatQuestionCount(deletedQuestionIds.length)} deleted`;
      } else if (initialQuestion && !bulkAddMode) {
        message = 'Question updated successfully';
      } else if (bulkAddMode) {
        message = `${savedQuestionIds.length} questions saved successfully`;
      } else {
        message = 'Question added successfully';
      }
      toast.success(message);

      router.push(
        questionDetailsPath && !bulkAddMode ? questionDetailsPath : examPath(selectedExamId),
      );
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not add question';
      const savedNewQuestionIds = savedQuestionIds.filter((savedId) => {
        const draft = questions.find((question) => question.id === savedId);
        return draft && !draft.questionId;
      });

      const somethingWasDone =
        updatedQuestionIds.length > 0 ||
        savedNewQuestionIds.length > 0 ||
        deletedQuestionIds.length > 0;

      if (somethingWasDone) {
        // Remove what was already saved or deleted, so a retry doesn't repeat it
        const completedIds = new Set([...savedNewQuestionIds, ...deletedQuestionIds]);
        const remainingQuestions = questions.filter((question) => !completedIds.has(question.id));
        setQuestions(remainingQuestions);
        setActiveQuestionId((current) =>
          remainingQuestions.some((question) => question.id === current)
            ? current
            : (remainingQuestions[0]?.id ?? null),
        );
        toast.error(
          `${updatedQuestionIds.length} questions updated, ${savedNewQuestionIds.length} new questions saved, and ${deletedQuestionIds.length} questions deleted before the error. ${message}`,
        );
      } else {
        toast.error(message);
      }
    } finally {
      setIsSaving(false);
      setPreparedQuestions(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Permission and basic checks
    if (!selectedExam) {
      toast.error('Select an exam for this question');
      return;
    }
    if (selectedExam.immutable && !canManageImmutableExams) {
      toast.error('Only super admins can add questions to an immutable exam');
      return;
    }
    if (
      bulkAddMode &&
      questions.some((question) => question.questionId && question.immutable) &&
      !canManageImmutableExams
    ) {
      toast.error('Only super admins can edit or delete questions in an immutable exam');
      return;
    }
    if (questions.length === 0) {
      toast.error('Add at least one question');
      return;
    }

    // Bulk mode saves every draft, single mode saves only the active one
    const questionsToSave = (
      bulkAddMode ? questions : questions.filter((question) => question.id === activeQuestionId)
    ).filter((question) => !question.pendingDelete);
    if (questionsToSave.length === 0 && pendingDeleteQuestions.length === 0) {
      toast.error('Add or update at least one question');
      return;
    }

    // Validate every question (each invalid one shows its own toast)
    const checked = questionsToSave.map(prepareQuestion);
    const prepared = checked.filter((question): question is PreparedQuestion => question !== null);
    if (prepared.length !== checked.length) return;

    // Ask for confirmation first when questions will be deleted
    if (pendingDeleteQuestions.length > 0) {
      setPreparedQuestions(prepared);
      return;
    }
    await saveQuestions(prepared);
  };

  // Text of the save button
  const getSaveLabel = () => {
    if (isSaving) return 'Saving...';
    if (pendingDeleteQuestions.length > 0) return 'Save changes';
    if (bulkAddMode) return `Save ${formatQuestionCount(questions.length)}`;
    return initialQuestion ? 'Save' : 'Save question';
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      {/* Top bar: bulk mode toggle, cancel and save */}
      <div className="flex w-full max-w-full min-w-0 flex-col gap-3 border-y border-gray-100 bg-white px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          disabled={isSaving}
          onClick={handleToggleBulkMode}
          aria-pressed={bulkAddMode}
          className={`h-8 w-auto shrink-0 gap-1 self-start rounded-none px-3 text-xs sm:self-auto ${
            bulkAddMode
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <CopyPlus size={14} /> {bulkAddMode ? 'Exit Bulk Add Mode' : 'Bulk Add Mode'}
        </Button>
        <div className="flex w-full max-w-full shrink-0 items-center justify-end gap-2 sm:ml-auto sm:w-auto">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => router.push(questionDetailsPath ?? examPath(examId))}
            className="h-7 w-auto shrink-0 gap-1 rounded-none border-0 bg-gray-200 px-2 py-4 text-xs text-gray-700 hover:bg-gray-300"
          >
            <X size={14} /> Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSaving || questions.length === 0}
            className="h-9 gap-2 rounded-none bg-emerald-500 px-4 text-white hover:bg-emerald-600"
          >
            <Save size={14} />
            {getSaveLabel()}
          </Button>
        </div>
      </div>

      {/* Exam: read-only when editing, a select when adding */}
      <section className="m-4 border border-gray-100 bg-white">
        <h2 className="bg-blue-600 px-2 py-1.5 text-sm font-medium text-white">Exam Info</h2>
        <div className="space-y-1.5 p-3">
          <label htmlFor="exam-title" className="text-sm font-medium text-gray-700">
            Exam
          </label>
          {initialQuestion ? (
            <Input
              id="exam-title"
              value={selectedExam?.title ?? initialQuestion.exam.title}
              readOnly
              aria-label="Selected exam"
              className="bg-gray-50"
            />
          ) : (
            <div className="relative">
              <select
                id="exam-title"
                value={selectedExamId}
                onChange={(event) => setSelectedExamId(event.target.value)}
                disabled={isSaving || bulkAddMode}
                aria-label="Select exam"
                className="h-10 w-full appearance-none border border-input bg-white px-3 pr-9 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {exams.map((exam) => (
                  <option
                    key={exam.id}
                    value={exam.id}
                    disabled={exam.immutable && !canManageImmutableExams}
                  >
                    {exam.title}
                    {exam.immutable ? ' (Immutable)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
              />
            </div>
          )}
        </div>
      </section>

      <QuestionEditor
        questions={questions}
        activeQuestionId={activeQuestionId}
        activeQuestion={activeQuestion}
        bulkAddMode={bulkAddMode}
        isSaving={isSaving}
        canManageImmutableExams={canManageImmutableExams}
        isAddingAnswer={isAddingAnswer}
        newAnswer={newAnswer}
        onSelectQuestion={handleSelectQuestion}
        onDeleteQuestionTab={handleQuestionTabDelete}
        onAddQuestion={handleAddQuestion}
        onUpdateActiveQuestion={updateActiveQuestion}
        onSetAddingAnswer={setIsAddingAnswer}
        onSetNewAnswer={setNewAnswer}
        onAddAnswer={handleAddAnswer}
        onRemoveAnswer={handleRemoveAnswer}
      />

      {/* Confirm before saving together with deleting questions */}
      {preparedQuestions !== null && pendingDeleteQuestions.length > 0 && (
        <DeleteQuestionDialog
          isDeleting={isSaving}
          title={`Save changes and delete ${formatQuestionCount(pendingDeleteQuestions.length)}?`}
          description="Any non-deleted question changes will be saved, and the marked questions will be permanently deleted."
          confirmLabel="Save and delete"
          busyLabel="Saving..."
          onClose={() => {
            if (!isSaving) setPreparedQuestions(null);
          }}
          onConfirm={() => void saveQuestions(preparedQuestions)}
        />
      )}
    </form>
  );
}