import { UserType } from "./user-types";

// Adds app-specific user data to NextAuth session types.
declare module "next-auth" {
    interface User{
        user:UserType;
        token: string;
    }

    interface Session {
        user: UserType;
    }
}

declare module "next-auth/jwt"{
    interface JWT {
        user:UserType;
        token: string;
    }
}