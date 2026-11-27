'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Eye, MoreHorizontal, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import { deleteQuestion } from '@/features/dashboard/exams/apis/question.api';
import { Button } from '@/shared/components/ui/button';

type Props = {
  examId: string;
  questionId: string;
  examImmutable: boolean;
  canManageQuestions: boolean;
};

type QuestionDeleteButtonProps = {
  examId: string;
  questionId: string;
  actionsDisabled: boolean;
  restrictedTooltip: string;
};

type DeleteQuestionDialogProps = {
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  busyLabel?: string;
};

type UseDeleteQuestionOptions = {
  examId: string;
  questionId: string;
  actionsDisabled: boolean;
  restrictedMessage: string;
  // Where to go after deleting (stay on the page when empty)
  redirectTo?: string;
};

const RESTRICTED_MESSAGE = 'Only super admins can edit or delete questions in an immutable exam';

// Ids used to connect the dialog with its title and description (accessibility)
const TITLE_ID = 'delete-question-title';
const DESCRIPTION_ID = 'delete-question-description';

// Shared classes for the items in the actions menu
const MENU_ITEM_CLASS = 'flex items-center gap-2 px-3 py-2';

const examPath = (examId: string) => `/admin/exams/${encodeURIComponent(examId)}`;

// Delete state and logic shared by the row menu and the delete button
const useDeleteQuestion = ({
  examId,
  questionId,
  actionsDisabled,
  restrictedMessage,
  redirectTo,
}: UseDeleteQuestionOptions) => {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (actionsDisabled) {
      toast.error(restrictedMessage);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteQuestion(questionId, examId);
      toast.success('Question deleted successfully');
      setConfirmDelete(false);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete the question');
    } finally {
      setIsDeleting(false);
    }
  };

  return { confirmDelete, setConfirmDelete, isDeleting, handleDelete };
};

// Confirmation dialog, the texts can be changed with props
export const DeleteQuestionDialog = ({
  isDeleting,
  onClose,
  onConfirm,
  title = 'Are you sure you want to delete this question?',
  description = 'This action is permanent and cannot be undone.',
  confirmLabel = 'Yes, delete',
  busyLabel = 'Deleting...',
}: DeleteQuestionDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Open as a modal on mount and close it on unmount
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={TITLE_ID}
      aria-describedby={DESCRIPTION_ID}
      onCancel={(event) => {
        // Handle the Escape key ourselves, and block it while deleting
        event.preventDefault();
        if (!isDeleting) onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-150 overflow-hidden rounded-none border-none bg-white p-0 text-gray-900 backdrop:bg-black/50"
    >
      {/* Close button */}
      <div className="flex justify-end p-4 pb-0">
        <Button
          type="button"
          variant="ghost"
          className="m-0 h-auto border-none bg-transparent p-0 text-gray-400 hover:bg-transparent hover:text-gray-600"
          disabled={isDeleting}
          onClick={onClose}
          aria-label="Close"
        >
          <X size={20} aria-hidden="true" />
        </Button>
      </div>

      {/* Warning message */}
      <div className="flex flex-col items-center px-6 pb-8 pt-2 text-center sm:px-8">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle className="text-[#E74C3C]" size={32} aria-hidden="true" />
        </div>
        <h2 id={TITLE_ID} className="mb-3 text-xl font-semibold text-[#E74C3C]">
          {title}
        </h2>
        <p id={DESCRIPTION_ID} className="text-sm text-gray-500">
          {description}
        </p>
      </div>

      {/* Cancel and confirm buttons */}
      <div className="flex flex-row items-center gap-3 border-t border-gray-200 bg-gray-50 p-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1 rounded-none border-none bg-gray-200 py-3 font-bold text-gray-700 hover:bg-gray-300 hover:text-gray-700"
          disabled={isDeleting}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="flex-1 rounded-none bg-[#E74C3C] py-3 font-bold text-white hover:bg-[#c0392b]"
          disabled={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? busyLabel : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
};

// Delete button for the question page, goes back to the exam after deleting
export function QuestionDeleteButton({
  examId,
  questionId,
  actionsDisabled,
  restrictedTooltip,
}: QuestionDeleteButtonProps) {
  const { confirmDelete, setConfirmDelete, isDeleting, handleDelete } = useDeleteQuestion({
    examId,
    questionId,
    actionsDisabled,
    restrictedMessage: restrictedTooltip,
    redirectTo: examPath(examId),
  });

  return (
    <>
      <Button
        type="button"
        disabled={isDeleting || actionsDisabled}
        title={actionsDisabled ? restrictedTooltip : undefined}
        onClick={() => setConfirmDelete(true)}
        className="gap-2.5 rounded-none bg-red-600 p-4 text-white hover:bg-red-700"
      >
        <Trash2 /> Delete
      </Button>

      {confirmDelete && (
        <DeleteQuestionDialog
          isDeleting={isDeleting}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

// "..." menu for a question row, with View, Edit and Delete actions
export default function QuestionRowActions({
  examId,
  questionId,
  examImmutable,
  canManageQuestions,
}: Props) {
  const [open, setOpen] = useState(false);

  // Only super admins can change questions of an immutable exam
  const actionsDisabled = examImmutable && !canManageQuestions;

  const { confirmDelete, setConfirmDelete, isDeleting, handleDelete } = useDeleteQuestion({
    examId,
    questionId,
    actionsDisabled,
    restrictedMessage: RESTRICTED_MESSAGE,
  });

  const questionPath = `${examPath(examId)}/questions/${encodeURIComponent(questionId)}`;

  const closeMenu = () => setOpen(false);

  // Close the menu and ask the user to confirm
  const openDeleteDialog = () => {
    setOpen(false);
    setConfirmDelete(true);
  };

  return (
    <div className="relative flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="bg-gray-100 p-1 text-gray-600 hover:bg-gray-200"
        aria-label="Question actions"
        aria-expanded={open}
      >
        <MoreHorizontal size={16} />
      </button>

      {open && (
        <>
          {/* Invisible full-screen layer: clicking outside closes the menu */}
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            onClick={closeMenu}
            aria-label="Close question actions"
          />
          <ul className="absolute right-0 top-full z-20 mt-1 w-36 border bg-white text-xs shadow-lg">
            <li>
              <Link
                href={questionPath}
                onClick={closeMenu}
                className={`${MENU_ITEM_CLASS} hover:bg-gray-50`}
              >
                <Eye size={14} className="text-emerald-500" /> View
              </Link>
            </li>
            <li>
              {actionsDisabled ? (
                <button
                  type="button"
                  disabled
                  title={RESTRICTED_MESSAGE}
                  className={`${MENU_ITEM_CLASS} w-full cursor-not-allowed text-left opacity-50`}
                >
                  <Pencil size={14} className="text-blue-500" /> Edit
                </button>
              ) : (
                <Link
                  href={`${questionPath}/edit`}
                  onClick={closeMenu}
                  className={`${MENU_ITEM_CLASS} hover:bg-gray-50`}
                >
                  <Pencil size={14} className="text-blue-500" /> Edit
                </Link>
              )}
            </li>
            <li>
              <button
                type="button"
                disabled={isDeleting || actionsDisabled}
                title={actionsDisabled ? RESTRICTED_MESSAGE : undefined}
                onClick={openDeleteDialog}
                className={`${MENU_ITEM_CLASS} w-full text-left hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <Trash2 size={14} className="text-red-500" />
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </li>
          </ul>
        </>
      )}

      {confirmDelete && (
        <DeleteQuestionDialog
          isDeleting={isDeleting}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </div>
  );
}