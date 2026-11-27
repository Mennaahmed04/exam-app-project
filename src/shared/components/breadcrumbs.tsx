"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useDiplomaExams } from "@/features/dashboard/diplomas/hooks/use-exams";
import { useExamDetails } from "@/features/dashboard/exams/hooks/use-exam-details";


const linkClass = "text-gray-400 transition-colors hover:text-blue-600";

const Breadcrumbs = () => {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const isDiplomaPage = segments[0] === "diplomas" && segments.length > 1;
  const isExamQuestionPage = segments[0] === "exams" && segments.length > 1;
  const diplomaId = isDiplomaPage ? segments[1] : "";
  const examId = isExamQuestionPage ? segments[1] : "";

  const { data } = useDiplomaExams(diplomaId);
  const { data: exam } = useExamDetails(examId);

  if (isDiplomaPage) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-x-auto pb-4 text-sm sm:pb-6">
        <Link href="/diplomas" className={linkClass}>Diplomas</Link>
        <ChevronRight size={16} className="text-gray-300" />
        <span className="text-gray-400">{data?.title ?? "..."}</span>
        <ChevronRight size={16} className="text-gray-300" />
        <span className="font-semibold text-blue-600">Exams</span>
      </nav>
    );
  }

  if (isExamQuestionPage) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-x-auto pb-4 text-sm sm:pb-6">
        <Link href="/diplomas" className={linkClass}>Diplomas</Link>
        <ChevronRight size={16} className="text-gray-300" />
        {exam ? (
          <Link href={`/diplomas/${exam.diplomaId}`} className={linkClass}>
            {exam.diplomaTitle}
          </Link>
        ) : (
          <span className="text-gray-400">...</span>
        )}
        <ChevronRight size={16} className="text-gray-300" />
        <span className="font-semibold text-blue-600">{exam?.title ?? "..."}</span>
      </nav>
    );
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-x-auto pb-4 text-sm font-medium sm:pb-6">
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;
        const label = segment.charAt(0).toUpperCase() + segment.slice(1);

        return (
          <div key={href} className="flex items-center gap-2">
            {isLast ? (
              <span className="font-semibold text-blue-600">{label}</span>
            ) : (
              <>
                <Link href={href} className={linkClass}>{label}</Link>
                <ChevronRight size={16} className="text-gray-300" />
              </>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;