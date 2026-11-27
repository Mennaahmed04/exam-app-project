"use client"

import { useForm } from "react-hook-form";
import { LoginFormSchema } from "../schemas/login-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginField } from "../types/auth-types";
import { useMutation } from "@tanstack/react-query";
import { signIn } from "next-auth/react";
// Manages login submission and session redirection.
export function useLogin() {
    const {
    handleSubmit,
    control,
    setError,
    formState,
  } = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
    mode: "onSubmit",
    resolver: zodResolver(LoginFormSchema),
  }); 
  // Signs in and navigates to the requested page.
  const onSubmit = (values: LoginField) => {
  mutate(values);
};
const { mutate, isPending } = useMutation({
    // Authenticates credentials through the NextAuth provider.
    mutationFn: async (values: LoginField) => {
      const response = await signIn("credentials", {
        username: values.username,
        password: values.password,
        redirect: false,
      });

      if (!response?.ok)
        throw new Error(response?.error || "something went wrong");

      return response;
    },
    
     // Redirects to the requested page after login.
     onSuccess: () => {
      
      const callbackUrl =
        new URLSearchParams(window.location.search).get("callbackUrl") || "/diplomas";
      location.href = callbackUrl;
    },
    // Exposes authentication failures through form state.
    onError: () => {

      setError("form", {
        message: "something went wrong",
      });
    },
  });

  return { handleSubmit, control, isPending, onSubmit, formState };
}