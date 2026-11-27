'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { RegisterField } from '../../types/auth-types';
import { useRegister } from '../../hooks/use-register-hook';


// Renders a password field with visibility controls.
function PasswordField({ name, label }: { name: 'password' | 'confirmPassword'; label: string }) {
  const { register, formState: { errors } } = useFormContext<RegisterField>();
  const [show, setShow] = useState(false);
  const message = errors[name]?.message;
  
  return (
    <div className='mb-4'>
      <label htmlFor={name} className='font-medium'>{label}<span className='text-red-500'>*</span></label>
      <div className='relative'>
        <Input id={name} type={show ? 'text' : 'password'} placeholder='********' className='py-3 mb-1' {...register(name)} />
        <button type='button' onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 '>
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {message && <p className='text-sm text-red-500'>{message}</p>}
    </div>
  );
}

// Submits the completed registration credentials.
export function PasswordStep() {
  const { handleSubmit } = useFormContext<RegisterField>();
  const { mutate, isPending, error } = useRegister();

  return (
    <form
      noValidate
      onSubmit={handleSubmit(
        // Creates the account from validated form data.
        (values) => mutate(values),
        (errs) => console.log('Register form invalid', errs),   
      )}
    >
      <h2 className='text-2xl font-bold text-primary mb-4'>Create a strong password</h2>
      <PasswordField name='password' label='Password' />
      <PasswordField name='confirmPassword' label='Confirm Password' />
      {error && <p className='text-sm text-red-500'>{error.message}</p>}
      <Button type='submit' disabled={isPending} className='w-full py-5 mt-4 rounded-none'>
        {isPending ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  );
}