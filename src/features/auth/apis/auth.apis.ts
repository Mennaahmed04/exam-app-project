import axios, { AxiosError, AxiosResponse } from "axios";
import { IloginResponse, LoginField } from "../types/auth-types";
import { ApiResponse } from "@/shared/types/api";
import { HEADERS } from "@/shared/constants/api.constants";


// Sends login credentials and returns API results.
export const login = async (credentials: LoginField) => {
    try{
     const payload: AxiosResponse<ApiResponse<IloginResponse>> = await axios({
        url:`${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        method:"POST",
        data:credentials,
        headers: { ...HEADERS.jsonBody },
     })
    return payload.data ;
    }
    catch(error){
      if(error instanceof AxiosError){
        const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Invalid credentials";

      throw new Error(message);
      }
       throw new Error("Something went wrong");
    }
}