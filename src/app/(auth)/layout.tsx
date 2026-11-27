
import AuthSideBar from "@/shared/components/auth-side-bar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-dvh w-full overflow-x-hidden bg-white'>

        <div className="hidden lg:flex w-1/2  shrink-0">
         <AuthSideBar />
        </div>

        <main className="flex min-h-dvh w-full flex-1 items-center justify-center overflow-y-auto px-4 py-6 sm:px-6 lg:px-0 lg:py-0">
         <div className="flex w-full max-w-100 flex-col items-center justify-center">
          {children}
         </div>
        </main>

    </div>
  );
}