"use client"

import { ChangeNewEmailField } from "@/features/auth/types/auth-types"
import { useMutation } from "@tanstack/react-query"
import { sendChangeEmailRequest } from "../api/account.action"

export function useChangeEmail(){
    return useMutation({
        mutationFn: async (values:ChangeNewEmailField)=>{
            const response = await sendChangeEmailRequest(values);
            if (!response?.status) throw new Error(response?.message);
            return response;
        },
    });
}