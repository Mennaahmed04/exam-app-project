"use client"

import { AccountProfileField } from "@/features/auth/types/auth-types";
import { useMutation } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { updateAccountProfileRequest } from "../api/account.action";

export function useUpdateAccount() {
    const { update } = useSession();

     return useMutation({
    mutationFn: async (values: AccountProfileField) => {
      const response = await updateAccountProfileRequest(values);

      if (!response?.status) throw new Error(response?.message);
      return response;
    },

    onSuccess: async (response) => {
      await update({ user: response.payload.user });
    },
  });
}