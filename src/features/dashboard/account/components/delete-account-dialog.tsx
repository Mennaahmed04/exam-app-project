'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useDeleteAccount } from '../hooks/deleta-account-hook';

export function DeleteAccountDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { mutate: deleteAccount, isPending, error } = useDeleteAccount();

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
      aria-labelledby='delete-account-title'
      aria-describedby='delete-account-description'
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className='m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-150 overflow-hidden rounded-none border-none bg-white p-0 text-gray-900  backdrop:bg-black/50'
    >
      <div className='flex justify-end p-4 pb-0'>
        <Button
          type='button'
          variant='ghost'
          className='m-0 h-auto border-none bg-transparent p-0 text-gray-400 hover:bg-transparent hover:text-gray-600'
          disabled={isPending}
          onClick={onClose}
          aria-label='Close'
        >
          <X size={20} aria-hidden='true' />
        </Button>
      </div>

      <div className='flex flex-col items-center px-6 pb-8 pt-2 text-center sm:px-8'>
        <div className='mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50'>
          <AlertTriangle className='text-[#E74C3C]' size={32} aria-hidden='true' />
        </div>
        <h2 id='delete-account-title' className='mb-3 text-xl font-semibold text-[#E74C3C]'>
          Are you sure you want to delete your account?
        </h2>
        <p id='delete-account-description' className='text-sm text-gray-500'>
          This action is permanent and cannot be undone.
        </p>
      </div>

      {error && (
        <p className='px-6 pb-4 text-center text-sm text-red-500' role='alert'>
          {error.message}
        </p>
      )}

      <div className='flex flex-row items-center gap-3 border-t border-gray-200 bg-gray-50 p-4'>
        <Button
          type='button'
          variant='outline'
          className='flex-1 rounded-none border-none bg-gray-200 py-3 font-bold text-gray-700 hover:bg-gray-300 hover:text-gray-700'
          disabled={isPending}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type='button'
          variant='destructive'
          className='flex-1 rounded-none bg-[#E74C3C] py-3 font-bold text-white hover:bg-[#c0392b]'
          disabled={isPending}
          onClick={() => deleteAccount()}
        >
          {isPending ? 'Deleting...' : 'Yes, delete'}
        </Button>
      </div>
    </dialog>
  );
}
