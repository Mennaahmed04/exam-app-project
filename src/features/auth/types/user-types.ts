import { USER_role } from "../constant/user.constant";

// Derives role values from the shared role constants.
export type UserRole = (typeof USER_role)[keyof typeof USER_role];

// Describes the user data returned by authentication.
export interface UserType{
    id: string;
    username: string;
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    profilePhoto: string | null;
    emailVerified: boolean;
    phoneVerified: boolean;
    role: UserRole;
}