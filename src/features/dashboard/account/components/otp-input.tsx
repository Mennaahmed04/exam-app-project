'use client';

import { useRef } from 'react';
import { Input } from '@/shared/components/ui/input';

interface OtpInputProps {
  digits: string[];
  onChange: (digits: string[]) => void;
  hasError?: boolean;
}

export function OtpInput({ digits, onChange, hasError }: OtpInputProps) {
  const boxRefs = useRef<Array<HTMLInputElement | null>>([]);
  const length = digits.length;


  const focusBox = (index: number) => {
    const safeIndex = Math.min(Math.max(index, 0), length - 1);
    boxRefs.current[safeIndex]?.focus();
  };


  const putDigits = (text: string, startIndex: number) => {
    const newDigits = text.replace(/\D/g, '').slice(0, length - startIndex);
    if (!newDigits) return;

    const nextDigits = [...digits];
    newDigits.split('').forEach((digit, offset) => {
      nextDigits[startIndex + offset] = digit;
    });

    onChange(nextDigits);
    focusBox(startIndex + newDigits.length);
  };

  const handleChange = (text: string, index: number) => {
    const hasNoDigits = text.replace(/\D/g, '') === '';

    if (hasNoDigits) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      onChange(nextDigits);
      return;
    }

    putDigits(text, index);
  };

  const handleKeyDown = (key: string, index: number) => {
    if (key === 'Backspace' && digits[index] === '') focusBox(index - 1);
    if (key === 'ArrowLeft') focusBox(index - 1);
    if (key === 'ArrowRight') focusBox(index + 1);
  };

  return (
    <div className='flex justify-center gap-2 sm:gap-4'>
      {digits.map((digit, index) => (
        <Input
          key={index}
          ref={(element) => {
            boxRefs.current[index] = element;
          }}
          type='text'
          inputMode='numeric'
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Verification digit ${index + 1}`}
          aria-invalid={hasError}
          maxLength={length}
          value={digit}
          autoFocus={index === 0}
          onChange={(event) => handleChange(event.target.value, index)}
          onPaste={(event) => {
            event.preventDefault();
            putDigits(event.clipboardData.getData('text'), index);
          }}
          onKeyDown={(event) => handleKeyDown(event.key, index)}
          className='h-10 w-10 rounded-none border-gray-200 text-center text-xl font-bold outline-none focus-visible:border-blue-600 focus-visible:ring-0'
        />
      ))}
    </div>
  );
}