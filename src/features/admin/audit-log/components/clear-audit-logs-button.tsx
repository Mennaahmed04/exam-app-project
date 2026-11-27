"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Shredder, X } from "lucide-react";
import { toast } from "sonner";
import { clearAuditLogs } from "@/features/admin/audit-log/apis/audit-log.api";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

export default function ClearAuditLogsButton() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const handleClear = async () => {
    setIsClearing(true);
    try {
      const deletedCount = await clearAuditLogs();
      toast.success(`${deletedCount} audit ${deletedCount === 1 ? "log" : "logs"} cleared`);
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not clear audit logs");
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(buttonVariants(), "w-full rounded-none bg-red-500 p-4 gap-2.5 text-white hover:bg-red-600 sm:w-auto")}
      >
        <Shredder size={16} /> Clear All Logs
      </Button>

      {isOpen && (
        <ClearAuditLogsDialog
          isClearing={isClearing}
          onClose={() => setIsOpen(false)}
          onConfirm={() => void handleClear()}
        />
      )}
    </>
  );
}

function ClearAuditLogsDialog({
  isClearing,
  onClose,
  onConfirm,
}: {
  isClearing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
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
      aria-labelledby="clear-audit-logs-title"
      aria-describedby="clear-audit-logs-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!isClearing) onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-150 overflow-hidden rounded-none border-none bg-white p-0 text-gray-900 backdrop:bg-black/50"
    >
      <div className="flex justify-end p-4 pb-0">
        <Button
          type="button"
          variant="ghost"
          className="m-0 h-auto border-none bg-transparent p-0 text-gray-400 hover:bg-transparent hover:text-gray-600"
          disabled={isClearing}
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
        <h2 id="clear-audit-logs-title" className="mb-3 text-xl font-semibold text-[#E74C3C]">
          Permanently clear all audit logs?
        </h2>
        <p id="clear-audit-logs-description" className="text-sm text-gray-500">
          This will permanently remove every audit log and cannot be undone.
        </p>
      </div>

      <div className="flex flex-row items-center gap-3 border-t border-gray-200 bg-gray-50 p-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1 rounded-none border-none bg-gray-200 py-3 font-bold text-gray-700 hover:bg-gray-300 hover:text-gray-700"
          disabled={isClearing}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="flex-1 rounded-none bg-[#E74C3C] py-3 font-bold text-white hover:bg-[#c0392b]"
          disabled={isClearing}
          onClick={onConfirm}
        >
          {isClearing ? "Clearing..." : "Clear all logs"}
        </Button>
      </div>
    </dialog>
  );
}
