"use client";
import { SessionProvider } from "next-auth/react";
// Shares the current authentication session with descendants.
export default function NextAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionProvider>{children}</SessionProvider>;
}