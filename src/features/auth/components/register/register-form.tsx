'use client';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterField } from '../../types/auth-types';
import { registerFormSchema } from '../../schemas/register-schema';
import { Stepper } from './stepper';
import { UserInfoStep } from './user-info-step';
import { OtpStep } from './otp-step';
import { EmailStep } from './email-step';
import { PasswordStep } from './password-step';


// Coordinates validated registration across form steps.
export default function RegisterForm() {
  const [step, setStep] = useState(1);
  const [verified, setVerified] = useState(false);

  const form = useForm<RegisterField>({
    defaultValues: {
      username: '', email: '', password: '', confirmPassword: '',
      firstName: '', lastName: '', phone: '',
    },
    mode: 'onSubmit',
    resolver: zodResolver(registerFormSchema),
    shouldUnregister: false,
  });

  // Advances to the next registration stage.
  const next = () => setStep((s) => Math.min(s + 1, 4));

  // Allows only backward navigation to eligible steps.
  const goTo = (target: number) => {
    if (target >= step) return;
    if (verified && target < 3) return;
    setStep(target);
  };

  return (
    <div className='w-full'>
      <Stepper currentStep={step} onStepChange={goTo} />
      <h1 className='py-4 text-2xl font-bold sm:text-3xl'>Create Account</h1>

      <FormProvider {...form}>
        {step === 1 && <EmailStep onNext={next} />}
        {step === 2 && (
          <OtpStep
            onEditEmail={() => setStep(1)}
            onVerified={() => { setVerified(true); next(); }}
          />
        )}
        {step === 3 && <UserInfoStep onNext={next} />}
        {step === 4 && <PasswordStep />}
      </FormProvider>
    </div>
  );
}