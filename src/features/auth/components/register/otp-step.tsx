'use client';
import { useState, type FormEvent } from 'react';
import { useFormContext } from 'react-hook-form';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Button } from '@/shared/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/shared/components/ui/input-otp';
import { RegisterField } from '../../types/auth-types';
import { useSendOtp, useVerifyOtp } from '../../hooks/use-otp-hook';
import { useCountdown } from '../../hooks/use-countdown-hook';

type Props = { onVerified: () => void; onEditEmail: () => void };

// Confirms the email code and supports resending.
export function OtpStep({ onVerified, onEditEmail }: Props) {
  const { getValues } = useFormContext<RegisterField>();
  const email = getValues('email');

  const [otp, setOtp] = useState('');
  const verify = useVerifyOtp();
  const resend = useSendOtp();
  const { secondsLeft, restart } = useCountdown(60);

  // Checks the entered code before advancing.
  const handleVerify = (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    verify.mutate({ email, otp }, { onSuccess: onVerified });
  };

  // Requests a fresh code and resets the timer.
  const handleResend = () =>
    resend.mutate(email, {
      onSuccess: () => { setOtp(''); verify.reset(); restart(); },
    });

  return (
    <form onSubmit={handleVerify}>
      <h2 className='text-2xl font-bold text-primary'>Verify OTP</h2>
      <p className='text-gray-500 my-3'>
        Please enter the 6-digit code we have sent to: <span className='text-gray-800'>{email}{' '}</span>
        <button type='button' onClick={onEditEmail} className='text-primary underline'>Edit</button>
      </p>

      <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={otp} onChange={setOtp}
        containerClassName='justify-center my-6'>
        <InputOTPGroup >
          {[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot className='mx-1 sm:mx-2' key={i} index={i} />)}
        </InputOTPGroup>
      </InputOTP>

      {verify.error && <p className='text-sm text-red-500 text-center'>{verify.error.message}</p>}
      {resend.error && <p className='text-sm text-red-500 text-center'>{resend.error.message}</p>}

      <div className='text-center text-sm text-gray-500 my-4'>
        {secondsLeft > 0 ? (
          <p>You can request another code in: {secondsLeft}s</p>
        ) : (
          <button type='button' onClick={handleResend} disabled={resend.isPending} className='text-primary'>
            {resend.isPending ? 'Sending...' : 'Resend code'}
          </button>
        )}
      </div>

      <Button type='submit' variant='outline' disabled={otp.length !== 6 || verify.isPending}
        className='w-full border-primary bg-blue-50 py-5'>
        {verify.isPending ? 'Verifying...' : 'Verify Code'}
      </Button>
    </form>
  );
}