"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteExam } from "@/features/dashboard/exams/apis/exams.api";
import { Button } from "@/shared/components/ui/button";

export default function ExamDeleteButton({
    examId,
    immutable,
}: {
    examId: string;
    immutable: boolean;
}) {
    const router = useRouter();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteExam(examId);
            toast.success("Exam deleted successfully");
            router.push("/admin/exams");
            router.refresh();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not delete exam");
        } finally {
            setIsDeleting(false);
            setConfirmDelete(false);
        }
    };

    return (
        <>
            <Button
                type="button"
                disabled={immutable}
                title={immutable ? "Immutable exams cannot be deleted" : undefined}
                onClick={() => setConfirmDelete(true)}
                className="gap-2 rounded-none bg-red-600 p-4 text-white hover:bg-red-700"
            >
                <Trash2 /> Delete
            </Button>
            {confirmDelete && (
                <DeleteExamDialog
                    isDeleting={isDeleting}
                    onClose={() => setConfirmDelete(false)}
                    onConfirm={() => void handleDelete()}
                />
            )}
        </>
    );
}

export const DeleteExamDialog = ({
    isDeleting,
    onClose,
    onConfirm,
}: {
    isDeleting: boolean;
    onClose: () => void;
    onConfirm: () => void;
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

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
            aria-labelledby="delete-exam-title"
            aria-describedby="delete-exam-description"
            onCancel={(event) => {
                event.preventDefault();
                if (!isDeleting) onClose();
            }}
            className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-150 overflow-hidden rounded-none border-none bg-white p-0 text-gray-900 backdrop:bg-black/50"
        >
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

            <div className="flex flex-col items-center px-6 pb-8 pt-2 text-center sm:px-8">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                    <AlertTriangle className="text-[#E74C3C]" size={32} aria-hidden="true" />
                </div>
                <h2 id="delete-exam-title" className="mb-3 text-xl font-semibold text-[#E74C3C]">
                    Are you sure you want to delete this exam?
                </h2>
                <p id="delete-exam-description" className="text-sm text-gray-500">
                    This action is permanent and cannot be undone.
                </p>
            </div>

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
                    {isDeleting ? "Deleting..." : "Yes, delete"}
                </Button>
            </div>
        </dialog>
    );
};