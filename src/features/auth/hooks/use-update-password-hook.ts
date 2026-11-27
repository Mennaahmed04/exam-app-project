"use client"
import { ResetPassowrdField, VerifyEmailField } from './../types/auth-types';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { sendEmailVerificationBodySchema } from "../schemas/verify-email-schema"
import { useMutation } from "@tanstack/react-query";
import { forgetPassword, resetPassword } from '../apis/forget-action.api';
import { restPassowrdScema } from '../schemas/register-schema';

// Manages account recovery and password-reset submissions.
export function useUpdatePassword(token: string) {


  const {
    handleSubmit,
    control,
    setError,

    formState,
  } = useForm({
    defaultValues: {
      email: "",
    },
    mode: "onSubmit",
    resolver: zodResolver(sendEmailVerificationBodySchema),
  });
  // Requests a password-reset link for the email.
  const onSubmit = (values: VerifyEmailField) => {
    mutate(values);
  };
  const { mutate, isPending } = useMutation({
    // Sends a recovery request and validates its response.
    mutationFn: async (values: VerifyEmailField) => {
      const response = await forgetPassword(values);
      if (!response?.status) throw new Error(response?.message);
      return response;
    },

    onSuccess: () => {},
    // Shows the recovery request failure in the form.
    onError: () => {
      setError("form", {
        message: "This email is not registered.",
      });
    },
  });

  const {
    handleSubmit: handleSubmitReset,
    control: controlReset,
    setError: setErrorReset,

    formState: formStateReset,
  } = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
    resolver: zodResolver(restPassowrdScema),
  });
  // Saves the new password and handles sign-in.
  const onSubmitReset = (values: ResetPassowrdField) => {
    mutateReset(values);
  };
  const { mutate: mutateReset, isPending: isPendingReset } = useMutation({
    // Saves the new password after checking its token.
    mutationFn: async (values: ResetPassowrdField) => {
      if (!token) throw new Error("Expired link or invalid");
      const response = await resetPassword(token, values);
      if (!response?.status) throw new Error(response?.message);
      return response;
    },

    // Returns to the requested page after resetting.
    onSuccess: () => {
      const callbackUrl =
        new URLSearchParams(window.location.search).get("callbackUrl") ||
        "login";
      location.href = callbackUrl;
    },
    // Displays reset errors beside the password fields.
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Something went wrong";
      setErrorReset("form", {
        message,
      });
    },
  });
  return {
    handleSubmit,
    control,
    isPending,
    onSubmit,
    formState,
    handleSubmitReset,
    controlReset,
    isPendingReset,
    onSubmitReset,
    formStateReset,
  };
}