'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Eye, MoreHorizontal, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import { deleteAuditLog } from '@/features/admin/audit-log/apis/audit-log.api';
import { Button } from '@/shared/components/ui/button';

type RowActionsProps = {
  id: string;
  canView: boolean;
  canDelete: boolean;
  onDeleted: (id: string) => void;
};

type DeleteAuditLogDialogProps = {
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// Ids used to connect the dialog with its title and description (accessibility)
const TITLE_ID = 'delete-audit-log-title';
const DESCRIPTION_ID = 'delete-audit-log-description';

// Shared classes for the items in the actions menu
const MENU_ITEM_CLASS = 'flex w-full items-center gap-2 px-3 py-2 text-left';

// Confirmation dialog shown before deleting a log
function DeleteAuditLogDialog({ isDeleting, onClose, onConfirm }: DeleteAuditLogDialogProps) {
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
          Delete this audit log?
        </h2>
        <p id={DESCRIPTION_ID} className="text-sm text-gray-500">
          This action permanently removes this audit log entry and cannot be undone.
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
          {isDeleting ? 'Deleting...' : 'Delete audit log'}
        </Button>
      </div>
    </dialog>
  );
}

// "..." menu for a table row, with View and Delete actions
const RowActions = ({ id, canView, canDelete, onDeleted }: RowActionsProps) => {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeMenu = () => setOpen(false);

  // Close the menu and ask the user to confirm
  const openDeleteDialog = () => {
    setOpen(false);
    setConfirmDelete(true);
  };

  // Delete the log, then tell the parent and show a toast
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAuditLog(id);
      onDeleted(id);
      setConfirmDelete(false);
      toast.success('Audit log deleted successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete audit log');
    } finally {
      setIsDeleting(false);
    }
  };

  // Nothing to show when the user has no permissions
  if (!canView && !canDelete) return null;

  return (
    <div className="relative flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="bg-gray-100 p-1 text-gray-600 hover:bg-gray-200"
        aria-label="Row actions"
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
            aria-label="Close menu"
          />
          <ul className="absolute right-0 top-full z-20 mt-1 w-36 border bg-white text-xs shadow-lg">
            {canView && (
              <li>
                <Link
                  href={`/admin/audit-log/${encodeURIComponent(id)}`}
                  onClick={closeMenu}
                  className={`${MENU_ITEM_CLASS} hover:bg-gray-50`}
                >
                  <Eye size={14} className="text-emerald-500" /> View
                </Link>
              </li>
            )}
            {canDelete && (
              <li>
                <button
                  type="button"
                  onClick={openDeleteDialog}
                  className={`${MENU_ITEM_CLASS} hover:bg-red-50`}
                >
                  <Trash2 size={14} className="text-red-500" /> Delete
                </button>
              </li>
            )}
          </ul>
        </>
      )}

      {confirmDelete && (
        <DeleteAuditLogDialog
          isDeleting={isDeleting}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </div>
  );
};

export default RowActions;