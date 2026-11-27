"use client";

import { useState } from "react";
import Link from "next/link";
import { BookPlus, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteExam } from "@/features/dashboard/exams/apis/exams.api";
import { DeleteExamDialog } from "./exam-delete-button";

const RowActions = ({
  id,
  immutable,
  onDeleted,
}: {
  id: string;
  immutable: boolean;
  onDeleted: (id: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = async () => {
    if (immutable) return;
    setIsDeleting(true);
    try {
      await deleteExam(id);
      onDeleted(id);
      setConfirmDelete(false);
      toast.success("Exam deleted successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete exam");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className=" bg-gray-100 p-1 text-gray-600 hover:bg-gray-200"
        aria-label="Row actions"
        aria-expanded={open}
      >
        <MoreHorizontal size={16} />
      </button>

      {open && (
        <>
          <button className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} aria-label="Close menu" />
          <ul className="absolute right-0 top-full z-20 mt-1 w-35 border bg-white text-xs shadow-lg">
            <li>
              <Link
                href={`/admin/exams/${encodeURIComponent(id)}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50"
              >
                <Eye size={14} className="text-emerald-500" /> View
              </Link>
            </li>
            <li>
              <Link
                href={`/admin/exams/${encodeURIComponent(id)}/edit`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50"
              >
                <Pencil size={14} className="text-blue-500" /> Edit
              </Link>
            </li>
            <li>
              <Link
                href={`/admin/exams/${encodeURIComponent(id)}/questions/new`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50"
              >
                <BookPlus size={14} className="text-indigo-500" /> Add question
              </Link>
            </li>
            <li>
              <button
                type="button"
                disabled={isDeleting || immutable}
                title={immutable ? "Immutable exams cannot be deleted" : undefined}
                onClick={() => {
                  setOpen(false);
                  setConfirmDelete(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} className="text-red-500" />
                {immutable ? "Immutable" : isDeleting ? "Deleting..." : "Delete"}
              </button>
            </li>
          </ul>
        </>
      )}
      {confirmDelete && (
        <DeleteExamDialog
          isDeleting={isDeleting}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </div>
  );
};

export default RowActions;