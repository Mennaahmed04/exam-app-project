import React from "react";
import { BrainIcon, RectangleEllipsis, BookOpenCheckIcon, Folder, Code } from "lucide-react";

// Presents authentication branding and platform highlights.
export default function AuthSideBar() {
  return (
    <div

      className="hidden lg:flex flex-col bg-[#F0F7FF] relative overflow-hidden shrink-0 w-full border-r border-blue-100"
      style={{
        minHeight: "100vh",
        paddingTop: "36px",
        paddingBottom: "36px",
        paddingLeft: "15%",
      }}
    >
      {/*  LAYER 0: Background Gradient Effect  */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute top-0 right-0 w-75 h-75 bg-blue-400 rounded-full blur-[80px] opacity-40"
          style={{ transform: 'translate(20%, -20%)' }}
        />
        <div
          className="absolute rounded-full blur-[80px]"
          style={{
            width: '280px',
            height: '280px',
            bottom: '5%',
            left: '-10%',
            background: 'radial-gradient(circle, rgba(96, 165, 250, 0.5) 0%, rgba(96, 165, 250, 0) 70%)'
          }}
        />
      </div>

      {/*  LAYER 10: Content  */}
      <div className="relative z-10 flex flex-col w-full h-full">

        {/* Logo Section */}
        <div className="flex items-center gap-3 mb-12">
          <div className="relative grid place-items-center w-9 h-9   ">
            {/* solid blue folder shape underneath */}
            <Folder className="col-start-1 row-start-1 w-7 h-7 text-white " fill="#155DFC" strokeWidth={1} />
            {/* white code icon layered on top, perfectly centered */}
            <Code className="col-start-1 row-start-1 w-3 h-3 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-semibold text-blue-600 tracking-tight">
            Exam App
          </span>
        </div>

        {/* Main Heading */}
        <h1 className="text-[30px] font-inter font-bold text-[#1F2937] leading-[1.2] lg:leading-9 mb-16 w-full max-w-125">
          Empower your learning journey with our smart exam platform.
        </h1>

        {/* Features List */}
        <div className="space-y-10 w-full max-w-113">

          {/* Feature 1 */}
          <div className="flex items-start gap-5">
            <div className="flex items-center justify-center w-9 h-9 border-2 border-blue-600 text-blue-600">
              <BrainIcon />
            </div>
            <div className="flex flex-col">
              <h3 className="text-[17px] font-semibold text-blue-600 font-mono uppercase tracking-wider mb-1">
                Tailored Diplomas
              </h3>
              <p className="text-[#374151] font-mono text-[16px] font-normal leading-[1.4] max-w-100">
                Choose from specialized tracks like Frontend, Backend, and Mobile Development.
              </p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="flex items-start gap-5">
            <div className="flex items-center justify-center w-9 h-9 border-2 border-blue-600 text-blue-600">
              <BookOpenCheckIcon />
            </div>
            <div className="flex flex-col">
              <h3 className="text-[17px] font-semibold text-blue-600 font-mono uppercase tracking-wider mb-1">
                Focused Exams
              </h3>
              <p className="text-[#374151] font-mono text-[16px] font-normal leading-[1.4] max-w-100">
                Access topic-specific tests including HTML, CSS, JavaScript, and more.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex items-start gap-5">
            <div className="flex items-center justify-center w-9 h-9 border-2 border-blue-600 text-blue-600">
              <RectangleEllipsis />
            </div>
            <div className="flex flex-col">
              <h3 className="text-[17px] font-semibold text-blue-600 font-mono uppercase tracking-wider mb-1">
                Smart Multi-Step Forms
              </h3>
              <p className="text-[#374151] font-mono text-[16px] font-normal leading-[1.4] max-w-100">
                Choose from specialized tracks like Frontend, Backend, and Mobile Development.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}