import React, { Suspense } from 'react'
import ResetPasswordForm from '../components/reset-password-form'

export default function ResetPasswordScreen() {
  return (
  <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
)
}
