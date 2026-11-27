
export function StepIndicator({ step }: { step: 'email' | 'code' }) {
  const isSecondStep = step === 'code';

  return (
    <div
      className='relative mb-8 flex w-full items-center justify-between'
      aria-label={isSecondStep ? 'Step 2 of 2' : 'Step 1 of 2'}
    >
      <div className='relative z-10 h-4 w-4 rotate-45 bg-blue-600' />

      <div
        className={`absolute left-0 top-1/2 z-0 w-full -translate-y-1/2 border-t border-blue-600 ${isSecondStep ? 'border-solid' : 'border-dashed'
          }`}
      />

      <div
        className={`relative z-10 h-4 w-4 rotate-45 border-2 border-blue-600 ${isSecondStep ? 'bg-blue-600' : 'bg-white'
          }`}
      />
    </div>
  );
}