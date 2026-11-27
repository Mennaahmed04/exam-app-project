'use client';

import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { ChangeNewEmailField } from '@/features/auth/types/auth-types';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { changeNewEmailSchema } from '../schema/profile-schema';
import { useChangeEmail } from '../hooks/change-email-hook';
import { useConfirmChangeEmail } from '../hooks/verify-code-hook';
import { useCountdown } from '../hooks/use-countdown';
import { OtpInput } from './otp-input';
import { StepIndicator } from './step-indicator';

const OTP_LENGTH = 6;
const RESEND_DELAY = 60;
const emptyDigits = () => Array<string>(OTP_LENGTH).fill('');

type Step = 'email' | 'code';

interface ChangeEmailDialogProps {
  currentEmail: string;
  onEmailChanged: (email: string) => void;
  onClose: () => void;
}

export function ChangeEmailDialog({ onEmailChanged, onClose }: ChangeEmailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [step, setStep] = useState<Step>('email');
  const [requestedEmail, setRequestedEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(emptyDigits());
  const { secondsLeft, start: startCountdown } = useCountdown();

  const code = otpDigits.join('');
  const isCodeComplete = code.length === OTP_LENGTH;


  const emailForm = useForm<ChangeNewEmailField>({ resolver: zodResolver(changeNewEmailSchema) });

  const { mutate: requestEmailChange, isPending: isRequesting, error: requestError } = useChangeEmail();
  const { mutate: confirmEmailChange, isPending: isConfirming, error: confirmError } = useConfirmChangeEmail();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);


  const sendCode = (email: string) => {
    requestEmailChange(
      { newEmail: email },
      {
        onSuccess: () => {
          setRequestedEmail(email);
          setOtpDigits(emptyDigits());
          startCountdown(RESEND_DELAY);
          setStep('code');
        },
      },
    );
  };

  const verifyCode = () => {
    confirmEmailChange(
      { code },
      {
        onSuccess: () => {
          onEmailChanged(requestedEmail);
          onClose();
        },
      },
    );
  };

  const goBackToEmail = () => {
    setOtpDigits(emptyDigits());
    setStep('email');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby='change-email-title'
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className='m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-143 overflow-y-auto rounded-none border-none bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50'
    >
      {/* close button */}
      <div className='flex justify-end p-4 pb-0'>
        <Button
          type='button'
          variant='ghost'
          className='m-0 h-auto border-none bg-transparent p-0 text-gray-400 hover:bg-transparent hover:text-gray-600'
          onClick={onClose}
          aria-label='Close'
        >
          <X size={20} aria-hidden='true' />
        </Button>
      </div>

      <div className='px-6 pb-2'>
        <StepIndicator step={step} />

        <h2 id='change-email-title' className='font-inter text-3xl font-bold text-gray-900'>
          Change Email
        </h2>

        {/* STEP 1: the new email */}
        {step === 'email' && (
          <form
            noValidate
            onSubmit={emailForm.handleSubmit(({ newEmail }) => sendCode(newEmail))}
            className='space-y-2'
          >
            <p className='mt-2 font-inter text-2xl font-bold text-blue-600'>Enter your new email</p>

            <div className='space-y-2 pt-4'>
              <label htmlFor='newEmail' className='text-sm font-medium text-gray-700'>
                Email
              </label>
              <Input
                id='newEmail'
                type='email'
                placeholder='user@example.com'
                autoComplete='email'
                autoFocus
                aria-invalid={Boolean(emailForm.formState.errors.newEmail)}
                className='w-full rounded-none border-gray-200 p-3 text-sm transition-all focus-visible:border-blue-600 focus-visible:ring-0'
                {...emailForm.register('newEmail')}
              />

              {emailForm.formState.errors.newEmail && (
                <p className='text-sm text-red-500' role='alert'>
                  {emailForm.formState.errors.newEmail.message}
                </p>
              )}
              {requestError && (
                <p className='text-sm text-red-500' role='alert'>
                  {requestError.message}
                </p>
              )}
            </div>

            <div className='-mx-6 mt-8 border-t border-gray-200 bg-gray-50 px-6 py-6'>
              <Button
                type='submit'
                disabled={isRequesting}
                className='w-full cursor-pointer rounded-none bg-blue-600 py-4 font-semibold text-white hover:bg-[#124ec7]'
              >
                <span className='text-sm tracking-wide'>{isRequesting ? 'Sending code...' : 'Next'}</span>
                {!isRequesting && <ChevronRight size={18} strokeWidth={3} />}
              </Button>
            </div>
          </form>
        )}

        {/* STEP 2: the code */}
        {step === 'code' && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (isCodeComplete) verifyCode();
            }}
          >
            <div className='mt-2 flex flex-col gap-2'>
              <p className='font-inter text-2xl font-bold text-blue-600'>Verify OTP</p>
              <p className='text-sm text-gray-500'>
                Please enter the 6-digit code we sent to:
                <br />
                <span className='font-semibold text-black'>{requestedEmail}.</span>
                <button
                  type='button'
                  disabled={isConfirming || isRequesting}
                  onClick={goBackToEmail}
                  className='ml-1 cursor-pointer text-[#5a86e5] underline disabled:cursor-not-allowed'
                >
                  Edit
                </button>
              </p>
            </div>

            <div className='my-8'>
              <OtpInput digits={otpDigits} onChange={setOtpDigits} hasError={Boolean(confirmError)} />
            </div>

            {confirmError && (
              <p className='text-center text-sm text-red-500' role='alert'>
                {confirmError.message}
              </p>
            )}
            {requestError && (
              <p className='text-center text-sm text-red-500' role='alert'>
                {requestError.message}
              </p>
            )}

            <p className='mb-6 text-center text-xs text-gray-400' aria-live='polite'>
              {secondsLeft > 0 ? (
                `You can request another code in: ${secondsLeft}s`
              ) : (
                <button
                  type='button'
                  disabled={isRequesting}
                  onClick={() => sendCode(requestedEmail)}
                  className='cursor-pointer text-blue-600 underline disabled:cursor-not-allowed'
                >
                  {isRequesting ? 'Sending code...' : 'Resend Code'}
                </button>
              )}
            </p>

            <div className='-mx-6 border-t border-gray-200 px-6 pt-2'>
              <Button
                type='submit'
                disabled={!isCodeComplete || isConfirming || isRequesting}
                className='w-full rounded-none bg-blue-600 py-3 font-semibold text-white transition-all hover:bg-[#124ec7]'
              >
                {isConfirming ? 'Verifying...' : 'Verify Code'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}