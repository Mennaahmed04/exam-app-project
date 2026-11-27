'use client';
import { Fragment } from 'react';

type StepperProps = {
  currentStep: number;   // 1-based
  totalSteps?: number;
  onStepChange?: (step: number) => void;
};

// Displays registration progress and permitted navigation.
export function Stepper({ currentStep, totalSteps = 4, onStepChange }: StepperProps) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  // rotate-45 is shared by all three states, so it lives in the JSX
  // Chooses indicator styling from the current step.
  const getStepStyle = (step: number) => {
    if (step < currentStep) return 'w-2.5 h-2.5 bg-blue-600';
    if (step === currentStep) return 'w-3 h-3 bg-blue-600 ring-4 ring-blue-600/20';
    return 'w-2.5 h-2.5 border-2 border-blue-600 bg-white';
  };

  // the line AFTER a step: solid when that step is done, dashed otherwise
  // Marks completed progress lines as solid.
  const getLineStyle = (step: number) =>
    step < currentStep ? 'border-blue-600' : 'border-dashed border-blue-600/50';

  return (
    <div className='flex items-center w-full mb-8'>
      {steps.map((step) => {
        const canClick = !!onStepChange && step < currentStep;   // only go BACK
        return (
          <Fragment key={step}>
            <button
              type='button'
              disabled={!canClick}
              onClick={() => onStepChange?.(step)}
              aria-label={`Step ${step}`}
              aria-current={step === currentStep ? 'step' : undefined}
              className='p-1 disabled:cursor-default'
            >
              <span className={`block rotate-45 transition-all duration-300 ${getStepStyle(step)}`} />
            </button>
            {step < totalSteps && <div className={`flex-1 mx-2 border-t ${getLineStyle(step)}`} />}
          </Fragment>
        );
      })}
    </div>
  );
}