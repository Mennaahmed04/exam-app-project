"use client"

import type { checkVerificationCodeField } from "@/features/auth/types/auth-types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { sendVerificationCodeRequest } from "../api/account.action";
import { PROFILE_KEY } from "./use-profile";

export function useConfirmChangeEmail() {
  const { update } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: checkVerificationCodeField) => {
      const response = await sendVerificationCodeRequest(values);

      if (!response?.status) throw new Error(response?.message);
      return response;
    },

    onSuccess: (response) => {
      queryClient.setQueryData(PROFILE_KEY, response.payload.user);
      void update({ user: response.payload.user }).catch((error: unknown) => {
        console.error("Could not refresh the session after changing email", error);
      });
    },
  });
}