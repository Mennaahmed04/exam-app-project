"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Exam } from "@/features/dashboard/exams/types/exam-type";
import SortMenu from "./sort-menu";
import RowActions from "./row-actions";


const ExamsTable = ({ exams }: { exams: Exam[] }) => {
  const [deletedExamIds, setDeletedExamIds] = useState<Set<string>>(() => new Set());
  const [titleTooltip, setTitleTooltip] = useState<{
    text: string;
    left: number;
    top: number;
  } | null>(null);
  const visibleExams = exams.filter((exam) => !deletedExamIds.has(exam.id));

  const showTitleTooltip = (element: HTMLElement, text: string) => {
    const rect = element.getBoundingClientRect();
    setTitleTooltip({ text, left: rect.left, top: rect.top });
  };

  const showRowTitleTooltip = (row: HTMLDivElement) => {
    const title = row.querySelector<HTMLElement>("[data-exam-title]");
    if (title) showTitleTooltip(title, title.textContent ?? "");
  };

  return (
    <div className="relative m-4 mt-0 border bg-white md:overflow-x-auto">
      {/* mobile cards */}
      <div className="md:hidden">
        <div className="flex items-center justify-between bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          <span>Exams</span>
          <SortMenu />
        </div>

        {visibleExams.length === 0 && (
          <p className="p-10 text-center text-sm text-gray-400">No exams found.</p>
        )}

        {visibleExams.map((exam) => (
          <article key={exam.id} className="border-b p-4 last:border-b-0">
            <div className="flex items-start gap-3">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden">
                {exam.image && (
                  <Image src={exam.image} alt={exam.title} fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-sm font-medium text-gray-800">{exam.title}</p>
                <p className="mt-1 wrap-break-word text-xs text-gray-500">{exam.diploma.title}</p>
              </div>
              <RowActions
                id={exam.id}
                immutable={exam.immutable}
                onDeleted={(id) => setDeletedExamIds((current) => new Set(current).add(id))}
              />
            </div>
            <dl className="mt-3 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2 border-t pt-3 text-sm">
              <dt className="text-xs text-gray-400">Questions</dt>
              <dd className="text-sm text-gray-800">{exam.questionsCount}</dd>
              <dt className="text-xs text-gray-400">Status</dt>
              <dd className="text-sm text-gray-800">{exam.immutable ? "Immutable" : "Mutable"}</dd>
            </dl>
          </article>
        ))}
      </div>

      {/* desktop table */}
      <div className="hidden md:block">
      {/* header */}
      <div className="grid min-w-203 grid-cols-[80px_minmax(240px,1fr)_250px_190px_40px] items-center gap-3 whitespace-nowrap bg-blue-600 px-4 py-2 text-sm font-medium text-white">
        <span>Image</span>
        <span>Title</span>
        <span>Diploma</span>
        <span>No. of Questions</span>
        <SortMenu />

      </div>

      {/* empty state */}
      {visibleExams.length === 0 && (
        <p className="p-10 text-center text-sm text-gray-400">No exams found.</p>
      )}

      {/* rows */}
      {visibleExams.map((e) => (
        <div
          key={e.id}
          onMouseEnter={(event) => showRowTitleTooltip(event.currentTarget)}
          onMouseLeave={() => setTitleTooltip(null)}
          onFocusCapture={(event) => showRowTitleTooltip(event.currentTarget)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setTitleTooltip(null);
          }}
          className="grid min-w-203 grid-cols-[80px_minmax(240px,1fr)_250px_190px_40px] items-center gap-3 border-b px-4 py-3 last:border-b-0"
        >
          <div className="relative h-20 w-17 p-2.5 overflow-hidden ">
            {e.image && (
              <Image src={e.image} alt={e.title} fill sizes="64px" className="object-cover" />
            )}
          </div>

          <div className="w-full min-w-0">
            <span
              data-exam-title
              className="block w-full truncate whitespace-nowrap text-sm font-medium text-gray-800"
            >
              {e.title}
            </span>
          </div>

          <p className="truncate whitespace-nowrap text-sm text-gray-800" title={e.diploma.title}>
            {e.diploma.title}
          </p>
          <p className="whitespace-nowrap text-sm ps-4  text-gray-800">{e.questionsCount}</p>

          <RowActions
            id={e.id}
            immutable={e.immutable}
            onDeleted={(id) => setDeletedExamIds((current) => new Set(current).add(id))}
          />
        </div>
      ))}
      {titleTooltip && createPortal(
        <span
          role="tooltip"
          className="pointer-events-none fixed z-30 mb-1 max-w-[90vw] -translate-y-full whitespace-nowrap bg-gray-800 px-2 py-1 text-xs text-white opacity-100 transition-opacity duration-150"
          style={{ left: titleTooltip.left, top: titleTooltip.top - 6 }}
        >
          {titleTooltip.text}
          <span className="absolute left-3 top-full -mt-1 size-2 rotate-45 bg-gray-800" />
        </span>,
        document.body,
      )}
      </div>
    </div>
  );
};

export default ExamsTable;