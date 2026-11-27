"use client";

import { useState } from "react";
import Image from "next/image";
import SortMenu from "./sort-menu";
import RowActions from "./row-actions";
import { Diploma } from "@/features/dashboard/diplomas/types/diploma-type";


const DiplomasTable = ({ diplomas }: { diplomas: Diploma[] }) => {
  const [deletedDiplomaIds, setDeletedDiplomaIds] = useState<Set<string>>(() => new Set());
  const visibleDiplomas = diplomas.filter((diploma) => !deletedDiplomaIds.has(diploma.id));

  return (
    <div className="overflow-hidden m-4 mt-0 border bg-white">
      {/* mobile cards */}
      <div className="md:hidden">
        <div className="flex items-center justify-between bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          <span>Diplomas</span>
          <SortMenu />
        </div>

        {visibleDiplomas.length === 0 && (
          <p className="p-10 text-center text-sm text-gray-400">No diplomas found.</p>
        )}

        {visibleDiplomas.map((diploma) => (
          <article key={diploma.id} className="border-b p-4 last:border-b-0">
            <div className="flex items-start gap-3">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden">
                {diploma.image && (
                  <Image src={diploma.image} alt={diploma.title} fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-sm font-medium text-gray-800">{diploma.title}</p>
                <p className="mt-1 text-xs text-gray-400">{diploma.immutable ? "Immutable" : "Mutable"}</p>
              </div>
              <RowActions
                id={diploma.id}
                immutable={diploma.immutable}
                onDeleted={(id) => setDeletedDiplomaIds((current) => new Set(current).add(id))}
              />
            </div>
            {diploma.description && (
              <p className="mt-3 border-t pt-3 text-xs leading-5 text-gray-500">
                {diploma.description}
              </p>
            )}
          </article>
        ))}
        </div>

      {/* desktop table */}
      <div className="hidden md:block">
      {/* header */}
      <div className='grid grid-cols-[80px_200px_1fr_60px] items-center gap-4 bg-blue-600 px-4 py-2 text-sm font-medium text-white'>
        <span>Image</span>
        <span>Title</span>
        <span>Description</span>
        <SortMenu />
      </div>

      {/* empty state */}
      {visibleDiplomas.length === 0 && (
        <p className="p-10 text-center text-sm text-gray-400">No diplomas found.</p>
      )}

      {/* rows */}
      {visibleDiplomas.map((d) => (
        <div key={d.id} className='group relative grid grid-cols-[80px_200px_1fr_60px] items-center gap-4 border-b px-4 py-3 last:border-b-0'>
          <div className="relative h-20 w-17 p-2.5 overflow-hidden ">
            {d.image && (
              <Image src={d.image} alt={d.title} fill sizes="64px" className="object-cover" />
            )}
          </div>

          <div className="relative min-w-0">
            <span className="block truncate text-sm font-medium text-gray-800">
              {d.title}
            </span>
            <span
              role="tooltip"
              className="pointer-events-none invisible absolute bottom-full left-0 z-30 mb-1 whitespace-nowrap bg-gray-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100"
            >
              {d.title}
              <span className="absolute left-3 top-full -mt-1 size-2 rotate-45 bg-gray-800" />
            </span>
          </div>

          <p className="line-clamp-3 text-xs text-gray-500">{d.description}</p>

          <RowActions
            id={d.id}
            immutable={d.immutable}
            onDeleted={(id) => setDeletedDiplomaIds((current) => new Set(current).add(id))}
          />
        </div>
      ))}
      </div>
    </div>
  );
};

export default DiplomasTable;